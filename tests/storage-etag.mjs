// Exercise the checked Docker module and the real Edge handler against a synthetic object.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(process.argv[2], 'utf8');
const module = {};
let mode = 'md5';
vm.runInNewContext(source, {
  module, process: { env: { STORAGE_VIDEO_VERSION_BUCKETS: 'users' } },
  require(name) {
    if (name === 'node:crypto') return crypto;
    if (name === 'node:fs') return { readFileSync(path) {
      assert.equal(path, '/run/myhostage-etag/mode');
      return mode;
    } };
    assert.equal(name, '../../../config');
    return { getConfig: () => ({ storageBackendType: 'file' }) };
  },
});
const { versionRead } = module.exports;
const object = { id: crypto.randomUUID(), version: crypto.randomUUID(), metadata: { mimetype: 'video/mp4' } };
const request = {
  routeOptions: { url: '/object/authenticated/:bucketName/*' },
  isAuthenticated: true, jwtPayload: { role: 'service_role' },
  method: 'HEAD', headers: { 'x-mh-video-version': 'probe' },
};
mode = 'version';
assert.equal(versionRead({ ...request, jwtPayload: { role: 'authenticated' } }, 'users', object), undefined);
assert.equal(versionRead(request, 'other', object), undefined);
assert.equal(versionRead({ ...request, headers: {} }, 'users', object), undefined);
assert.equal(versionRead(request, 'users', { ...object, version: null }).status, 409);
assert.equal(versionRead(request, 'users', { ...object, metadata: { mimetype: 'image/png' } }), undefined);

const video = {
  id: crypto.randomUUID(), owner_id: crypto.randomUUID(), storage_bucket: 'users',
  file_name: 'fixture.mp4', mime_type: 'video/mp4', processing_status: 'ready',
};
video.processed_storage_path = video.owner_id + '/fixture.mp4';
let authorized = true;
const grants = new Set();
const db = {
  from(table) {
    return {
      select() { return this; }, eq() { return this; },
      maybeSingle: () => ({ data: table === 'videos' ? video : {} }),
      insert({ token_hash }) { grants.add(token_hash); return {}; },
      delete() { return this; }, lt() {},
    };
  },
  rpc(name, args) {
    return { data: authorized && (name !== 'check_video_playback' || grants.has(args.p_hash)) };
  },
};
let reads = 0;
const upstream = async (url, options) => {
  reads++;
  assert.equal(url, 'http://kong:8000/storage/v1/object/authenticated/users/' + video.processed_storage_path);
  const headers = Object.fromEntries(new Headers(options.headers));
  const plan = versionRead({ ...request, method: options.method, headers }, 'users', object);
  const response = { ETag: plan?.tag ?? '"' + '0'.repeat(32) + '"', 'Content-Length': '16' };
  if (plan?.status) return new Response(null, { status: plan.status, headers: response });
  if (options.method === 'HEAD') return new Response(null, { headers: response });
  const range = plan ? plan.range : headers.range;
  if (range) {
    response['Content-Range'] = 'bytes 0-1/16';
    response['Content-Length'] = '2';
  }
  return new Response(range ? '01' : '0123456789abcdef', { status: range ? 206 : 200, headers: response });
};

const edge = readFileSync('supabase/functions/serve-media/index.ts', 'utf8').replace(/^import .*;\r?\n/gm, '');
const js = ts.transpileModule(edge, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
const env = { SUPABASE_URL: 'http://kong:8000', SUPABASE_PUBLIC_URL: 'https://fixture.invalid',
  SUPABASE_SERVICE_ROLE_KEY: 'fixture', STORAGE_VIDEO_VERSION_BUCKETS: 'users' };
let serve;
new Function('Deno', 'createClient', 'fetch', js)(
  { env: { get: key => env[key] }, serve: handler => { serve = handler; } }, () => db, upstream);
const handle = (url, headers, method = 'GET') => serve(new Request(url, { headers, method }));
const grant = async () => {
  const response = await handle(env.SUPABASE_PUBLIC_URL + '/functions/v1/serve-media?id=' + video.id);
  assert.equal(response.status, 200);
  return new URL((await response.json()).url);
};
const range = { Range: 'bytes=0-1' };
mode = 'md5';
const old = await grant();
assert.equal(old.searchParams.has('v'), false);
mode = 'version';
assert.equal((await handle(old, range)).status, 206);
const pinned = await grant();
const tag = '"mh-v1-' + pinned.searchParams.get('v') + '"';
assert.match(tag, /^"mh-v1-[0-9a-f]{64}"$/);
assert.equal((await handle(pinned, {}, 'HEAD')).headers.get('etag'), tag);
const bytes = await handle(pinned, range);
assert.equal(bytes.status, 206);
assert.equal(bytes.headers.get('etag'), tag);
assert.equal(await bytes.text(), '01');
assert.match(bytes.headers.get('cache-control'), /no-store/);
assert.equal((await handle(pinned, { 'If-None-Match': tag })).status, 304);
assert.equal((await handle(pinned, { ...range, 'If-Range': '"stale"' })).status, 200);
mode = 'drain';
assert.equal((await grant()).searchParams.has('v'), false);
assert.equal((await handle(pinned, range)).status, 206);
mode = 'md5';
assert.equal((await handle(pinned, range)).status, 409);
assert.equal((await handle(await grant(), range)).status, 206);
mode = 'version';
object.version = crypto.randomUUID();
assert.equal((await handle(pinned, range)).status, 412);
const fresh = await grant();
const tampered = new URL(pinned);
tampered.searchParams.set('v', fresh.searchParams.get('v'));
const before = reads;
assert.equal((await handle(tampered, range)).status, 403);
authorized = false;
assert.equal((await handle(fresh, { 'If-None-Match': tag })).status, 403);
assert.equal(reads, before);
console.log('PASS grant binding, revoke, legacy links, ranges, conditional reads, replacement and rollback');

// Execute the deployment probe against the same simulated gateway, with no production data.
authorized = true;
const probe = readFileSync('scripts/check-video-etag.cjs', 'utf8');
for (const setting of ['version', 'md5', 'drain']) {
  mode = setting;
  const errors = [];
  const processStub = { argv: ['node', '-', mode, video.id] };
  const task = new Function('process', 'fetch', 'console', probe.replace('check().catch', 'return check().catch'));
  await task(processStub, (url, init) => handle(url, init.headers, init.method), {
    log() {}, error: message => errors.push(message),
  });
  assert.deepEqual(errors, []);
  assert.equal(processStub.exitCode, undefined);
}
console.log('PASS deploy playback check in all three modes');
