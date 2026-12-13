// Isolated PostgreSQL, synthetic data only. Never connects to Storage or a remote DB.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { setupFileStorageFixture } from './file-storage-fixture.mjs';

const db = new PGlite();
const owner = randomUUID(), other = randomUUID(), path = owner + '/Folder';
const query = async (sql, args = []) => (await db.query(sql, args)).rows;
const actor = id => db.exec(`RESET ROLE; SET ROLE authenticated; SET request.jwt.claim.sub='${id}'`);
const trash = async () => (await query('SELECT trash_user_file($1,true)::text stamp', [path]))[0].stamp;
try {
  await setupFileStorageFixture(db);
  await db.exec('CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql AS \'SELECT false\'');
  await db.exec(await readFile('supabase/migrations/20261214010000_file_work.sql','utf8'));
  await query('INSERT INTO auth.users VALUES($1),($2)', [owner, other]);
  await query("INSERT INTO profiles VALUES($1,'test@example.invalid')", [owner]);
  await db.exec('UPDATE streamly_internal.library_storage_control SET layout_version=2');
  await actor(owner);
  await query('SELECT create_user_file_folder($1)', [path]);
  await query("SELECT create_user_file_folder($1||'/Album ['||i||']') FROM generate_series(1,1393) i", [path]);
  await query("SELECT create_user_file_folder($1||'-sibling')", [path]);
  await db.exec('RESET ROLE');
  await query(`INSERT INTO storage.objects(bucket_id,name)
    SELECT 'users',streamly_internal.file_storage_key($1||'/Album ['||i||']/音.bin')
    FROM generate_series(1,365) i`, [path]);
  await db.exec('ANALYZE storage.objects; ANALYZE public.user_file_metadata');
  await actor(other);
  await assert.rejects(trash(), /access denied/);
  await actor(owner);
  const leaf = path + '/Album [1]/音.bin';
  await assert.rejects(query('UPDATE user_file_metadata SET source_id=NULL,trashed_at=now() WHERE object_path=$1', [leaf]), /server-managed/);
  await assert.rejects(query("UPDATE user_file_metadata SET object_path=$1||'/absent',trashed_at=now() WHERE object_path=$1", [leaf]), /cannot contain|does not exist/);
  await db.exec('RESET ROLE; UPDATE streamly_internal.library_storage_control SET pause_library_writes=true; SET ROLE authenticated');
  await assert.rejects(trash(), /maintenance/);
  await db.exec('RESET ROLE; UPDATE streamly_internal.library_storage_control SET pause_library_writes=false; SET ROLE authenticated');
  const stampStart = performance.now();
  const stamp = await trash();
  const elapsed = Math.round(performance.now() - stampStart);
  assert.ok(elapsed < 8000, 'Trash preparation exceeded the authenticated statement timeout');
  assert.equal(await trash(), stamp);
  assert.deepEqual(await query(`SELECT count(*) FILTER (WHERE trashed_at=$1)::int trashed,
      count(*) FILTER (WHERE trashed_at IS NULL)::int live,
      count(source_id)::int files FROM user_file_metadata`, [stamp]), [{ trashed: 1759, live: 1, files: 365 }]);
  await db.exec('RESET ROLE; SET ROLE service_role');
  const begin = () => query('SELECT begin_user_file_deletion($1,$2,$3,true) id', [owner, path, stamp]);
  const [{ id }] = await begin();
  const pending = () => query('SELECT * FROM user_file_deletion_objects($1,$2) LIMIT 100', [id, owner]);
  const finish = () => query('SELECT finish_user_file_deletion($1,$2)', [id, owner]);
  await assert.rejects(finish(), /not complete/);
  let removed = 0;
  for (const size of [100,100,100,65]) {
    const batch = await pending();
    assert.equal(batch.length, size);
    assert.ok(batch.every(row => row.bucket_id === 'users' && row.name.startsWith(owner+'/files-utf8/')));
    const deleted = await query("DELETE FROM storage.objects WHERE bucket_id='users' AND name=ANY($1::text[]) RETURNING id", [batch.map(row => row.name)]);
    removed += deleted.length;
    assert.equal((await begin())[0].id, id, 'Retry uses the original receipt');
  }
  assert.equal(removed, 365);
  await finish();
  await finish();
  await actor(owner);
  assert.deepEqual(await query('SELECT object_path FROM user_file_metadata'), [{object_path: path+'-sibling'}]);
  console.log(`PASS 1,394 folders and 365 files moved to Trash in ${elapsed} ms, with guarded cleanup and retry`);
} finally { await db.close(); }
