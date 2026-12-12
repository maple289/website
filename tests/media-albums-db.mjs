import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
const db = new PGlite();
const owner = randomUUID(),
  other = randomUUID(),
  photo = randomUUID(),
  video = randomUUID();
const sql = async (query, args = []) => (await db.query(query, args)).rows;
const actor = (id) => db.exec("RESET ROLE; SET ROLE authenticated; SET request.jwt.claim.sub='" + id + "'");
const apply = async (name) => db.exec(await readFile('supabase/migrations/' + name + '.sql', 'utf8'));
await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO authenticated;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT current_setting('request.jwt.claim.sub')::uuid $$;
CREATE TABLE profiles(id uuid PRIMARY KEY,role text DEFAULT 'user');
CREATE TABLE photos(id uuid PRIMARY KEY,owner_id uuid,visibility text DEFAULT 'private');
CREATE TABLE videos(id uuid PRIMARY KEY,owner_id uuid,visibility text DEFAULT 'private',processing_status text DEFAULT 'ready');
GRANT SELECT ON photos,videos TO authenticated;
CREATE FUNCTION active_account(uuid) RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$ SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id=$1) $$;
INSERT INTO profiles(id) VALUES ('${owner}'),('${other}');
INSERT INTO videos(id,owner_id) VALUES ('${video}','${owner}');
INSERT INTO photos(id,owner_id) VALUES ('${photo}','${owner}');`);
const group = randomUUID();
await db.exec(`CREATE TABLE messenger_conversations(id uuid PRIMARY KEY,kind text,name text);
CREATE TABLE messenger_members(conversation_id uuid,user_id uuid);
CREATE FUNCTION messenger_name(uuid) RETURNS text LANGUAGE sql AS $$ SELECT $1::text $$;
CREATE FUNCTION messenger_blocked(uuid,uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
INSERT INTO messenger_conversations VALUES ('${group}','group','Home');
INSERT INTO messenger_members VALUES ('${group}','${owner}');
ALTER TABLE photos ENABLE ROW LEVEL SECURITY; ALTER TABLE videos ENABLE ROW LEVEL SECURITY;`);
const sharing = await readFile('supabase/migrations/20261019010000_messenger_group_sharing.sql', 'utf8');
await db.exec(
  sharing.slice(0, sharing.indexOf('CREATE OR REPLACE FUNCTION public.can_access_reaction_media')) +
    sharing.slice(
      sharing.indexOf('CREATE FUNCTION public.media_sharing_rpc'),
      sharing.indexOf('CREATE FUNCTION public.shared_media_ids'),
    ) +
    'COMMIT;',
);
await db.exec(`CREATE TABLE user_file_metadata(owner_id uuid, object_path text, is_folder boolean, trashed_at timestamptz,PRIMARY KEY(owner_id,object_path));
ALTER TABLE photos ADD COLUMN file_name text DEFAULT 'photo.jpg';
ALTER TABLE videos ADD COLUMN file_name text DEFAULT 'movie.mp4';`);
const temporary = await readFile('supabase/migrations/20261007010000_content_context_actions.sql', 'utf8');
await db.exec(temporary.slice(0, temporary.indexOf('-- Server-authorized plan')));
await apply('20261212010000_media_albums');
await apply('20261212020000_bulk_media');
await apply('20261212030000_album_sharing');
const manage = async (action, data) => (await sql('SELECT manage_album($1,$2) AS id', [action, data]))[0].id;
const albums = () => sql('SELECT * FROM album_summary ORDER BY name');
await actor(owner);
const items = [
  { kind: 'photo', id: photo },
  { kind: 'video', id: video },
];
const bulk = (action, data = {}, input = items) =>
  sql('SELECT bulk_media($1,$2,$3)', [JSON.stringify(input), action, data]);
await bulk('share', { users: [other], groups: [] });
await bulk('share', { users: [], groups: [group] });
const grants = async () => (await sql("SELECT media_sharing_rpc('video',$1,'get') state", [video]))[0].state;
assert.equal((await grants()).users[0].id, other);
assert.deepEqual((await grants()).selected_groups, [group]);
await bulk(
  'public',
  {},
  items.map((i) => ({ ...i, visibility: 'private' })),
);
await assert.rejects(
  bulk(
    'private',
    {},
    items.map((i) => ({ ...i, visibility: 'private' })),
  ),
  /changed/,
);
await bulk(
  'private',
  {},
  items.map((i) => ({ ...i, visibility: 'public' })),
);
assert.deepEqual((await grants()).selected_groups, [group]);
await actor(other);
await assert.rejects(bulk('share', { users: [owner], groups: [] }), /owner/);
await actor(owner);
console.log('PASS additive media grants, visibility, concurrency and ownership');
const id = await manage('create', { name: 'A', items });
await manage('create', { name: 'B' });
const original = await albums();
const personalItems = () => sql(`SELECT i.video_id, i.photo_id, a.name
  FROM album_items i JOIN media_albums a ON a.id = i.album_id
  WHERE a.owner_id = auth.uid()`);
await manage('add', { albums: original, items });
assert.equal((await personalItems()).length, 4);
assert.equal(new Set((await personalItems()).map(row => row.video_id || row.photo_id)).size, 2);
await assert.rejects(manage('delete', original[1]), /changed/);
assert.deepEqual(
  (await albums()).map((a) => [+a.photos, +a.videos]),
  [
    [1, 1],
    [1, 1],
  ],
);
await manage('cover', { ...(await albums())[0], items: [items[1]] });
assert.equal((await albums())[0].video_id, video);
await actor(other);
assert.equal((await albums()).length, 0);
assert.equal((await personalItems()).length, 0);
assert.equal((await sql('SELECT * FROM album_items')).length, 0);
await assert.rejects(manage('edit', { id, name: 'X' }), /denied/);
await assert.rejects(manage('create', { name: 'X', items }), /denied/);
assert.equal((await albums()).length, 0);
await actor(owner);
await manage('remove', { ...(await albums())[1], items: [items[0]] });
assert.equal((await personalItems()).length, 3);
assert.equal(+(await albums())[1].photos, 0);
await manage('delete', (await albums())[1]);
assert.equal((await personalItems()).length, 2);
assert.equal((await sql('SELECT * FROM photos')).length, 1);
assert.equal((await sql('SELECT * FROM videos')).length, 1);
const album = async () => (await albums())[0];
const guest = randomUUID();
await db.exec("RESET ROLE; INSERT INTO profiles(id) VALUES ('" + guest + "')");
await actor(owner);
const share = async (users, groups, revision = null) =>
  sql("SELECT album_sharing_rpc($1,'save',$2)", [
    id,
    { users, groups, revision: revision ?? (await album()).revision },
  ]);
const stale = (await album()).revision;
await share([guest], [group]);
await assert.rejects(share([], [], stale), /changed/);
await assert.rejects(manage('add', { albums: [await album()], items }), /Confirm/);
await actor(guest);
assert.equal((await album()).videos, 1);
assert.equal((await personalItems()).length, 0);
await assert.rejects(manage('remove', { ...(await album()), items }), /denied/);
await assert.rejects(manage('add', { albums: [{ ...(await album()), confirmShared: true }], items }), /denied/);
const page = (filter, search = '', offset = 0) =>
  sql('SELECT * FROM album_media_page($1,$2,$3,$4)', [id, filter, search, offset]);
assert.equal((await page('all')).length, 2);
assert.equal((await page('photo', 'JPG'))[0].photo.id, photo);
assert.equal((await page('video', 'JPG')).length, 0);
assert.equal((await sql('SELECT * FROM photos')).length, 1);
await assert.rejects(share([], []), /owner/);
await assert.rejects(manage('delete', await album()), /denied/);
const hash = 'a'.repeat(64);
const create = async () => (await sql("SELECT create_temporary_share('album',$1,$2) link", [id, hash]))[0].link;
await assert.rejects(create(), /owner/);
await actor(owner);
const link = await create();
assert.equal((await album()).link_active, true);
await assert.rejects(create(), /active link/);
const read = async (child = '') => (await sql('SELECT read_album_link($1,$2,0) result', [hash, child]))[0].result;
await assert.rejects(read(), /permission/);
await db.exec('RESET ROLE');
const listing = await read();
assert.equal(listing.entries.length, 2);
assert.equal(await read(randomUUID()), null);
const child = listing.entries.find((e) => e.name === 'photo.jpg').relative;
assert.equal((await read(child)).photo_id, photo);
await actor(owner);
await manage('remove', { ...(await album()), items: [items[0]] });
assert.equal((await personalItems()).some(row => row.photo_id === photo), false);
await actor(guest);
assert.equal((await sql('SELECT * FROM photos')).length, 0);
await actor(owner);
await manage('add', { albums: [{ ...(await album()), confirmShared: true }], items });
await db.exec('RESET ROLE');
assert.equal((await read()).entries.length, 1);
assert.equal(await read(child), null);
await actor(owner);
await sql('SELECT revoke_temporary_share($1)', [link.id]);
await db.exec('RESET ROLE');
assert.equal(await read(), null);
await actor(owner);
await db.exec('RESET ROLE');
await sql(
  "UPDATE temporary_content_shares SET revoked_at=null,created_at=now()-interval '25 hours',expires_at=now()-interval '1 hour' WHERE id=$1",
  [link.id],
);
assert.equal(await read(), null);
await actor(owner);
assert.equal((await album()).link_active, false);
await share([], [group]);
await actor(guest);
assert.equal((await albums()).length, 0);
await db.exec("RESET ROLE; INSERT INTO messenger_members VALUES ('" + group + "','" + guest + "')");
assert.equal(await read(), null);
await actor(guest);
assert.equal((await albums()).length, 1);
await db.exec("RESET ROLE; DELETE FROM messenger_members WHERE user_id='" + guest + "'");
await actor(guest);
assert.equal((await albums()).length, 0);
assert.equal((await sql('SELECT * FROM videos')).length, 0);
await actor(owner);
await share([], []);
const extra = Array.from({ length: 500 }, () => ({ kind: 'photo', id: randomUUID() }));
await db.exec('RESET ROLE');
await sql('INSERT INTO photos(id,owner_id) SELECT unnest($1::uuid[]),$2', [extra.map((r) => r.id), owner]);
await actor(owner);
await assert.rejects(manage('add', { albums: [await album()], items: [...extra, items[0]] }), /500/);
await manage('add', { albums: [await album()], items: extra });
const pages = await Promise.all(Array.from({ length: 11 }, (_, i) => page('all', '', i)));
assert.equal(new Set(pages.flatMap((rows) => rows.slice(0, 48).map((r) => r.id))).size, 502);
await manage('remove', { ...(await album()), items: extra });
console.log('PASS pagination, literal search, 500-item operations and limit rejection');
assert.equal((await album()).shared, false);
await actor(other);
assert.equal((await sql('SELECT * FROM videos')).length, 1);
console.log('PASS album grants, group changes, revocation, independent access and link snapshots');
await db.exec('RESET ROLE');
assert.equal((await sql('SELECT * FROM videos')).length, 1);
await sql('DELETE FROM videos WHERE id=$1', [video]);
await actor(owner);
assert.equal((await albums())[0].photo_id, photo);
assert.equal((await personalItems()).length, 1);
console.log(
  'PASS private mixed albums, duplicate prevention, stale updates, isolation, membership and cover cleanup',
);
await db.close();
