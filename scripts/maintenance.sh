#!/bin/bash -p
# Manual, host-local gate. See MAINTENANCE.md before using this over SSH.
set -euo pipefail
export PATH=/usr/sbin:/usr/bin:/sbin:/bin LC_ALL=C
readonly current=myhostage_maintenance legacy=mh_release_c1c74e4

die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
usage() {
    printf 'Usage: sudo %s {on|status|off|migrate-legacy %s}\n' "$0" "$legacy" >&2
    exit 2
}
(( $# )) || usage
case "$1" in
    on|status|off) (( $# == 1 )) || usage ;;
    migrate-legacy) [[ $# == 2 && $2 == "$legacy" ]] || usage ;;
    *) usage ;;
esac
(( EUID == 0 )) || die 'Run with sudo.'
command -v nft >/dev/null || die 'nftables is required.'
# Serialize inspection, validation and commit across invocations.
exec 9>/run/myhostage-maintenance.lock
flock -x 9

readonly chain_spec='type filter hook prerouting priority -110; policy accept;'
readonly -a rules=(
    'iifname "lo" return'
    'iifname "docker*" return'
    'iifname "br-*" return'
    'fib daddr type local tcp dport { 80, 443, 5432, 6543, 8000, 8443 } counter drop'
    'fib daddr type local udp dport 443 counter drop'
)
# Use explicit commands: "create table ... { ... }" can create an empty
# table on nft 1.0.9. The whole batch is submitted in one nft invocation.
create_gate() {
    printf 'create table inet %s\n' "$current"
    printf 'add chain inet %s ingress_gate { %s }\n' "$current" "$chain_spec"
    printf "add rule inet $current ingress_gate %s\n" "${rules[@]}"
}

gate() {
    printf '%s\n' "table inet $1 {" 'chain ingress_gate {' "$chain_spec" "${rules[@]}" '}' '}'
}

normalize() {
    # nft -n renders the local route type (RTN_LOCAL) as 2 on Ubuntu 24.04.
    sed -E 's/^[[:blank:]]+//; /^$/d; s/^fib daddr type 2 /fib daddr type local /; s/ counter packets [0-9]+ bytes [0-9]+ drop$/ counter drop/'
}
state() {
    local actual expected
    if ! grep -Fxq "table inet $1" <<< "$tables"; then
        echo absent
        return
    fi
    actual=$(nft -n -y list table inet "$1" | normalize) || die "Cannot read inet $1."
    expected=$(gate "$1" | normalize) || die 'Cannot build expected rules.'
    if [[ $actual == "$expected" ]]; then echo active; else echo MISMATCH; fi
}
inspect() {
    tables=$(nft list tables) || die 'Cannot list firewall tables.'
    new_state=$(state "$current") || exit 1
    old_state=$(state "$legacy") || exit 1
}
report() {
    printf 'inet %s: %s\n' "$current" "$new_state" "$legacy" "$old_state"
    if [[ $old_state == active ]]; then
        echo "WARNING: Legacy gate inet $legacy is still blocking access. off leaves it in place."
    fi
    echo 'These checks cover the named gates only. Verify reachability from another device.'
    if [[ $new_state == MISMATCH || $old_state == MISMATCH ]]; then
        die 'Unexpected configuration. Inspect the mismatched table manually.'
    fi
}
commit_batch() {
    local batch=$1
    nft -c -f - <<< "$batch" || die 'Firewall validation failed. No changes applied.'
    nft -f - <<< "$batch" || die 'Firewall transaction failed.'
    inspect
}

inspect
case "$1" in
    on)
        if [[ $new_state == absent ]]; then
            commit_batch "$(create_gate)"
        fi
        ;;
    off)
        if [[ $new_state == active ]]; then
            commit_batch "delete table inet $current"
        fi
        ;;
    migrate-legacy)
        [[ $new_state == absent ]] || die "inet $current already exists. No changes applied."
        [[ $old_state == active ]] || die "inet $legacy is absent or does not match. No changes applied."
        commit_batch "$(create_gate)
delete table inet $legacy"
        ;;
esac
report
