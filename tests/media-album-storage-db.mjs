import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { setupFileStorageFixture } from './file-storage-fixture.mjs';

const db = new PGlite();
const sql = async (q, args = []) => (await db.query(q, args)).rows;
const migration = (name) => readFile('supabase/migrations/' + name + '.sql', 'utf8');
const owner = randomUUID(),
  guest = randomUUID(),
  session = randomUUID(),
  video = randomUUID(),
  photo = randomUUID();
const actor = (id) => db.exec("RESET ROLE; SET ROLE authenticated; SET request.jwt.claim.sub='" + id + "'");
const reset = () => db.exec('RESET ROLE');
try {
  await setupFileStorageFixture(db);
  await db.exec(`ALTER TABLE auth.sessions ADD PRIMARY KEY(id);
   ALTER TABLE profiles ADD COLUMN role text DEFAULT 'user';
   CREATE TABLE messenger_conversations(id uuid PRIMARY KEY,kind text,name text);
   CREATE TABLE messenger_members(conversation_id uuid,user_id uuid);
   CREATE FUNCTION messenger_name(uuid) RETURNS text LANGUAGE sql AS $$ SELECT $1::text $$;
   CREATE FUNCTION messenger_blocked(uuid,uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
   DROP FUNCTION media_access_for_user(text,uuid,uuid);
   GRANT SELECT ON videos,photos TO authenticated;
   ALTER TABLE photos ENABLE ROW LEVEL SECURITY; ALTER TABLE videos ENABLE ROW LEVEL SECURITY;`);
  await db.exec(`ALTER TABLE video_deletions ADD PRIMARY KEY(id), ADD COLUMN completed_at timestamptz;
    CREATE TABLE account_activation(user_id uuid,active boolean,must_change_password boolean);`);
  const deletion = await migration('20260929010000_video_deletion');
  await db.exec(
    deletion.slice(
      deletion.indexOf('CREATE FUNCTION public.guard_deleted_video'),
      deletion.indexOf('CREATE FUNCTION public.begin_video_deletion'),
    ) +
      deletion.slice(
        deletion.indexOf('CREATE FUNCTION public.finish_video_deletion'),
        deletion.indexOf('REVOKE ALL ON FUNCTION public.guard_deleted_video'),
      ),
  );
  await db.exec(await migration('20260930020000_video_deletion_staging_manifest'));
  const output = await migration('20261108070000_user_media_publication');
  await db.exec(
    output.slice(
      output.indexOf('CREATE FUNCTION public.guard_deleted_video_output'),
      output.indexOf('NOTIFY pgrst', output.indexOf('CREATE FUNCTION public.guard_deleted_video_output')),
    ),
  );
  const grants = await migration('20261019010000_messenger_group_sharing');
  await db.exec(grants.slice(0, grants.indexOf('CREATE FUNCTION public.messenger_groups_rpc')) + 'COMMIT;');
  const fileRules = await migration('20260924010000_add_public_files');
  for (const fn of ['user_file_ancestor_paths', 'public_file_root', 'resolve_public_user_file'])
    await db.exec(fileRules.match(new RegExp('CREATE FUNCTION public\\.' + fn + '[\\s\\S]*?\\$\\$;'))[0]);
  for (const name of [
    '20261108090000_revocable_library_storage_links',
    '20261212003000_media_deletion_references',
    '20261212010000_media_albums',
    '20261212020000_bulk_media',
    '20261212030000_album_sharing',
  ])
    await db.exec(await migration(name));
  const stats = await migration('20261108030000_storage_analytics_identity');
  await db.exec(
    'CREATE TABLE analytics_personal_catalog(owner_id uuid,file_size bigint,content_type text);' +
      stats.slice(
        stats.indexOf('CREATE OR REPLACE VIEW public.analytics_personal_storage'),
        stats.indexOf('CREATE OR REPLACE VIEW public.analytics_object_inventory'),
      ),
  );
  await sql('INSERT INTO auth.users VALUES ($1),($2)', [owner, guest]);
  await sql('INSERT INTO profiles(id) VALUES ($1),($2)', [owner, guest]);
  await sql('INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)', [session, guest]);
  const img = owner + '/photos/' + photo + '/photo.jpg',
    clip = owner + '/videos/' + video + '/final.mp4';
  await sql("INSERT INTO storage.objects(bucket_id,name) VALUES ('users',$1),('users',$2)", [img, clip]);
  await sql(
    "INSERT INTO photos(id,owner_id,visibility,storage_path,storage_bucket,file_name,mime_type) VALUES($1,$2,'private',$3,'users','Photo.jpg','image/jpeg')",
    [photo, owner, img],
  );
  await sql(
    "INSERT INTO videos(id,owner_id,visibility,processing_status,storage_path,storage_bucket,file_name,mime_type) VALUES($1,$2,'private','ready',$3,'users','Video.mp4','video/mp4')",
    [video, owner, clip],
  );
  const catalog = () => sql('SELECT * FROM storage.objects ORDER BY id');
  const before = await catalog();
  const hash = 'c'.repeat(64);
  await sql(
    "INSERT INTO library_storage_link_grants(token_hash,resource_type,resource_id,media_role,user_id,session_id,expires_at) VALUES($1,'photo',$2,'original',$3,$4,now()+interval '10 minutes')",
    [hash, photo, guest, session],
  );
  const access = async (allowed) => {
    const [state] = await sql(
      'SELECT check_library_storage_link($1) IS NOT NULL AS saved, video_playback_allowed($2,$3,$4) AS playback, resolve_shared_image($5,$3,$4) IS NOT NULL AS preview',
      [hash, video, guest, session, img],
    );
    assert.deepEqual(state, { saved: allowed, playback: allowed, preview: allowed });
  };
  await access(false);
  const manage = async (action, data) => (await sql('SELECT manage_album($1,$2) id', [action, data]))[0].id;
  await actor(owner);
  const estimate = async () =>
    (
      await sql('SELECT selected_media_storage($1) result', [
        JSON.stringify([
          { id: video, kind: 'video' },
          { id: photo, kind: 'photo' },
        ]),
      ])
    )[0].result;
  const space = await estimate();
  assert.equal(space.usage, space.estimate);
  assert.ok(space.usage > 0);
  const id = await manage('create', {
    name: 'Gateway',
    items: [
      { id: photo, kind: 'photo' },
      { id: video, kind: 'video' },
    ],
  });
  const ref = async () => (await sql('SELECT id,revision FROM media_albums WHERE id=$1', [id]))[0];
  await sql("SELECT album_sharing_rpc($1,'save',$2)", [id, { ...(await ref()), users: [guest], groups: [] }]);
  assert.deepEqual(await estimate(), space);
  await actor(guest);
  await assert.rejects(estimate(), /own media/);
  await reset();
  await access(true);
  assert.deepEqual(await catalog(), before);
  await actor(owner);
  await manage('delete', await ref());
  assert.deepEqual(await estimate(), space);
  await reset();
  await access(false);
  assert.deepEqual(await catalog(), before);
  assert.equal((await sql('SELECT * FROM album_grants')).length, 0);
  assert.equal((await sql('SELECT * FROM album_items')).length, 0);
  console.log('PASS live and saved gateway access, image and playback revocation, unchanged object catalog');
  await sql("INSERT INTO media_upload_jobs(id,owner_id,kind,status) VALUES($1,$2,'video','processing')", [
    video,
    owner,
  ]);
  const begin = async (user) => (await sql('SELECT begin_video_deletion($1,$2) ready', [video, user]))[0].ready;
  await assert.rejects(begin(guest), /denied/);
  assert.equal(await begin(owner), false);
  await assert.rejects(sql('SELECT finish_video_deletion($1,$2)', [video, owner]), /not complete/);
  await assert.rejects(
    sql("INSERT INTO storage.objects(bucket_id,name) VALUES('users',$1)", [clip + '.late']),
    /deletion has been requested/,
  );
  await sql("UPDATE media_upload_jobs SET status='cancelled' WHERE id=$1", [video]);
  assert.ok(await begin(owner));
  const eligible = () =>
    sql('SELECT * FROM photo_deletion_objects($1,$3) UNION ALL SELECT * FROM video_deletion_objects($2,$3)', [
      photo,
      video,
      owner,
    ]);
  assert.equal((await eligible()).length, 2);
  await sql(
    "INSERT INTO photos(id,owner_id,visibility,storage_path,storage_bucket,preview_path) VALUES($1,$2,'private',$3,'users',$4)",
    [randomUUID(), owner, img, clip],
  );
  assert.equal((await eligible()).length, 0);
  await actor(owner);
  assert.equal((await estimate()).estimate, 0);
  await actor(guest);
  await assert.rejects(eligible(), /permission/);
  await reset();
  await sql('SELECT finish_video_deletion($1,$2)', [video, owner]);
  assert.ok(await begin(owner));
  await sql('SELECT finish_video_deletion($1,$2)', [video, owner]);
  assert.equal((await sql('SELECT * FROM media_upload_jobs WHERE id=$1', [video])).length, 0);
  await assert.rejects(
    sql('INSERT INTO videos(id,owner_id) VALUES ($1,$2)', [video, owner]),
    /deletion has been requested/,
  );
  assert.deepEqual(await catalog(), before);
  console.log('PASS processing cancellation, late output and publication blocked, safe deletion retry');
  console.log('PASS deletion skips objects referenced by another record, browser roles denied');
} finally {
  await db.close();
}
