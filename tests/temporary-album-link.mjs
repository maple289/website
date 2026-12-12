// Execute the Edge handler with isolated Auth, database and Storage transports.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID, createHash } from 'node:crypto';
import ts from 'typescript';

const owner = randomUUID(),
  album = randomUUID(),
  photo = randomUUID(),
  membership = randomUUID();
const path = owner + '/photos/' + photo + '/image.jpg';
let handler,
  link,
  allowed = true,
  reads = 0;
const client = {
  auth: { getUser: async () => ({ data: { user: { id: owner } } }) },
  rpc: async (name, args) => {
    if (name === 'create_temporary_share') {
      assert.equal(args.p_type, 'album');
      assert.equal(args.p_content, album);
      link = {
        id: randomUUID(),
        token_hash: args.p_hash,
        content_type: 'album',
        owner_id: owner,
        expires_at: new Date(Date.now() + 86400000).toISOString(),
      };
      return { data: { id: link.id, expires_at: link.expires_at } };
    }
    assert.equal(name, 'read_album_link');
    assert.equal(args.p_hash, link.token_hash);
    if (!allowed) return { data: null };
    if (!args.p_child)
      return {
        data: {
          type: 'album',
          name: 'Test',
          entries: [{ relative: membership, name: 'image.jpg', isFolder: false }],
        },
      };
    return { data: args.p_child === membership ? { content_type: 'photo', photo_id: photo } : null };
  },
  from(table) {
    const filters = {};
    const query = {
      select: () => query,
      eq: (key, value) => {
        filters[key] = value;
        return query;
      },
      maybeSingle: async () => {
        if (table === 'temporary_content_shares')
          return { data: filters.token_hash === link.token_hash ? { ...link } : null };
        if (table === 'storage_settings') return { data: {} };
        assert.equal(table, 'photos');
        assert.deepEqual(filters, { id: photo, owner_id: owner });
        return {
          data: { storage_path: path, file_name: 'image.jpg', storage_bucket: 'users', mime_type: 'image/jpeg' },
        };
      },
    };
    return query;
  },
};
const code = ts.transpileModule(
  (await readFile('supabase/functions/temporary-share/index.ts', 'utf8')).replace(/^import .*;\r?\n/gm, ''),
  { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } },
).outputText;
new Function('Deno', 'createClient', 'fetch', code)(
  { env: { get: () => 'https://fixture.invalid' }, serve: (fn) => (handler = fn) },
  () => client,
  async (url, opts) => {
    reads++;
    assert.equal(url, 'https://fixture.invalid/storage/v1/object/authenticated/users/' + path);
    assert.equal(opts.headers.Range, 'bytes=0-1');
    return new Response('ok', { status: 206, headers: { 'Content-Range': 'bytes 0-1/3' } });
  },
);
const endpoint = 'https://fixture.invalid/temporary-share';
const response = await handler(
  new Request(endpoint, { method: 'POST', body: JSON.stringify({ type: 'album', id: album }) }),
);
const { token } = await response.json();
assert.equal(createHash('sha256').update(token).digest('hex'), link.token_hash);
const request = (child = '', extra = '') =>
  handler(
    new Request(endpoint + '?token=' + token + '&child=' + child + extra, { headers: { Range: 'bytes=0-1' } }),
  );
assert.deepEqual((await (await request()).json()).entries, [
  { relative: membership, name: 'image.jpg', isFolder: false },
]);
assert.equal((await request(photo)).status, 404);
assert.equal((await request('../other')).status, 404);
assert.equal((await (await request(membership, '&metadata=1')).json()).type, 'photo');
const range = await request(membership);
assert.equal(range.status, 206);
assert.match(range.headers.get('cache-control'), /no-store/);
assert.equal(await range.text(), 'ok');
allowed = false;
assert.equal((await request(membership)).status, 404);
allowed = true;
link.revoked_at = new Date().toISOString();
assert.equal((await request(membership)).status, 404);
link.revoked_at = null;
link.expires_at = new Date(0).toISOString();
assert.equal((await request(membership)).status, 410);
assert.equal(reads, 1);
console.log('PASS album Edge handler, hashed token, range, metadata, membership, revocation and expiry');
