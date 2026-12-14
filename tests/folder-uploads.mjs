import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile('src/lib/folderUploads.ts', 'utf8');
const exports = {};
new Function('exports', ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText)(exports);
const { selectFiles, selectDirectory, selectDrop, planUploads, runUploadPlan } = exports;
const file = (name, path = '') => Object.assign(new File(['payload'], name), { webkitRelativePath: path });
const entryFile = name => ({ name, isFile: true, isDirectory: false, file: ok => ok(file(name)) });
let reads = 0;
const directory = (name, children = []) => ({ name, isDirectory: true, isFile: false, createReader: () => {
  let offset = 0;
  return { readEntries: ok => { reads++; const batch = children.slice(offset, offset + 100); offset += 100; ok(batch); } };
} });
const drop = entries => ({ items: entries.map(entry => ({ kind: 'file', webkitGetAsEntry: () => entry, getAsFile: () => entry.isFile ? file(entry.name) : file(entry.name) })) });
const tree = directory('qBittorrentPortable', [directory('App', [entryFile('no-extension')]), directory('Data', [directory('Empty')]), directory('Other', [entryFile('é & 文件.txt')]), entryFile('qBittorrentPortable.exe')]);
const { items } = await selectDrop(drop([tree, directory('Second folder'), entryFile('loose')]));
assert.equal(items.filter(item => !item.file).length, 6);
assert.equal(items.filter(item => item.file).length, 4);
assert.ok(items.find(item => item.path === 'qBittorrentPortable/Data/Empty' && !item.file));
assert.ok(items.find(item => item.path === 'qBittorrentPortable/App/no-extension' && item.file));
assert.equal(items[0].file, undefined);
const beforeLarge = reads;
const large = await selectDrop(drop([directory('Large', Array.from({ length: 251 }, (_, i) => entryFile('f' + i)))]));
assert.equal(large.items.length, 252, 'Drain every readEntries batch');
assert.equal(reads - beforeLarge, 4, 'Three batches and the empty end-of-directory response');
const picked = selectFiles([file('README', 'Root folder/Deep/README'), file('文.txt', 'Root folder/文.txt')], true);
assert.deepEqual(picked.items.filter(item => !item.file).map(item => item.path), ['Root folder', 'Root folder/Deep']);
assert.match(picked.notice, /Empty folders are not included/);
assert.equal(selectFiles([file('README')]).items[0].path, 'README');
assert.throws(() => selectFiles([], true), /Empty folders/);
assert.throws(() => selectFiles([file('README')], true), /paths are unavailable/);
for (const path of ['../evil', '/absolute', 'Root//x', 'Root/../x', 'Root/./x', 'Root/evil\\x', 'Root/\u0000x', 'Root/.folder', 'Root/.keep']) assert.throws(() => planUploads([{ path }]), /Invalid/);
assert.throws(() => planUploads([{ path: 'Root', file: file('Root') }, { path: 'Root/child' }]), /same path/);
assert.throws(() => planUploads([{ path: 'a', file: file('a') }, { path: 'a', file: file('a') }]), /Duplicate/);
assert.throws(() => planUploads([{ path: 'Same folder' }, { path: 'Same folder' }]), /Duplicate/);
await assert.rejects(selectDrop({ items: [{ kind: 'file', getAsFile: () => file('Directory') }] }), /cannot identify/);
await assert.rejects(selectDrop(drop([{ ...directory('Denied'), createReader: () => ({ readEntries: (_ok, fail) => fail(new Error('denied')) }) }])), /denied/);
let captured = 0;
await selectDrop({ items: [tree, entryFile('later')].map(entry => ({ kind: 'file', webkitGetAsEntry: () => { captured++; return entry; }, getAsFile: () => null })) });
assert.equal(captured, 2);
const handle = (name, children = []) => ({ name, kind: 'directory', async *values() { yield* children; } });
// Resolve one batch before stalling. Neither API may publish the partial plan.
for (const api of ['readEntries', 'iterator.next']) {
  for (const outcome of ['abort', 'timeout']) {
    const controller = new AbortController();
    let stalled, release, reads = 0, visits = 0, closed = 0;
    const started = new Promise(resolve => { stalled = resolve; });
    const lateFile = {
      ...entryFile('late.txt'), kind: 'file',
      file() { visits++; }, async getFile() { visits++; return file('late.txt'); },
    };
    const name = 'Stalled folder';
    const timeout = outcome === 'abort' ? 5000 : 15;
    const scan = api === 'readEntries'
      ? selectDrop(drop([{ ...directory(name), createReader: () => ({
          readEntries(ok) {
            if (++reads === 1) return ok([entryFile('first.txt')]);
            release = () => ok([lateFile]);
            stalled();
          },
        }) }]), controller.signal, timeout)
      : selectDirectory({ kind: 'directory', name, values: () => ({
          [Symbol.asyncIterator]() { return this; },
          async next() {
            if (++reads === 1) return { done: false, value: { name: 'first.txt', kind: 'file', getFile: async () => file('first.txt') } };
            return new Promise(resolve => {
              release = () => resolve({ done: false, value: lateFile });
              stalled();
            });
          },
          return() { closed++; return new Promise(() => {}); },
        }) }, controller.signal, timeout);
    await started;
    if (outcome === 'abort') controller.abort();
    let guard;
    try {
      const hung = new Promise((_, reject) => { guard = setTimeout(() => reject(new Error('Scan still locked')), 1000); });
      await assert.rejects(Promise.race([scan, hung]), outcome === 'abort'
        ? { name: 'AbortError' } : /timed out.*Stalled folder/i);
    } finally { clearTimeout(guard); }
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(reads, 2);
    assert.equal(visits, 0);
    assert.equal(closed, api === 'iterator.next' ? 1 : 0);
    console.log('PASS', api, outcome, 'after partial scan, late result ignored');
  }
}
const denied = new DOMException('Access blocked', 'NotReadableError');
const unavailable = async () => { throw denied; };
const nativeDenied = await selectDirectory(handle('Test', [
  { name: 'blocked.txt', kind: 'file', getFile: unavailable },
  { name: 'available.txt', kind: 'file', getFile: async () => file('available.txt') },
]));
const dropDenied = await selectDrop(drop([directory('Test', [
  { ...entryFile('blocked.txt'), file: (_ok, fail) => fail(denied) }, entryFile('available.txt'),
])]));
for (const selection of [nativeDenied, dropDenied]) {
  const sent = [], deniedFiles = [];
  await runUploadPlan(selection.items, async item => sent.push(item.path), (i, cause) => {
    assert.ok(cause instanceof exports.UnreadableFileError);
    deniedFiles.push(selection.items[i].path);
  });
  assert.deepEqual(sent, ['Test', 'Test/available.txt']);
  assert.deepEqual(deniedFiles, ['Test/blocked.txt']);
}
await assert.rejects(exports.readLocalFile(() => new Promise(() => {}), undefined, 5), exports.UnreadableFileError);
const cancelRead = new AbortController();
const pendingRead = exports.readLocalFile(() => new Promise(() => {}), cancelRead.signal);
cancelRead.abort();
await assert.rejects(pendingRead, {name:'AbortError'});
console.log('PASS isolated device read failures during native selection and drop, read timeout and cancellation');
const native = await selectDirectory(handle('Native', [handle('Empty'), handle('Deep', [{ name: 'README', kind: 'file', getFile: async () => file('README') }])]));
assert.deepEqual(native.items.map(item => item.path), ['Native', 'Native/Empty', 'Native/Deep', 'Native/Deep/README']);
const attempted = [], failures = [];
await runUploadPlan(items, async item => { attempted.push(item.path); if (item.path === 'qBittorrentPortable/App') throw new Error('Quota or permission denied'); }, (index, error) => failures.push([items[index].path, error.message]));
assert.ok(!attempted.includes('qBittorrentPortable/App/no-extension'));
assert.ok(attempted.includes('loose'));
assert.equal(failures.length, 2);
const interrupted = [];
await runUploadPlan([{ path: 'first', file: file('first') }, { path: 'last', file: file('last') }], async item => { if (item.path === 'first') throw new Error('Network interrupted'); interrupted.push(item.path); }, () => {});
assert.deepEqual(interrupted, ['last']);
const stop = new AbortController(), visited = [];
await assert.rejects(runUploadPlan(items, async item => {
  visited.push(item.path);
  stop.abort();
}, () => assert.fail('A cancellation must not count as a failure'), stop.signal), { name: 'AbortError' });
assert.equal(visited.length, 1);
await assert.rejects(selectDirectory(handle('Cancelled'), stop.signal), { name: 'AbortError' });
await assert.rejects(selectDrop(drop([tree]), stop.signal), { name: 'AbortError' });
console.log('PASS folder discovery, mixed selections, batched traversal, empty directories, names, paths, permissions/quota failure propagation and interruption isolation');

const progressSource = await readFile('src/lib/uploadProgress.ts', 'utf8');
const progress = {};
new Function('exports', ts.transpileModule(progressSource, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText)(progress);
const folders = Array.from({length:5602}, (_, i) => ({path:'Folder'+i}));
const sample = file('example.txt');
const files = Array.from({length:24250}, (_, i) => ({path:'Folder0/'+i, file:sample}));
const batch = progress.createUploadBatch([...folders, ...files], []);
for (let i=0; i<425; i++) batch.update(i, {state:'done'});
batch.update(425, {state:'uploading'});
const preparing = batch.snapshot(true);
assert.equal(preparing.stage, 'Preparing folders');
assert.equal(preparing.percent, 7);
assert.match(preparing.summary, /425\/5602 folders created/);
assert.equal(preparing.rows.length, 1);
for (let i=425; i<folders.length; i++) batch.update(i, {state:'done'});
for (let i=0; i<files.length/2; i++) batch.update(folders.length+i, {state:'done'});
const halfway = batch.snapshot(true);
assert.equal(halfway.stage, 'Uploading files');
assert.equal(halfway.percent, 50);
assert.equal(halfway.remaining, 12125);
batch.stop('cancelled', 'Stopped');
const stopped = batch.snapshot(false);
assert.match(stopped.summary, /12125 cancelled.*Incomplete/);
const retry = progress.createUploadBatch(stopped.rows, stopped.rows);
assert.equal(retry.snapshot(true).remaining, 12125);
for (let i=folders.length+12125; i<stopped.rows.length; i++) retry.update(i, {state:'skipped'});
assert.equal(retry.snapshot(false).remaining, 0);
assert.match(retry.snapshot(false).summary, /12125 existing items kept.*Finished without replacing/);
console.log('PASS progress for 5,602 folders and 24,250 files, cancellation and continuation');
