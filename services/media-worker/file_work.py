"""Single-host File Manager worker. SQL is authoritative for every target."""
import errno
import hashlib
import json
import os
from pathlib import Path
import stat
import time
from urllib.parse import urlsplit
import http.client


class Stop(Exception):
    def __init__(self, code='review', http=None):
        self.code, self.http = code, http
        super().__init__(code)


def request(endpoint, body, method='POST'):
    key = os.environ['SUPABASE_SERVICE_ROLE_KEY']
    base = urlsplit(os.environ['SUPABASE_URL'])
    conn = (http.client.HTTPSConnection if base.scheme == 'https' else http.client.HTTPConnection)(
        base.hostname, base.port, timeout=60)
    try:
        conn.request(method, endpoint, json.dumps(body), {
            'Authorization': 'Bearer '+key, 'apikey': key, 'Content-Type': 'application/json'})
        response = conn.getresponse()
        status = response.status
        data = json.loads(response.read() or b'null')
    except (http.client.HTTPException, ValueError, OSError):
        raise Stop('interrupted') from None
    finally:
        conn.close()
    if not 200 <= status < 300:
        code = data.get('code') if isinstance(data, dict) else None
        reason = {'53100': 'space', '57014': 'timeout', '42501': 'access', '40001': 'review',
                  '23505': 'conflict', 'P0001': 'review'}.get(code)
        if not reason:
            reason = 'space' if status == 507 else 'unavailable' if status >= 500 else 'review'
        raise Stop(reason, status)
    return data


def rpc(name, **args):
    return request('/rest/v1/rpc/' + name, args)


def safe_path(root, *parts):
    path = root
    for part in parts:
        if not part or part in ('.', '..') or '/' in part or '\\' in part or '\0' in part:
            raise Stop()
        path = path / part
        try:
            info = path.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISLNK(info.st_mode) or info.st_dev != root.stat().st_dev:
            raise Stop()
    return path


def storage_root():
    root = safe_path(Path('/storage'), os.environ['GLOBAL_S3_BUCKET'], os.environ['TENANT_ID'])
    if not root.is_dir() or root.resolve() != root:
        raise Stop('unavailable')
    return root


def physical(root, obj):
    return safe_path(root, obj['bucket'], *obj['name'].split('/'), *([obj['version']] if obj['version'] else []))


def check_file(root, obj, missing=False):
    # A disconnected storage mount must never look like successful deletion.
    if not root.is_dir() or not safe_path(root, obj['bucket']).is_dir():
        raise Stop('unavailable')
    path = physical(root, obj)
    try:
        info = path.lstat()
    except FileNotFoundError:
        if missing:
            return
        raise Stop('interrupted')
    if missing:
        raise Stop('interrupted')
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_size != obj['bytes']:
        raise Stop()
    return path


def job_rpc(job, name, **kwargs):
    Path('/tmp/file-heartbeat').touch()
    return rpc(name, p_id=job['id'], p_lease=job['lease'], **kwargs)


def delete(job, root):
    verified = []
    while True:
        rows = job_rpc(job, 'file_deletion_batch', p_verified=verified)
        if rows == []:
            return
        if not rows:
            raise Stop()
        verified = []
        for row in rows:
            if row['preview']:
                # The preview worker owns removal. Only attest its absence.
                if row['present']:
                    raise Stop('interrupted')
                continue
            if row['bucket'] not in ('users', 'user-files') or not row['name'].startswith(job['owner_id'] + '/'):
                raise Stop()
            if row['present']:
                check_file(root, row)
        for bucket in ('user-files', 'users'):
            names = [r['name'] for r in rows if r['present'] and not r['preview'] and r['bucket'] == bucket]
            if names:
                job_rpc(job, 'file_work_event')
                request('/storage/v1/object/' + bucket, {'prefixes': names}, 'DELETE')
        for row in rows:
            check_file(root, row, missing=True)
            verified.append(row['object_id'])


def fingerprint(job, root, obj):
    path = check_file(root, obj)
    digest = hashlib.sha256()
    last = time.monotonic()
    with path.open('rb') as stream:
        before = os.fstat(stream.fileno())
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(block)
            if time.monotonic() - last > 20:
                job_rpc(job, 'file_work_event')
                last = time.monotonic()
    after = path.lstat()
    if (before.st_ino, before.st_mtime_ns, before.st_size) != (after.st_ino, after.st_mtime_ns, after.st_size):
        raise Stop()
    return digest.hexdigest()


def transfer(job, root):
    def step(**kwargs):
        return job_rpc(job, 'transfer_work_step', **kwargs)
    while True:
        action = step()
        if action.get('completed'):
            return
        if action.get('metadata'):
            continue
        if 'source' in action:
            src = action['source']
            digest = fingerprint(job, root, src)
            prepared = step(p_action='prepare', p_object=src['object_id'], p_hash=digest)
            if prepared != action:
                raise Stop()
            dst = action['destination']
            for bucket, name in [(src['bucket'], src['name']), (dst['bucket'], dst['path'])]:
                if bucket not in ('users', 'user-files') or not name.startswith(job['owner_id'] + '/'):
                    raise Stop()
            # Use Storage's own move (preserves ID), never a manual copy + delete.
            result = request('/storage/v1/object/' + ('copy' if action['copy'] else 'move'),
                             {'bucketId': src['bucket'], 'sourceKey': src['name'],
                              'destinationBucket': dst['bucket'], 'destinationKey': dst['path']})
            identity = (result.get('Id') or result.get('id')) if action['copy'] else src['object_id']
            if not identity:
                raise Stop()
            action = step(p_action='ack', p_object=identity)
        obj = action['verify']
        digest = fingerprint(job, root, obj)
        if digest != action['hash']:
            raise Stop()
        step(p_action='commit', p_object=obj['object_id'], p_hash=digest)


def delete_media(job):
    allowed = {'user-images', 'users'}
    if job['kind'] == 'delete_video':
        allowed.update({'user-videos', 'media-staging', 'staging'})
    for _ in range(100):
        rows = job_rpc(job, 'media_delete_step')
        if rows is None:  # SQL completed or deferred until conversion stops.
            return
        if not rows or any(row['bucket_id'] not in allowed for row in rows):
            raise Stop()
        for bucket in allowed:
            paths = [row['name'] for row in rows if row['bucket_id'] == bucket]
            if paths:
                request('/storage/v1/object/' + bucket, {'prefixes': paths}, 'DELETE')
    raise Stop('interrupted')


def execute(job, root):
    if job['kind'] == 'scan':
        from integrity import scan
        scan(job, root, job_rpc, safe_path, physical, Stop)
    elif job['kind'] == 'cleanup':
        from integrity import cleanup
        cleanup(job, root, job_rpc, safe_path, Stop)
    elif job['kind'] in ('delete_photo', 'delete_video'):
        delete_media(job)
    elif job['kind'] == 'delete':
        delete(job, root)
    elif job['kind'] in ('move','copy','restore'):
        transfer(job, root)
    else:
        raise Stop()


def once():
    root = storage_root()
    if not safe_path(root, 'users').is_dir():
        raise Stop('unavailable')
    rpc('file_service_tick', p_cleanup=os.environ.get('FILE_RECEIPT_CLEANUP') == 'verified' and os.access(root, os.W_OK),
        p_auto=os.environ.get('FILE_AUTOMATIC_RECEIPTS') == 'verified',
        p_zone=os.environ.get('FILE_SCAN_ZONE', 'UTC'))
    job = rpc('claim_file_work')
    if not job:
        return False
    try:
        execute(job, root)
    except (Stop, OSError, ValueError, TypeError, KeyError, AttributeError) as exc:
        failure = exc if isinstance(exc, Stop) else Stop('review')
        if isinstance(exc, OSError):
            failure = Stop('space' if exc.errno == errno.ENOSPC else 'unavailable')
        job_rpc(job, 'file_work_event', p_issue=failure.code, p_http=failure.http)
    return True


def main():
    import fcntl
    # The deployment shares one local Docker lock volume across replicas. Never
    # release it on lease expiry while a Storage call may still be in flight.
    with open('/locks/file-work.lock', 'a') as lock:
        while True:
            wait = 3
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                try:
                    accepted = once()
                    Path('/tmp/file-heartbeat').touch()
                    if accepted:
                        wait = 0.5
                finally:
                    fcntl.flock(lock, fcntl.LOCK_UN)
            except BlockingIOError:
                pass
            except Exception as error:
                print(json.dumps({'component': 'file-work', 'failure': type(error).__name__}), flush=True)
                wait = 10
            time.sleep(wait)


if __name__ == '__main__':
    main()
