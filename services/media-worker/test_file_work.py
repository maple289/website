import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import file_work as worker


class Recovery(unittest.TestCase):
    def test_media_delete_only_authorized_pages(self):
        for kind in ('delete_video', 'delete_photo'):
            job = {'kind': kind}
            targets = [{'bucket_id':'users','name':'temporary/test.jpg'}]
            with patch.object(worker,'job_rpc',side_effect=[targets,None]) as step, patch.object(worker,'request') as request:
                worker.execute(job, self.root)
                request.assert_called_once_with('/storage/v1/object/users', {'prefixes':['temporary/test.jpg']}, 'DELETE')
                self.assertEqual(step.call_count, 2)
            with patch.object(worker,'job_rpc',return_value=[{'bucket_id':'cache','name':'unrelated'}]), patch.object(worker,'request') as request:
                with self.assertRaises(worker.Stop):
                    worker.execute(job, self.root)
                request.assert_not_called()

    def test_resume_after_ack(self):
        row = {'verify': self.row, 'hash': worker.hashlib.sha256(b'abc').hexdigest()}
        with patch.object(worker, 'job_rpc', side_effect=[row, {}, {'completed': True}]) as step, patch.object(worker, 'request') as request:
            worker.transfer(self.job, self.root)
            request.assert_not_called()
            self.assertEqual(step.call_args_list[1].kwargs['p_action'], 'commit')
        self.path.write_bytes(b'bad')
        with patch.object(worker,'job_rpc',return_value=row):
            with self.assertRaises(worker.Stop):
                worker.transfer(self.job, self.root)


    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.job = dict(id='job', lease='token', owner_id='owner', kind='delete')
        self.row = dict(object_id='object', name='owner/files/a', version='v1', bucket='users', bytes=3,
                        preview=False, present=True)
        self.path = worker.physical(self.root, self.row)
        self.path.parent.mkdir(parents=True)
        self.path.write_bytes(b'abc')

    def test_interrupted_deletion(self):
        # Simulate catalog removal followed by a failed disk flush.
        with patch.object(worker,'job_rpc',return_value=[self.row]) as step, patch.object(worker,'request') as remove:
            with self.assertRaises(worker.Stop):
                worker.execute(self.job,self.root)
            remove.assert_called_once_with('/storage/v1/object/users', {'prefixes':['owner/files/a']},'DELETE')
            self.assertEqual(step.call_count, 2)
        self.row['present'] = False
        self.path.unlink()
        with patch.object(worker,'job_rpc',side_effect=[[self.row],[]]) as step, patch.object(worker,'request') as remove:
            worker.execute(self.job,self.root)
            remove.assert_not_called()
            self.assertEqual(step.call_args.kwargs['p_verified'],['object'])

    def test_scan(self):
        from integrity import observation
        import uuid
        import json
        version = str(uuid.uuid4())
        name = str(uuid.uuid4())+'/files/f'
        path = self.root / 'users' / name / (version+'.json')
        path.parent.mkdir(parents=True)
        path.write_text(json.dumps(dict(id='users/'+name+'/'+version, metadata=dict(bucketName='users',objectName=name),
                                        expires='2001-01-01T00:00:00Z')))
        self.assertEqual(observation(path,self.root,7)['kind'],'receipt')
        path.with_suffix('').write_bytes(b'temporary')
        self.assertEqual(observation(path,self.root,7)['kind'],'protected')
        for p in (path,path.with_suffix('')):
            worker.os.utime(p, (1000000000,1000000000))
        self.assertEqual(observation(path,self.root,7)['kind'],'expired upload')
        results=[]
        def send(job, rpc, p_action, p_data):
            results.append((p_action,p_data))
            if p_action=='start': return dict(logical=6,grace=7)
            if p_action=='catalog' and not p_data['after']:
                return [dict(self.row, **{'class':'valid'}),dict(self.row, **{'class':'valid','version':'missing'})]
        with patch.object(worker,'job_rpc',side_effect=send):
            worker.execute(dict(self.job,kind='scan'), self.root)
        self.assertEqual(results[-1][1]['verified'],1)
        self.assertEqual(results[2][1][0]['kind'],'missing physical')
        self.assertTrue(path.exists() and path.with_suffix('').exists())

    def test_retry_classification(self):
        for failure, expected in [(OSError(worker.errno.ENOSPC, 'disk full'), 'space'),
                                  (worker.Stop('interrupted'), 'interrupted'), (ConnectionError(), 'unavailable')]:
            with patch.object(worker, 'rpc', side_effect=[None, self.job]), patch.object(worker,'storage_root',return_value=self.root), \
                    patch.object(worker, 'execute', side_effect=failure), patch.object(worker, 'job_rpc') as step:
                self.assertTrue(worker.once())
                self.assertEqual(step.call_args.kwargs['p_issue'],expected)
                self.assertTrue(self.path.exists())

    def test_cleanup(self):
        from integrity import observation, remove_receipt
        import uuid
        import json
        version = str(uuid.uuid4())
        name = str(uuid.uuid4())+'/files/tree/leaf'
        path = self.root / 'users' / name / (version+'.json')
        path.parent.mkdir(parents=True)
        text = json.dumps(dict(id='users/'+name+'/'+version,metadata=dict(bucketName='users',objectName=name)))
        path.write_text(text)
        row = observation(path,self.root,7)
        with patch.dict(worker.os.environ,{'FILE_RECEIPT_CLEANUP':'off'}), self.assertRaises(worker.Stop):
            worker.execute(dict(self.job,kind='cleanup'), self.root)
        path.write_text(text+' ')
        self.assertEqual(remove_receipt(self.root,row,worker.safe_path),(False,0))
        self.assertTrue(path.exists())
        if worker.os.name == 'posix':
            row = observation(path,self.root,7)
            path.with_suffix('').write_bytes(b'active')
            self.assertFalse(remove_receipt(self.root,row,worker.safe_path)[0])
            path.with_suffix('').unlink()
            self.assertTrue(remove_receipt(self.root,row,worker.safe_path)[0])
            self.assertFalse(path.exists())
            self.assertEqual(self.path.read_bytes(), b'abc')

    def test_protection(self):
        for props in [dict(bytes=9), dict(name='../bad'), dict(name='other/files/a'),dict(preview=True)]:
            with patch.object(worker,'job_rpc',return_value=[dict(self.row,**props)]), patch.object(worker,'request') as remove:
                with self.assertRaises(worker.Stop):
                    worker.execute(self.job,self.root)
                remove.assert_not_called()
        with self.assertRaises(worker.Stop):
            worker.check_file(self.root/'offline',self.row,True)


if __name__ == '__main__':
    unittest.main()
