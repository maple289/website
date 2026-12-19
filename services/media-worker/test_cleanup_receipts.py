import json
import os
import pathlib
import tempfile
import unittest
from unittest.mock import patch
import uuid
from cleanup_receipts import clean_receipts, sweep


class ReceiptCleanupTests(unittest.TestCase):
    def test_prune_only_completed_job_directories_in_both_layouts(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = pathlib.Path(temporary).resolve() / 'tenant'
            owner, job, other = [str(uuid.uuid4()) for _ in range(3)]
            current = base / 'staging' / 'uploads' / owner / job
            legacy = base / 'media-staging' / owner / job
            sibling = current.parent / other
            library = base / 'users' / owner / 'videos' / job
            for path in (current / 'source', current / 'preview', legacy, sibling, library):
                path.mkdir(parents=True)
            record = dict(id=job, owner_id=owner, input_bucket='staging',
                          input_prefix=f'uploads/{owner}/{job}', status='processing', finished_at=None)
            deletion = dict(id=job, owner_id=owner, staging_ids=[], completed_at=None)

            def fetch(table, query):
                return [record] if table == 'media_upload_jobs' else [deletion]

            def tick():
                self.assertEqual(sweep(base, fetch, {}, 'now'), 0)

            tick()
            self.assertTrue((current / 'source').is_dir())
            record.update(status='error', finished_at='now')
            tick()
            self.assertTrue((current / 'preview').is_dir())
            record.update(status='complete', input_prefix=f'uploads/{owner}/{other}')
            tick()
            self.assertTrue(current.is_dir())
            record.update(input_prefix=f'uploads/{owner}/{job}')
            tick()
            self.assertFalse(current.exists())
            self.assertTrue(legacy.is_dir())
            deletion.update(completed_at='now')
            tick()
            tick()
            self.assertFalse(legacy.exists())
            for path in (current.parent, legacy.parent, sibling, library):
                self.assertTrue(path.is_dir())

    def test_no_recursive_deletion_even_when_file_arrives_during_cleanup(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = pathlib.Path(temporary).resolve() / 'tenant'
            owner, job = str(uuid.uuid4()), str(uuid.uuid4())
            folder = base / 'staging' / 'uploads' / owner / job
            source, preview = folder / 'source', folder / 'preview'
            source.mkdir(parents=True)
            preview.mkdir()
            (preview / '.hidden').write_bytes(b'keep')
            (folder / 'unknown').mkdir()
            original = os.rmdir

            def race(path, **kwargs):
                if pathlib.Path(path).name == 'source':
                    (source / 'late').write_bytes(b'in flight')
                return original(path, **kwargs)

            with patch('cleanup_receipts.os.rmdir', side_effect=race):
                clean_receipts(base, [dict(owner=owner, ids=[job])])
            self.assertEqual((source / 'late').read_bytes(), b'in flight')
            self.assertEqual((preview / '.hidden').read_bytes(), b'keep')
            self.assertTrue((folder / 'unknown').is_dir())

    def test_never_follow_staging_links(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = pathlib.Path(temporary).resolve() / 'tenant'
            owner, job = str(uuid.uuid4()), str(uuid.uuid4())
            folder = base / 'staging' / 'uploads' / owner / job
            outside = base / 'users' / owner
            (outside / 'source').mkdir(parents=True)
            folder.parent.mkdir(parents=True)
            if os.name == 'nt':
                import _winapi
                _winapi.CreateJunction(str(outside), str(folder))
            else:
                folder.symlink_to(outside, target_is_directory=True)
            clean_receipts(base, [dict(owner=owner, ids=[job])])
            self.assertTrue(folder.is_symlink() or folder.is_junction())
            self.assertTrue((outside / 'source').is_dir())

    def test_only_confirmed_missing_payload_receipts(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = pathlib.Path(temporary) / 'tenant'
            owner, job, unrelated = [str(uuid.uuid4()) for _ in range(3)]
            def receipt(jid, kind='source', payload=False, valid=True):
                target = base / 'media-staging' / owner / jid / kind / str(uuid.uuid4())
                target.parent.mkdir(parents=True, exist_ok=True)
                path = target.with_suffix('.json')
                path.write_text(json.dumps({'id': 'tenant/' + target.relative_to(base).as_posix() if valid else 'other'}))
                if payload:
                    target.write_bytes(b'saved content')
                return path
            removed = receipt(job)
            preview = receipt(job, 'preview')
            saved = receipt(job, payload=True)
            wrong = receipt(job, valid=False)
            other = receipt(unrelated)
            self.assertEqual(clean_receipts(base, [{'owner': owner, 'ids': [job]}]), 2)
            self.assertFalse(removed.exists())
            self.assertFalse(preview.exists())
            self.assertFalse(preview.parent.exists())
            for path in (saved, wrong, other):
                self.assertTrue(path.exists())
            self.assertEqual(saved.with_suffix('').read_bytes(), b'saved content')
            self.assertEqual(clean_receipts(base, [{'owner': owner, 'ids': [job]}]), 0)

    def test_new_staging_cleanup_only_after_publication_and_payload_removal(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = pathlib.Path(temporary) / 'tenant'
            owner, job = str(uuid.uuid4()), str(uuid.uuid4())
            prefix = 'uploads/' + owner + '/' + job
            record = dict(id=job, owner_id=owner, input_bucket='staging', input_prefix=prefix,
                          status='processing', finished_at=None)

            def make(kind, valid=True):
                name = prefix + '/' + kind
                target = base / 'staging' / name / str(uuid.uuid4())
                target.parent.mkdir(parents=True, exist_ok=True)
                path = target.with_suffix('.json')
                path.write_text(json.dumps({'id': 'tenant/' + target.relative_to(base).as_posix(),
                                            'metadata': {'bucketName': 'staging',
                                                         'objectName': name if valid else 'other'}}))
                return path

            source = make('source')
            source.with_suffix('').write_bytes(b'part')
            preview = make('preview')
            wrong = make('source', False)
            invalid = make('preview')
            invalid.write_text('broken')
            deleted = False

            def fetch(table, query):
                if table == 'video_deletions':
                    return [dict(id=job, owner_id=owner, staging_ids=[], completed_at='now')] if deleted else []
                self.assertEqual(query['status'], 'eq.complete')
                return [] if deleted else [record]

            def tick():
                return sweep(base, fetch, {}, '2026-01-01T00:00:00Z')

            self.assertEqual(tick(), 0)
            record.update(status='error', finished_at='now')
            self.assertEqual(tick(), 0)
            record.update(status='complete', input_prefix=prefix + '/wrong')
            self.assertEqual(tick(), 0)
            record.update(input_prefix=prefix)
            self.assertEqual(tick(), 1)
            self.assertFalse(preview.exists())
            self.assertTrue(source.exists())
            self.assertEqual(source.with_suffix('').read_bytes(), b'part')
            source.with_suffix('').unlink()  # simulate successful Storage payload cleanup
            self.assertEqual(tick(), 1)
            self.assertFalse(source.exists())
            deleted = True
            late = make('source')
            self.assertEqual(tick(), 1)
            self.assertFalse(late.exists())
            self.assertTrue(wrong.exists())
            self.assertTrue(invalid.exists())
            self.assertEqual(tick(), 0)

    def test_history_rotates_and_restarts_without_blocking_recent_uploads(self):
        with tempfile.TemporaryDirectory() as temporary:
            cursors = {}
            queries = []
            last = str(uuid.uuid4())

            def fetch(table, query):
                if table != 'media_upload_jobs':
                    return []
                queries.append(query)
                if len(queries) == 2:
                    return [dict(id=last, status='error', finished_at='now')] * query['limit']
                return []

            for _ in range(2):
                self.assertEqual(sweep(temporary, fetch, cursors, 'now'), 0)
            self.assertEqual(queries[2]['finished_at'], 'gte.now')
            self.assertNotIn('id', queries[2])
            self.assertEqual(queries[3]['id'], 'gt.' + last)
            self.assertIsNone(cursors['media_upload_jobs'])

    def test_reject_non_uuid_targets(self):
        with tempfile.TemporaryDirectory() as temporary:
            with self.assertRaises(ValueError):
                clean_receipts(temporary, [{'owner': '../escape', 'ids': []}])


if __name__ == '__main__':
    unittest.main()
