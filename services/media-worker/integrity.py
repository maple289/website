"""Read-only reconciliation. No filesystem paths are accepted from a browser."""
import datetime
import hashlib
import json
import os
import stat
import time
import uuid

BUCKETS = ('users', 'user-files', 'user-images', 'user-videos', 'media-staging', 'file-previews', 'cache')


def inspect_receipt(path, root, info, grace):
    if path.suffix != '.json' or info.st_size > 65536 or info.st_nlink != 1:
        return {}
    try:
        version = str(uuid.UUID(path.stem))
        relative = path.relative_to(root)
        bucket, owner, area, *rest = relative.parts
        if bucket != 'users' or area not in ('files', 'files-utf8') or len(rest) < 2:
            return {}
        if str(uuid.UUID(owner)) != owner or path.name != version+'.json':
            return {}
        name = '/'.join(relative.parts[1:-1])
        with os.fdopen(os.open(path, os.O_RDONLY | getattr(os, 'O_NOFOLLOW', 0)), 'rb') as stream:
            raw = stream.read(65537)
        data = json.loads(raw)
        expected = 'users/'+name+'/'+version
        if not isinstance(data, dict) or data.get('id') not in (expected, root.name+'/'+expected):
            return {}
        metadata = data.get('metadata')
        if not isinstance(metadata, dict) or metadata.get('objectName') != name or metadata.get('bucketName') != bucket:
            return {}
        evidence = dict(version=version, sha256=hashlib.sha256(raw).hexdigest(), owner=owner)
        payload = path.with_suffix('')
        if not os.path.lexists(payload):
            return dict(evidence, kind='receipt')
        other = payload.lstat()
        if not stat.S_ISREG(other.st_mode):
            return {}
        expiry = data.get('expires')
        if expiry and isinstance(expiry, str):
            expires = datetime.datetime.fromisoformat(expiry.replace('Z', '+00:00'))
            if expires.tzinfo and max(expires.timestamp(), info.st_mtime, other.st_mtime) < time.time()-grace*86400:
                return dict(evidence, kind='expired upload', payload_bytes=other.st_size)
        return dict(evidence, kind='protected')
    except (ValueError, TypeError, OverflowError, RecursionError):
        return {}


def observation(path, root, grace):
    rel = path.relative_to(root)
    info = path.lstat()
    row = dict(bucket=rel.parts[0], location=rel.as_posix(), name='/'.join(rel.parts[1:-1]),
               key='/'.join(rel.parts[1:]), bytes=info.st_size, modified=str(info.st_mtime_ns),
               inode=str(info.st_ino), device=str(info.st_dev), kind='untracked physical')
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_dev != root.stat().st_dev:
        return dict(row, kind='unsafe path', bytes=0)
    if rel.parts[0] != 'users' or rel.parts[2:3] not in (('files',), ('files-utf8',)):
        row['kind'] = 'protected'
    elif path.suffix == '.json':
        row.update(inspect_receipt(path, root, info, grace))
    elif os.path.lexists(str(path)+'.json'):
        row['kind'] = 'protected'
    return row


def walk(root, folder, depth=0):
    if depth > 256:
        raise OSError('Storage depth limit')
    with os.scandir(folder) as entries:
        for entry in entries:
            path = folder / entry.name
            if entry.is_dir(follow_symlinks=False) and entry.stat(follow_symlinks=False).st_dev == root.stat().st_dev:
                yield from walk(root, path, depth+1)
            else:
                yield path


def scan(job, root, rpc, safe_path, physical, stop):
    def send(action, data=None):
        return rpc(job, 'inspect_storage', p_action=action, p_data=data or {})
    totals = dict(send('start'), scanned=0, catalog=0, verified=0, protected=0, physical=0, temporary=0)
    if not safe_path(root, 'users').is_dir():
        raise stop('unavailable')
    after = None
    while True:
        page = send('catalog', {'after': after})
        if not page:
            break
        findings = []
        for obj in page:
            after = obj['object_id']
            totals['scanned'] += 1
            totals['catalog'] += obj['bytes'] or 0
            kind = obj['class']
            try:
                info = physical(root, obj).lstat()
                if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
                    kind = 'unsafe path'
                elif info.st_size != obj['bytes']:
                    kind = 'size mismatch'
            except FileNotFoundError:
                kind = 'missing physical'
            except stop:
                kind = 'unsafe path'
            if kind == 'valid':
                totals['verified'] += 1
            elif kind == 'protected':
                totals['protected'] += 1
            else:
                findings.append(dict(obj, kind=kind, location=obj['bucket']+'/'+obj['name'], bytes=obj['bytes'] or 0))
        if findings:
            send('records', findings)
        send('progress', totals)
        time.sleep(0.05)
    batch = []
    for bucket in BUCKETS:
        folder = safe_path(root, bucket)
        if not folder.exists():
            continue
        for path in walk(root, folder):
            try:
                row = observation(path, root, totals['grace'])
            except FileNotFoundError:
                continue  # A concurrent writer may have committed a rename.
            totals['physical'] += row['bytes']
            if bucket == 'media-staging':
                totals['temporary'] += row['bytes']
            batch.append(row)
            if len(batch) == 100:
                send('disk', batch)
                batch = []
                time.sleep(0.05)
    if batch:
        send('disk', batch)
    if not safe_path(root, 'users').is_dir():
        raise stop('unavailable')
    send('finish', totals)

def remove_receipt(root, evidence, safe_path):
    # Only the authenticated DB proof can nominate a sidecar. Never unlink
    # payloads, legacy objects, symlinks or anything with a sibling upload.
    parts = evidence['location'].split('/')
    if (len(parts) < 5 or parts[0] != 'users' or parts[1] != evidence.get('owner')
            or parts[2] not in ('files', 'files-utf8') or evidence.get('kind') != 'receipt'
            or parts[-1] != evidence.get('version', '')+'.json'):
        return False, 0
    path = safe_path(root, *parts)
    if observation(path, root, 7) != evidence:
        return False, 0
    directory = os.open(root, os.O_DIRECTORY | os.O_NOFOLLOW | os.O_RDONLY)
    try:
        for part in parts[:-1]:
            child = os.open(part, os.O_DIRECTORY | os.O_NOFOLLOW | os.O_RDONLY, dir_fd=directory)
            os.close(directory)
            directory = child
        with os.scandir(directory) as entries:
            if any(entry.name != parts[-1] for entry in entries):
                return False, 0
        with os.fdopen(os.open(parts[-1], os.O_RDONLY | os.O_NOFOLLOW, dir_fd=directory), 'rb') as stream:
            data = stream.read(65537)
            info = os.fstat(stream.fileno())
            if (not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or str(info.st_dev) != evidence['device']
                    or str(info.st_ino) != evidence['inode'] or str(info.st_mtime_ns) != evidence['modified']
                    or hashlib.sha256(data).hexdigest() != evidence['sha256']
                    or os.stat(parts[-1], dir_fd=directory, follow_symlinks=False) != info):
                return False, 0
            os.unlink(parts[-1], dir_fd=directory)
            if os.fstat(stream.fileno()).st_nlink != 0:
                return False, 0
        os.fsync(directory)
        if os.path.lexists(path):
            return False, 0
        return True, info.st_blocks * 512
    finally:
        os.close(directory)


def cleanup(job, root, rpc, safe_path, stop):
    if os.environ.get('FILE_RECEIPT_CLEANUP') != 'verified':
        raise stop('access')
    params = {}
    while True:
        row = rpc(job, 'cleanup_step', **params)
        if not row:
            return
        removed, recovered = False, 0
        if not row.get('skip'):
            try:
                removed, recovered = remove_receipt(root, row['evidence'], safe_path)
            except (FileNotFoundError, NotADirectoryError, stop):
                pass  # Changed or already missing is never credited as removal.
        params = dict(p_finding=row['id'], p_removed=removed, p_recovered=recovered)
