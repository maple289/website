#!/bin/bash
# Run with sudo on disposable Linux only. All network changes are inside unshare.
set -euo pipefail
cd "$(dirname "$0")/.."
exec unshare --net --mount --propagation private --pid --fork --mount-proc /bin/bash -seu <<'LAB'
set -o pipefail
mount -t tmpfs tmpfs /run
mkdir -p /run/sshd
gate=./scripts/maintenance.sh
new=myhostage_maintenance
old=mh_release_c1c74e4
[[ -z $(nft list tables) ]]
ip link set lo up
ip netns add outside
client() { ip netns exec outside "$@"; }
client ip link set lo up
link() {
    local dev=$1 n=$2
    ip link add "$dev" type veth peer name "client$n" netns outside
    ip addr add "192.0.2.$n/30" dev "$dev"
    ip -6 addr add "2001:db8:$n::1/64" dev "$dev" nodad
    ip link set "$dev" up
    client ip addr add "192.0.2.$((n+1))/30" dev "client$n"
    client ip -6 addr add "2001:db8:$n::2/64" dev "client$n" nodad
    client ip link set "client$n" up
}
link wan0 1
link docker0 5
link br-test 9
# A real SSH handshake on the external interface and a TCP listener for each gated port.
ssh-keygen -q -t ed25519 -N '' -f /run/hostkey
/usr/sbin/sshd -f /dev/null -h /run/hostkey -o ListenAddress=192.0.2.1 -o PidFile=/run/test.pid -o PasswordAuthentication=no
ssh_open() { client ssh-keyscan -T 5 -t ed25519 192.0.2.1 2>/dev/null | grep -q ' ssh-ed25519 '; }
python3 - <<'PY' &
import selectors, socket
from pathlib import Path
events = selectors.DefaultSelector()
for port in (80, 443, 5432, 6543, 8000, 8443):
    s = socket.socket(socket.AF_INET6)
    s.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
    s.bind(('::', port))
    s.listen()
    events.register(s, selectors.EVENT_READ)
udp = socket.socket(socket.AF_INET6, socket.SOCK_DGRAM)
udp.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
udp.bind(('::', 443))
events.register(udp, selectors.EVENT_READ)
Path('/run/listening').touch()
while True:
    for key, _ in events.select():
        if key.fileobj is udp:
            data, addr = udp.recvfrom(128)
            udp.sendto(data, addr)
        else:
            key.fileobj.accept()[0].close()
PY
timeout 15 bash -c 'until test -e /run/listening; do sleep .1; done'
probe() {
    client python3 - "$1" "${2:-1}" <<'PY'
import socket, sys
v4, v6 = '192.0.2.' + sys.argv[2], '2001:db8:' + sys.argv[2] + '::1'
for host, port in ([(v4, p) for p in (80, 443, 5432, 6543, 8000, 8443, 'udp')]
                   + [(v6, 443), (v6, 'udp')]):
    family = socket.AF_INET6 if ':' in host else socket.AF_INET
    with socket.socket(family, socket.SOCK_DGRAM if port == 'udp' else socket.SOCK_STREAM) as s:
        s.settimeout(0.4)
        try:
            if port == 'udp':
                s.sendto(b'test', (host, 443))
                assert s.recv(64) == b'test'
            else:
                s.connect((host, port))
            state = 'open'
        except TimeoutError:
            state = 'blocked'
        assert state == sys.argv[1], (host, port, state)
PY
}
legacy() {
    nft -f - <<'RULES'
create table inet mh_release_c1c74e4
add chain inet mh_release_c1c74e4 ingress_gate { type filter hook prerouting priority -110; policy accept; }
add rule inet mh_release_c1c74e4 ingress_gate iifname "lo" return
add rule inet mh_release_c1c74e4 ingress_gate iifname "docker*" return
add rule inet mh_release_c1c74e4 ingress_gate iifname "br-*" return
add rule inet mh_release_c1c74e4 ingress_gate fib daddr type local tcp dport { 80, 443, 8000, 8443, 5432, 6543 } counter drop
add rule inet mh_release_c1c74e4 ingress_gate fib daddr type local udp dport 443 counter drop
RULES
}
reject() {
    local before
    before=$(nft -a list ruleset)
    if "$gate" "$@"; then echo "unexpected success $*"; exit 1; fi
    [[ $(nft -a list ruleset) == "$before" ]]
}
nft 'add table inet mh_release_other; add chain inet mh_release_other untouched; add rule inet mh_release_other untouched counter accept'
sentinel=$(nft -a list table inet mh_release_other)
reject migrate-legacy "$old"
probe open
ssh_open
"$gate" on
first=$(nft -a list table inet "$new")
"$gate" on
[[ $(nft -a list table inet "$new") == "$first" ]]
"$gate" status | grep -F "inet $new: active"
probe blocked
ssh_open
nc -zw3 127.0.0.1 443
probe open 5
probe open 9
"$gate" off
"$gate" off
probe open
echo 'PASS repeated on/status/off, IPv4/IPv6, SSH, Docker interfaces and loopback'
legacy
probe blocked
"$gate" off | grep 'still blocking'
reject migrate-legacy mh_release_other
reject migrate-legacy
"$gate" on
reject migrate-legacy "$old"
"$gate" off
probe blocked
client python3 - <<'PY' &
import socket
from pathlib import Path
with socket.socket(type=socket.SOCK_DGRAM) as s:
    s.settimeout(0.02)
    for i in range(1500):
        s.sendto(b'continuity', ('192.0.2.1', 443))
        if not i:
            Path('/run/probing').touch()
        try:
            s.recv(64)
            raise RuntimeError('gate opened during migration')
        except TimeoutError:
            if Path('/run/migrated').exists():
                break
    else:
        raise TimeoutError('migration timed out')
PY
probe_pid=$!
timeout 10 bash -c 'until test -e /run/probing; do sleep .05; done'
"$gate" migrate-legacy "$old"
touch /run/migrated
wait "$probe_pid"
[[ $(nft list tables) != *"$old"* ]]
probe blocked
ssh_open
"$gate" off
probe open
echo 'PASS migration with live counters, old gate survives off, SSH and external access restored'
legacy
nft "add rule inet $old ingress_gate counter accept"
reject migrate-legacy "$old"
nft "delete table inet $old"
nft "create table inet $old; add chain inet $old wrong_name"
reject migrate-legacy "$old"
nft "delete table inet $old; create table inet $new"
reject off
reject on
[[ $(nft -a list table inet mh_release_other) == "$sentinel" ]]
echo 'PASS wrong rules, chain and name refused; unrelated rules unchanged'
LAB
