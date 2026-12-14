// Execute the Edge handler against the real file resolver with isolated storage rows.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import { PGlite } from '@electric-sql/pglite';
import { setupFileStorageFixture } from './file-storage-fixture.mjs';

const db = new PGlite();
const owner = '11111111-1111-4111-8111-111111111111';
const member = '22222222-2222-4222-8222-222222222222';
const users = new Map([['owner', owner], ['member', member]]);
const path = owner + '/001   Photos & Video/Last, A & B/2013   ( first + second ).jpg';
const physical = path.replace('/', '/files/');
const base = 'http://internal.test';
const sql = async (query, args) => (await db.query(query, args)).rows;
const source = await readFile('supabase/functions/download-user-file/index.ts', 'utf8');
const js = ts.transpileModule(source.replace(/^import .*$/gm, ''), {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
}).outputText;
let handler, denyStorage = false;
const calls = [];
function createClient(url, key, options) {
  assert.equal(url, base);
  assert.equal(key, 'anon');
  const token = options.global.headers.Authorization.slice(7);
  const id = users.get(token);
  return {
    auth: { getUser: async supplied => ({ data: { user: supplied === token && id ? { id } : null } }) },
    rpc: async (name, args) => {
      assert.equal(name, 'resolve_user_file_location');
      assert.equal(args.p_write, false);
      await db.exec("SET ROLE authenticated; SET request.jwt.claim.sub='" + id + "'");
      try {
        return { data: (await sql('SELECT resolve_user_file_location($1,false) value', [args.p_path]))[0].value };
      } finally { await db.exec('RESET ROLE'); }
    },
  };
}
async function storage(url, options) {
  calls.push([url, options.headers.Authorization]);
  assert.equal(options.headers.apikey, 'anon');
  assert.equal(options.redirect, 'error');
  return new Response('test payload', { status: denyStorage ? 403 : 200, headers: { 'X-Internal': 'private' } });
}
new Function('Deno', 'createClient', 'fetch', js)({
  env: { get: key => ({ SUPABASE_URL: base, SUPABASE_ANON_KEY: 'anon' })[key] },
  serve: fn => { handler = fn; },
}, createClient, storage);
const post = (token, value = path) => handler(new Request('https://fixture.test/download-user-file', {
  method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {},
  body: JSON.stringify({ path: value }),
}));
try {
  await setupFileStorageFixture(db);
  await db.exec('UPDATE streamly_internal.library_storage_control SET layout_version=2');
  for (const id of users.values()) {
    await sql('INSERT INTO auth.users VALUES($1)', [id]);
    await sql("INSERT INTO profiles VALUES($1,'test@example.invalid')", [id]);
  }
  await sql("INSERT INTO storage.objects(bucket_id,name) VALUES('users',streamly_internal.file_storage_key($1))", [path]);
  for (const token of ['', 'invalid', 'member']) assert.equal((await post(token)).status, 404);
  for (const invalid of [physical, path + '/../other', path + '/.', path + 'x'.repeat(8192), null]) {
    assert.equal((await post('owner', invalid)).status, 404);
  }
  assert.equal(calls.length, 0);
  await sql('INSERT INTO user_file_shares VALUES($1,$2,$3)', [owner, path, member]);
  for (const token of users.keys()) {
    const result = await post(token);
    assert.equal(result.status, 200);
    assert.match(result.headers.get('cache-control'), /no-store/);
    assert.equal(result.headers.get('x-internal'), null);
    assert.equal(await result.text(), 'test payload');
    assert.deepEqual(calls.at(-1), [base + '/storage/v1/object/authenticated/users/' +
      physical.split('/').map(encodeURIComponent).join('/'), 'Bearer ' + token]);
  }
  await db.exec('DELETE FROM user_file_shares');
  assert.equal((await post('member')).status, 404);
  assert.equal(calls.length, 2);
  denyStorage = true;
  assert.equal((await post('owner')).status, 404);
  assert.equal(calls.length, 3);
  denyStorage = false;
  for (const name of ['WWW/web.config', 'WWW/Web.CONFIG', 'web.config/readme.txt']) {
    const value = owner + '/703   Example/' + name;
    await sql("INSERT INTO storage.objects(bucket_id,name) VALUES('users',streamly_internal.file_storage_key($1))", [value]);
    const before = calls.length;
    assert.equal((await post('member', value)).status, 404);
    assert.equal(calls.length, before);
    assert.equal((await post('owner', value)).status, 200);
    assert.deepEqual(calls.at(-1), [base + '/storage/v1/object/authenticated/users/' +
      value.replace('/', '/files/').split('/').map(encodeURIComponent).join('/'), 'Bearer owner']);
  }
  console.log('PASS web.config segments, exact casing, owner access and unrelated account denial');
  console.log('PASS plus-sign file downloads, caller credentials, permission revocation and Storage denial');
} finally { await db.close(); }
