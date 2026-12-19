"""Remove TUS receipts and empty staging directories after publication or confirmed video deletion.

Storage deletes payloads/catalog rows through its API, but its local TUS store
can leave an upload-receipt JSON after the payload is gone. Never remove payloads.
"""
import contextlib
import datetime
import errno
import json
import stat
import logging
import os
import pathlib
import time
import uuid


INTERVAL_SECONDS = 600
RECENT_WINDOW = datetime.timedelta(seconds=2 * INTERVAL_SECONDS)
HEARTBEAT = pathlib.Path('/tmp/receipt-heartbeat')


def healthy():
    # Allow a full sleep plus five minutes for API and filesystem work.
    return time.time() - HEARTBEAT.stat().st_mtime < INTERVAL_SECONDS + 300


def remove_receipt(receipt, base, bucket):
    payload = receipt.with_suffix('')
    version = str(uuid.UUID(payload.name))
    if receipt.name != version + '.json' or os.path.lexists(payload):
        return False
    info = receipt.lstat()
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_size > 65536:
        return False
    flags = os.O_RDONLY | getattr(os, 'O_NOFOLLOW', 0) | getattr(os, 'O_NONBLOCK', 0)
    with os.fdopen(os.open(receipt, flags), 'rb') as stream:
        if os.fstat(stream.fileno()) != info:
            return False
        data = json.loads(stream.read(65537))
    expected = base.name + '/' + payload.relative_to(base).as_posix()
    if not isinstance(data, dict) or data.get('id') != expected:
        return False
    # Current Supabase receipts include the exact staging object in metadata.
    # Legacy receipts may only have a tenant-qualified id.
    if bucket == 'staging' or 'metadata' in data:
        meta = data.get('metadata')
        if (not isinstance(meta, dict) or meta.get('bucketName') != bucket
                or meta.get('objectName') != receipt.parent.relative_to(base / bucket).as_posix()):
            return False
    current = receipt.lstat()
    if (not os.path.samestat(current, info) or current.st_mtime_ns != info.st_mtime_ns
            or current.st_size != info.st_size or current.st_nlink != 1
            or receipt.parent.resolve(strict=True) != receipt.parent or os.path.lexists(payload)):
        return False
    receipt.unlink()
    return True


def prune_job(base, bucket, prefix):
    """Only rmdir the two known leaves and their job. Never walk up to the owner."""
    job = base / bucket / prefix
    removed = 0
    try:
        if not job.is_dir() or job.resolve(strict=True) != job:
            return 0
        with contextlib.ExitStack() as stack:
            parent = directory = None
            if os.name == 'posix':
                # Anchor each lookup to an open directory on the Storage mount.
                flags = os.O_DIRECTORY | os.O_RDONLY | os.O_NOFOLLOW
                directory = os.open(base, flags)
                stack.callback(os.close, directory)
                device = os.fstat(directory).st_dev
                for part in job.relative_to(base).parts:
                    parent = directory
                    directory = os.open(part, flags, dir_fd=parent)
                    stack.callback(os.close, directory)
                    if os.fstat(directory).st_dev != device:
                        return 0
            for path, fd in ((job / 'source', directory), (job / 'preview', directory), (job, parent)):
                try:
                    if fd is None and (path.is_symlink() or path.is_junction() or path.resolve() != path):
                        continue
                    # The filesystem checks emptiness at removal time, including hidden files.
                    os.rmdir(path.name if fd is not None else path, dir_fd=fd)
                    removed += 1
                except OSError as exc:
                    if exc.errno not in (errno.ENOENT, errno.ENOTEMPTY, errno.EEXIST, errno.ENOTDIR):
                        raise
    except (OSError, RuntimeError) as exc:
        if not isinstance(exc, FileNotFoundError):
            logging.warning(json.dumps({'operation': 'media_staging_prune', 'error': type(exc).__name__}))
    return removed


def clean_receipts(base, records):
    base = pathlib.Path(base).absolute()
    if base.resolve() != base:
        return 0
    removed = 0
    directories = 0
    for row in records:
        owner = str(uuid.UUID(row['owner']))
        for job in set(row['ids']):
            job = str(uuid.UUID(job))
            for bucket in ('media-staging', 'staging'):
                prefix = ('uploads/' if bucket == 'staging' else '') + owner + '/' + job
                if 'bucket' in row and (bucket != row['bucket'] or prefix != row['prefix']):
                    continue
                for kind in ('source', 'preview'):
                    directory = base / bucket / prefix / kind
                    if not directory.is_dir() or directory.resolve() != directory:
                        continue
                    for receipt in directory.glob('*.json'):
                        try:
                            removed += int(remove_receipt(receipt, base, bucket))
                        except (ValueError, OSError, RecursionError):
                            continue
                # Also visit previously emptied jobs, even when no receipt remains.
                directories += prune_job(base, bucket, prefix)
    if directories:
        logging.info(json.dumps({'operation': 'media_staging_prune', 'directories': directories}))
    return removed


def cleanup_pages(fetch, table, params, stamp, since, cursors):
    query = {**params, stamp: 'gte.' + since, 'order': stamp + '.desc,id'}
    while True:
        rows = fetch(table, query)
        yield rows
        if len(rows) < params['limit']:
            break
        # A burst can span pages, even at one timestamp. Continue strictly
        # after the last (descending completion time, ascending UUID) pair.
        last = rows[-1]
        when = last[stamp]
        query = {**query, 'or': f"({stamp}.lt.{when},and({stamp}.eq.{when},id.gt.{last['id']}))"}

    # Advance one history page only after its cleanup succeeds.
    query = {**params, stamp: 'not.is.null', 'order': 'id'}
    if cursors.get(table):
        query['id'] = 'gt.' + cursors[table]
    rows = fetch(table, query)
    yield rows
    cursors[table] = rows[-1]['id'] if len(rows) == params['limit'] else None


def sweep(base, fetch, cursors, since):
    # Recent completions first. Also rotate through history in bounded pages
    # for restarts, missed events and payloads that still existed on first pass.
    count = 0
    for table in ('media_upload_jobs', 'video_deletions'):
        uploads = table == 'media_upload_jobs'
        stamp = 'finished_at' if uploads else 'completed_at'
        fields = 'id,owner_id,input_bucket,input_prefix,status' if uploads else 'id,owner_id,staging_ids'
        params = {'select': fields + ',' + stamp, 'limit': 250}
        if uploads:
            params['status'] = 'eq.complete'
        for rows in cleanup_pages(fetch, table, params, stamp, since, cursors):
            records = []
            for row in rows:
                if not row.get(stamp):
                    continue
                if uploads:
                    if row.get('status') == 'complete':
                        records.append(dict(owner=row['owner_id'], ids=[row['id']],
                                            bucket=row['input_bucket'], prefix=row['input_prefix']))
                else:
                    records.append(dict(owner=row['owner_id'], ids=[row['id'], *row['staging_ids']]))
            count += clean_receipts(base, records)
    return count


def main():
    import requests
    bucket, tenant = os.environ['GLOBAL_S3_BUCKET'], os.environ['TENANT_ID']
    if any('/' in part or part in ('', '.', '..') for part in (bucket, tenant)):
        raise ValueError('Invalid local storage configuration')
    base = pathlib.Path('/storage') / bucket / tenant
    key = os.environ['SUPABASE_SERVICE_ROLE_KEY']
    url = os.environ['SUPABASE_URL'].rstrip('/')
    logging.basicConfig(level=logging.INFO, format='%(message)s')

    def fetch(table, params):
        response = requests.get(url + '/rest/v1/' + table, params=params,
                                headers={'apikey': key, 'Authorization': 'Bearer ' + key}, timeout=(10, 20))
        response.raise_for_status()
        HEARTBEAT.touch()  # Long bursts can require many pages.
        return response.json()

    run_cleanup(base, fetch)


def run_cleanup(base, fetch):
    cursors = {}
    while True:
        try:
            since = datetime.datetime.now(datetime.timezone.utc) - RECENT_WINDOW
            count = sweep(base, fetch, cursors, since.isoformat())
            if count:
                logging.info(json.dumps({'operation': 'media_upload_receipt_cleanup', 'removed': count}))
        except Exception as error:
            # HTTP exception strings can include endpoints. Never emit secrets or paths.
            logging.error(json.dumps({'operation': 'media_upload_receipt_cleanup',
                                      'result': 'error', 'type': type(error).__name__}))
        HEARTBEAT.touch()
        time.sleep(INTERVAL_SECONDS)


if __name__ == '__main__':
    main()
