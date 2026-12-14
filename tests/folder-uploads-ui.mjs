// Local fixture only. Native OS gestures are represented by browser entry APIs.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { chromium, firefox, webkit } from 'playwright';
const base = process.env.TEST_BASE_URL;
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const engine = process.env.TEST_BROWSER || process.env.BROWSER_ENGINE || 'chromium';
const type = engine === 'firefox' ? firefox : engine === 'webkit' ? webkit : chromium;
const channel = engine === 'edge' ? 'msedge' : engine === 'chrome' ? 'chrome' : engine === 'chromium' ? process.env.BROWSER_CHANNEL : undefined;
const browser = await type.launch({ headless: true, ...(channel ? { channel } : {}) });
const temp = await mkdtemp(path.join(os.tmpdir(), 'myhostage-folders-'));
const owner = '11111111-1111-4111-8111-111111111111';
const picked = path.join(temp, 'Folder with spaces');
await mkdir(path.join(picked, 'Deep + Nested'), { recursive: true });
await writeFile(path.join(picked, 'Deep + Nested', 'README'), 'nested payload');
await writeFile(path.join(picked, 'é & 文件.txt'), 'unicode payload');
try {
 for (const width of [1440, 390]) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { configurable: true, writable: true, value: undefined }); });
  const page = await context.newPage(), entries = new Map(), errors = [], payloads = new Map(), resumable = new Map();
  let rejectName = '';
  let hold = '', held = false, timeout = false;
  let releaseFolder;
  const folderPending = new Promise(resolve => { releaseFolder = resolve; });
  const writes = [];
  const uploadServer = createServer(async (request, response) => {
   response.setHeader('Access-Control-Allow-Origin', '*'); response.setHeader('Access-Control-Allow-Headers', '*');
   response.setHeader('Access-Control-Allow-Methods', '*'); response.setHeader('Access-Control-Expose-Headers', 'Location,Upload-Offset,Upload-Length,Tus-Resumable');
   if (request.method === 'OPTIONS') { response.writeHead(204); response.end(); return; }
   assert.notEqual(request.method, 'DELETE', 'Cancellation never deletes an object');
   const chunks = [];
   try { for await (const chunk of request) chunks.push(chunk); }
   catch (error) { if (error.code === 'ECONNRESET') return; throw error; }
   if (request.url.includes('/upload/resumable')) {
    response.setHeader('Tus-Resumable', '1.0.0');
    assert.equal(request.headers['x-upsert'], 'false');
    let id = request.url.split('/').at(-1), item;
    if (request.method === 'POST') {
     const metadata = Object.fromEntries(request.headers['upload-metadata'].split(',').map(pair => { const [key, value] = pair.split(' '); return [key, Buffer.from(value, 'base64').toString()]; }));
     id = Buffer.from(metadata.bucketName+'/'+metadata.objectName+'/'+randomUUID()).toString('base64url');
     item = { path: metadata.objectName.replace('/files/', '/'), size: Number(request.headers['upload-length']), chunks: [] };
     resumable.set(id, item);
     response.setHeader('Location', 'https://upload-test.storage.supabase.co/storage/v1/upload/resumable/' + id);
    } else item = resumable.get(id);
    if (request.method === 'HEAD') {
     response.setHeader('Upload-Length', String(item.size));
     response.setHeader('Upload-Offset',String(Buffer.concat(item.chunks).length));
     response.writeHead(200); response.end(); return;
    }
    writes.push(item.path);
    if (hold && item.path.endsWith(hold) && request.method === 'PATCH') { held = true; return; }
    item.chunks.push(...chunks);
    const payload = Buffer.concat(item.chunks); response.setHeader('Upload-Offset', String(payload.length));
    if (payload.length === item.size) { entries.set(item.path, { folder: false, size: payload.length }); payloads.set(item.path, payload); }
    response.writeHead(request.method === 'POST' ? 201 : 204); response.end(); return;
   }
   // The production IIS proxy rejects both literal and encoded plus signs.
   if (/\+|%2b|\/web\.config(?:\/|$)/i.test(request.url)) { response.writeHead(404); response.end(); return; }
   const physical = decodeURIComponent(request.url.split('/users/')[1]);
   const p = physical.replace('/files/', '/');
   writes.push(p);
   if (hold && p.endsWith(hold)) { held = true; return; }
   assert.equal(request.headers['x-upsert'], 'false');
   if (p.endsWith('/once-504.mht') && writes.filter(path => path === p).length === 1) {
    response.writeHead(504); response.end('{}'); return;
   }
   if (p.endsWith('/' + rejectName) || entries.has(p)) { response.writeHead(413); response.end('{}'); return; }
   const payload = Buffer.concat(chunks); payloads.set(p, payload); entries.set(p, { folder: false, size: payload.length });
   if (p.endsWith('/saved-504.mht')) { response.writeHead(504); response.end('{}'); return; }
   if (p.endsWith('/ambiguous')) { response.destroy(); return; }
   response.setHeader('Content-Type', 'application/json'); response.end(JSON.stringify({ Key: physical }));
  });
  await new Promise(resolve => uploadServer.listen(0, '127.0.0.1', resolve));
  await context.addInitScript(port => {
   const open = XMLHttpRequest.prototype.open;
   XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    if (String(url).includes('/storage/v1/object/users/') || String(url).includes('/storage/v1/upload/resumable')) url = 'http://127.0.0.1:' + port + new URL(url).pathname;
    return open.call(this, method, url, ...rest);
   };
  }, uploadServer.address().port);
  page.on('pageerror', error => errors.push(error.message));
  const now = new Date().toISOString();
  const meta = () => [...entries].map(([object_path, item]) => ({ object_path, owner_id: owner, is_folder: item.folder, file_size: item.size, mime_type: '', updated_at: now, created_at: now, trashed_at: null }));
  await page.route('https://upload-test.supabase.co/**', async route => {
   const request = route.request(), url = new URL(request.url());
   if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } });
   const body = () => request.postDataJSON();
   if (url.pathname.endsWith('/functions/v1/download-user-file')) {
    assert.equal(request.method(), 'POST');
    assert.equal(request.headers().authorization, 'Bearer fixture');
    const bytes = payloads.get(body().path);
    assert.ok(bytes);
    return route.fulfill({ body: bytes, contentType: 'application/octet-stream' });
   }
   if (url.pathname.endsWith('/rpc/create_user_file_folder')) {
    const p = body().p_path;
    if (p === owner + '/Native folder/Empty') await folderPending;
    if (p.endsWith('/' + rejectName) || entries.has(p)) return route.fulfill({ status: 409, json: { message: 'Folder conflict' } });
    entries.set(p, { folder: true, size: 0 }); return route.fulfill({ json: null });
   }
   if (url.pathname.endsWith('/rpc/resolve_user_file_location')) return route.fulfill({ json: { bucket: 'users', path: body().p_path.replace(owner + '/', owner + '/files/'), id: null } });
   if (url.pathname.endsWith('/rpc/file_manager_objects')) {
    if (timeout) return route.fulfill({ status: 500, json: { code: '57014', message: 'canceling statement due to statement timeout' } });
    const prefix = body().p_folder + '/';
    const children = [...entries].filter(([p]) => p.startsWith(prefix) && !p.slice(prefix.length).includes('/')).map(([p, item]) => ({ name: p.slice(prefix.length), id: item.folder ? null : p, metadata: { size: item.size }, updated_at: now }));
    return route.fulfill({ json: children.slice(body().p_offset ?? 0, (body().p_offset ?? 0) + (body().p_limit ?? 100)) });
   }
   if (url.pathname.includes('/rest/v1/user_file_metadata') && url.searchParams.has('object_path')) {
    return route.fulfill({json:meta().filter(row=>'eq.'+row.object_path===url.searchParams.get('object_path'))});
   }
   if (url.pathname.endsWith('/rpc/file_manager_metadata') || url.pathname.includes('/rest/v1/user_file_metadata')) return route.fulfill({ json: meta() });
   if (url.pathname.endsWith('/rpc/file_manager_storage_bytes')) return route.fulfill({ json: [...entries.values()].reduce((sum, item) => sum + item.size, 0) });
   return route.fulfill({ json: [] });
  });
  await page.goto(base + '/tests/file-integrity.html');
  await page.getByText('This folder is empty', { exact: true }).waitFor();
  timeout = true;
  await page.reload();
  await page.getByText(/Loading files timed out/).waitFor();
  assert.equal(await page.getByText('This folder is empty').count(), 0);
  timeout = false;
  await page.getByRole('button', {name:'Retry loading files'}).click();
  await page.getByText('This folder is empty', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Upload', exact: true }).click();
  const chooserPending = page.waitForEvent('filechooser');
  await page.getByRole('dialog', { name: 'Upload files' }).getByRole('button', { name: 'Add Folder', exact: true }).click();
  const chooser = await chooserPending;
  assert.equal(await chooser.element().getAttribute('aria-label'), 'Select folder for upload');
  assert.equal(await chooser.element().evaluate(input => !!input.closest('[role="dialog"]') && !input.closest('[inert]')), true, 'Folder chooser must belong to the active modal');
  await chooser.setFiles(picked);
  const dialog = page.getByRole('dialog', { name: 'Upload files' });
  await dialog.getByText(/Upload complete/).waitFor();
  assert.equal(entries.size, 4); assert.equal(payloads.size, 2);
  assert.equal(entries.get(owner + '/Folder with spaces/Deep + Nested').folder, true);
  assert.equal(createHash('sha256').update(payloads.get(owner + '/Folder with spaces/Deep + Nested/README')).digest('hex'), createHash('sha256').update('nested payload').digest('hex'));
  assert.match(await dialog.innerText(), /Empty folders are not included/);
  await mkdir('output/folder-uploads', { recursive: true });
  await page.screenshot({ path: `output/folder-uploads/${engine}-${width}.png` });
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  await page.evaluate(() => { window.showDirectoryPicker = () => { throw new Error('Directory discovery denied'); }; });
  await page.getByRole('button', { name: 'Add Folder', exact: true }).click();
  await dialog.getByText('Directory discovery denied', { exact: true }).waitFor();
  assert.ok(!(await dialog.innerText()).includes('Upload complete'));
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  await page.evaluate(() => { window.showDirectoryPicker = undefined; });
  await page.getByText('Folder with spaces', { exact: true }).dblclick();
  await page.getByText('Deep + Nested', { exact: true }).waitFor();
  await page.reload(); await page.getByText('Deep + Nested', { exact: true }).waitFor();
  // Mixed folder/file drop into the nested destination, with an empty directory.
  await page.locator('.fm-drop-area').evaluate(element => {
   const leaf = name => ({ name, isFile: true, isDirectory: false, file: ok => ok(new File(['drop payload'], name)) });
   const dir = (name, children = []) => ({ name, isFile: false, isDirectory: true, createReader: () => { let done = false; return { readEntries: ok => { ok(done ? [] : children); done = true; } }; } });
   const roots = [dir('Dropped', [dir('Empty'), dir('Nested', [leaf('no-extension')])]), dir('Second'), leaf('loose')];
   const dataTransfer = { types: ['Files'], items: roots.map(entry => ({ kind: 'file', webkitGetAsEntry: () => entry, getAsFile: () => null })) };
   const event = new Event('drop', { bubbles: true, cancelable: true }); Object.defineProperty(event, 'dataTransfer', { value: dataTransfer }); element.dispatchEvent(event);
  });
  await dialog.getByText(/Upload complete/).waitFor();
  const destination = owner + '/Folder with spaces/';
  assert.ok(entries.get(destination + 'Dropped/Empty').folder);
  assert.equal(payloads.get(destination + 'Dropped/Nested/no-extension').toString(), 'drop payload');
  assert.ok(entries.has(destination + 'Second'));
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  // A duplicate selected root must leave all existing records and bytes intact.
  const before = entries.size;
  await page.getByRole('button', { name: 'Back to My Files', exact: true }).click();
  await page.getByText('Folder with spaces', { exact: true }).waitFor();
  await page.getByLabel('Select folder', { exact: true }).setInputFiles(picked);
  await dialog.getByText(/Incomplete/).waitFor();
  await dialog.locator('button:not(:disabled)').filter({ hasText: /^Done$/ }).waitFor();
  assert.equal(entries.size, before);
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  // Explicit recovery after a reload. Re-select the source, never replace a stored file.
  await page.reload();
  await page.getByText('Folder with spaces', { exact: true }).waitFor();
  await writeFile(path.join(picked, 'missing-' + width), 'restored');
  await page.getByRole('button', { name: 'Upload', exact: true }).click();
  const continuation = page.waitForEvent('filechooser');
  await dialog.getByRole('button', { name: 'Continue folder upload' }).click();
  const previousWrites = writes.length;
  await (await continuation).setFiles(picked);
  await dialog.getByText(/Finished without replacing/).waitFor();
  assert.deepEqual(writes.slice(previousWrites), [destination + 'missing-' + width]);
  await rm(path.join(picked, 'missing-' + width));
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  rejectName = 'denied';
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles([{ name: 'denied', mimeType: 'text/plain', buffer: Buffer.from('failed') }, { name: 'ambiguous', mimeType: 'text/plain', buffer: Buffer.from('committed before response lost') }, { name: 'okay', mimeType: 'text/plain', buffer: Buffer.from('success') }]);
  await dialog.locator('button:not(:disabled)').filter({ hasText: /^Done$/ }).waitFor();
  assert.match(await dialog.innerText(), /Incomplete/); assert.ok(!entries.has(owner + '/denied')); assert.ok(entries.has(owner + '/okay'), JSON.stringify({ paths: [...entries.keys()], text: await dialog.innerText() }));
  assert.equal(payloads.get(owner + '/ambiguous').toString(), 'committed before response lost');
  await page.keyboard.press('Escape'); assert.ok(await dialog.isVisible());
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  // Native handle discovery preserves even a completely empty selected folder.
  await page.evaluate(() => { window.showDirectoryPicker = async () => ({ kind: 'directory', name: 'Native folder', async *values() { yield { kind: 'directory', name: 'Empty', async *values() {} }; } }); });
  await page.getByRole('button', { name: 'Add Folder', exact: true }).click();
  await dialog.getByText('Native folder/Empty', { exact: true }).waitFor();
  await dialog.getByText('Creating folder…', { exact: true }).waitFor();
  assert.equal(await dialog.getByRole('progressbar', { name: 'Preparing folders' }).getAttribute('aria-valuenow'), '50');
  assert.ok(await dialog.evaluate(element => {
   const style = getComputedStyle(element);
   const ctx = document.createElement('canvas').getContext('2d');
   ctx.fillStyle = style.backgroundColor;
   ctx.fillRect(0, 0, 1, 1);
   const alpha = ctx.getImageData(0, 0, 1, 1).data[3];
   return style.backgroundImage === 'none' && alpha > 0 && alpha < 255 && element.scrollWidth <= innerWidth;
  }), 'Upload backdrop should keep the File Manager visible');
  assert.ok(await page.locator('.fm-card').first().isVisible());
  if (process.env.CAPTURE_PROGRESS) await page.screenshot({ path: '.runtime/upload-' + width + '.png' });
  releaseFolder();
  await dialog.locator('button:not(:disabled)').filter({ hasText: /^Done$/ }).waitFor();
  assert.ok(entries.get(owner + '/Native folder/Empty').folder);
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  const specialName = '2013-01-01   Example   ( first + second ).jpg';
  const jpeg = Buffer.alloc(2 * 1024 * 1024, 31);
  const specialKey = owner + '/Native folder/' + specialName;
  const large = Buffer.alloc(7 * 1024 * 1024, 37);
  await page.getByText('Native folder', { exact: true }).dblclick();
  await page.getByText('Empty', { exact: true }).waitFor();
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles({ name: specialName, mimeType: 'image/jpeg', buffer: jpeg });
  await dialog.getByText(/Upload complete/).waitFor({ timeout: 15000 });
  assert.ok(payloads.get(specialKey)?.equals(jpeg));
  assert.ok([...resumable.values()].some(item => item.path === specialKey));
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  await page.locator('.fm-card').filter({ hasText: 'first + second' }).getByRole('button', { name: /Actions for/ }).click();
  // Firefox may collapse repeated spaces in its Save As suggestion.
  // Verify the exact original filename supplied by the app before browser normalization.
  await page.evaluate(() => {
   const click = HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click = function () {
    if (this.download) window.requestedName = this.download;
    return click.call(this);
   };
  });
  const download = page.waitForEvent('download', { timeout: 10000 });
  await page.getByRole('menuitem', { name: 'Download', exact: true }).click();
  const received = await download;
  const stream = await received.createReadStream();
  const parts = [];
  for await (const chunk of stream) parts.push(chunk);
  assert.ok(Buffer.concat(parts).equals(jpeg));
  assert.equal(await page.evaluate(() => window.requestedName), specialName);
  assert.equal(received.suggestedFilename().replace(/ +/g, ' '), specialName.replace(/ +/g, ' '));
  console.log('PASS '+engine+' '+width+'px: small plus-name upload and download with exact bytes');
  const config = Buffer.alloc(168, 42);
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles({ name: 'web.config', mimeType: 'text/plain', buffer: config });
  await dialog.getByText(/Upload complete/).waitFor();
  assert.ok(payloads.get(owner + '/Native folder/web.config')?.equals(config));
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  await page.locator('.fm-card').filter({ hasText: 'web.config' }).getByRole('button', { name: /Actions for/ }).click();
  const configDownload = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'Download', exact: true }).click();
  const savedConfig = await configDownload;
  assert.equal(savedConfig.suggestedFilename(), 'web.config');
  const configParts = [];
  for await (const chunk of await savedConfig.createReadStream()) configParts.push(chunk);
  assert.ok(Buffer.concat(configParts).equals(config));
  console.log('PASS '+engine+' '+width+'px: translucent upload backdrop, folder progress and web.config round trip');
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles({ name: 'large.bin', mimeType: 'application/octet-stream', buffer: large });
  await dialog.getByText('large.bin', { exact: true }).waitFor();
  await dialog.locator('button:not(:disabled)').filter({ hasText: /^Done$/ }).waitFor();
  assert.equal(createHash('sha256').update(payloads.get(owner + '/Native folder/large.bin')).digest('hex'), createHash('sha256').update(large).digest('hex'));
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  for (const kind of ['small', 'large']) {
   held = false; hold = 'hold-' + kind;
   const files = ['saved-', 'hold-', 'later-'].map(prefix => ({ name: prefix + kind, mimeType: 'application/octet-stream', buffer: prefix === 'hold-' && kind === 'large' ? large : Buffer.from('kept') }));
   await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles(files);
   for (let i=0; !held && i<200; i++) await new Promise(resolve => setTimeout(resolve, 25));
   assert.ok(held, 'Active upload reached fixture');
   await dialog.getByRole('progressbar', { name: 'Uploading files' }).waitFor();
   if (kind==='large') {
    await dialog.getByRole('button',{name:'Pause',exact:true}).click();
    held=false;
    await dialog.getByRole('button',{name:'Resume',exact:true}).click();
    for(let i=0;!held&&i<100;i++)await new Promise(resolve=>setTimeout(resolve,30));
    assert.ok(held, 'Resumed active PATCH');
   }
   await dialog.getByRole('button', {name:'Cancel all'}).click();
   await page.getByRole('button',{name:'Cancel all',exact:true}).last().click();
   await dialog.getByText(/2 cancelled/).waitFor({ timeout: 5000 });
   assert.ok(!(await dialog.innerText()).includes('Upload complete'));
   assert.ok(!writes.some(p => p.endsWith('later-' + kind)));
   const beforeRetry=resumable.size;
   hold = '';
   await dialog.getByRole('button', {name:'Retry unfinished'}).click();
   await dialog.getByText(/Upload complete/).waitFor();
   assert.equal(resumable.size,beforeRetry,'Resume the original session on retry');
   assert.equal(writes.filter(p => p.endsWith('saved-' + kind)).length, 1);
   for (const f of files) assert.ok(payloads.get(owner + '/Native folder/' + f.name).equals(f.buffer));
   await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  }
  // A reload loses browser File objects. Only reselecting matching content may resume.
  hold='after-reload'; held=false;
  const reselected={name:hold,mimeType:'application/octet-stream',buffer:large};
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles([reselected]);
  for(let i=0;!held&&i<250;i++)await new Promise(resolve=>setTimeout(resolve,25));
  assert.ok(held);
  const sessions=resumable.size;
  await page.reload();
  await page.getByText('large.bin',{exact:true}).waitFor();
  hold='';
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles([reselected]);
  await dialog.getByText(/Upload complete/).waitFor();
  assert.equal(resumable.size,sessions);
  assert.ok(payloads.get(owner+'/Native folder/after-reload').equals(large));
  await dialog.getByRole('button',{name:'Done',exact:true}).click();
  // Simulate denials without real antivirus software or unsafe files.
  await page.evaluate(() => {
   window.showDirectoryPicker = async () => ({
    kind: 'directory', name: 'Read test',
    async *values() {
     for(let i=0;i<50;i++)yield { kind:'file', name:'blocked'+i+'.txt', getFile:async () => { throw new DOMException('Unavailable','NotReadableError'); } };
     yield { kind:'file', name:'safe.txt', getFile:async () => new File(['available'],'safe.txt',{type:'text/plain'}) };
    },
   });
  });
  await page.getByRole('button', { name: 'Add Folder', exact: true }).click();
  await dialog.getByText(/Incomplete/).waitFor();
  await dialog.getByRole('alert').getByText(/50 unreadable files were skipped/).waitFor();
  assert.ok(![...entries.keys()].some(path=>path.includes('Read test/blocked')));
  assert.equal(payloads.get(owner+'/Native folder/Read test/safe.txt')?.toString(), 'available');
  assert.equal(await dialog.getByRole('button', {name:'Retry failed files'}).count(), 0);
  assert.match(await dialog.innerText(), /1\/51 files completed.*50 failed/);
  assert.equal(await dialog.locator('p[title]').count(),50);
  await dialog.getByRole('button',{name:'Next', exact:true}).click();
  await dialog.getByText('Read test/safe.txt',{exact:true}).waitFor();
  await dialog.getByRole('button',{name:'Done',exact:true}).click();
  console.log('PASS '+engine+' '+width+'px: unreadable file skipped, sibling uploaded and warning retained');
  hold='skip-me'; held=false;
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles(['skip-me','after-skip'].map(name=>({name,mimeType:'text/plain',buffer:Buffer.from('test')})));
  await dialog.getByRole('button',{name:'Skip current file'}).click();
  await dialog.getByText(/1 skipped/).waitFor();
  await dialog.getByRole('button',{name:'Done',exact:true}).waitFor();
  assert.ok(entries.has(owner+'/Native folder/after-skip'));
  await dialog.getByRole('button',{name:'Done',exact:true}).click();
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles(['once-504.mht','saved-504.mht'].map(name=>({name,mimeType:'text/plain',buffer:Buffer.from('fixture')})));
  await dialog.getByText(/Finished without replacing/).waitFor({timeout:20000});
  assert.match(await dialog.innerText(), /1 retried after timeout/);
  assert.equal(writes.filter(p=>p.endsWith('/once-504.mht')).length,2);
  assert.equal(writes.filter(p=>p.endsWith('/saved-504.mht')).length,1);
  await dialog.getByRole('button',{name:'Done',exact:true}).click();
  console.log('PASS '+engine+' '+width+'px: one guarded 504 retry, no replay after confirmed save');
  // Hold the response and advance the inactivity timer, never the user data.
  await page.clock.install();
  hold='stalled.txt'; held=false;
  await page.locator('input[type=file]:not([webkitdirectory])').first().setInputFiles(['stalled.txt','after-timeout.txt'].map(name=>({name,mimeType:'text/plain',buffer:Buffer.from('fixture')})));
  for(let i=0;!held&&i<200;i++)await new Promise(resolve=>setTimeout(resolve,25));
  assert.ok(held);
  await page.clock.fastForward(121000);
  await dialog.getByText(/No upload progress for two minutes/).waitFor({timeout:10000});
  await dialog.getByText(/Incomplete/).waitFor();
  assert.ok(entries.has(owner+'/Native folder/after-timeout.txt'));
  console.log('PASS '+engine+' '+width+'px: stalled transfer failed individually, next file completed');
  await dialog.getByRole('button', { name: 'Done', exact: true }).click();
  hold = '';
  // Both APIs return a partial result, then stop answering. Control their
  // callbacks independently of the upload server and the running clock.
  for (const mode of ['drop', 'picker']) {
   const beginScan = async () => {
    await page.locator('.fm-drop-area').evaluate((element, mode) => {
     window.scanReads = 0;
     window.lateVisits = 0;
     const name = 'Stuck ' + mode;
     const late = { kind: 'file', name: 'late.txt', isFile: true, isDirectory: false,
      file() { window.lateVisits++; }, getFile() { window.lateVisits++; } };
     if (mode === 'picker') {
      window.showDirectoryPicker = async () => ({ kind: 'directory', name, async *values() {
       await new Promise(resolve => { window.releaseFirst = resolve; window.scanReads++; });
       yield { kind: 'file', name: 'first.txt', getFile: async () => new File(['partial'], 'first.txt') };
       await new Promise(resolve => { window.releaseLate = resolve; window.scanReads++; });
       yield late;
      } });
     } else {
      const entry = { name, isDirectory: true, isFile: false, createReader: () => ({
       readEntries(ok) {
        if (++window.scanReads === 1) {
         window.releaseFirst = () => ok([{ name: 'first.txt', isFile: true, isDirectory: false, file: cb => cb(new File(['partial'], 'first.txt')) }]);
        } else window.releaseLate = () => ok([late]);
       },
      }) };
      const dataTransfer = { types: ['Files'], items: [{ kind: 'file', webkitGetAsEntry: () => entry, getAsFile: () => null }] };
      const event = new Event('drop', { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
      element.dispatchEvent(event);
     }
    }, mode);
    if (mode === 'picker') await page.getByRole('button', { name: 'Add Folder', exact: true }).click();
    await dialog.getByText('Checking files and folders…').waitFor();
    await page.waitForFunction(() => window.scanReads === 1);
    await page.clock.fastForward(40000);
    await page.evaluate(() => window.releaseFirst());
    await page.waitForFunction(() => window.scanReads === 2);
    // More than a minute overall, less than a minute for each read.
    await page.clock.fastForward(30000);
    assert.ok(await dialog.getByText('Checking files and folders…').isVisible());
   };
   const existing = [...entries.keys()];
   const previousWrites = writes.length;
   await beginScan();
   await dialog.getByRole('button', { name: 'Cancel all' }).click();
   await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel all', exact: true }).click();
   await dialog.getByText(/Folder scan cancelled/).waitFor({ timeout: 3000 });
   assert.deepEqual([...entries.keys()], existing);
   // Hold the second upload open while the old browser callback arrives.
   let resume;
   const gate = new Promise(resolve => { resume = resolve; });
   await page.route('**/rpc/resolve_user_file_location', async route => { await gate; await route.fallback(); }, { times: 1 });
   const fresh = 'fresh-' + mode + '.txt';
   await dialog.locator('input[type=file]:not([webkitdirectory])').setInputFiles({ name: fresh, mimeType: 'text/plain', buffer: Buffer.from('new batch') });
   await dialog.getByText(fresh, { exact: true }).waitFor();
   await page.evaluate(() => window.releaseLate());
   await page.clock.fastForward(61000);
   assert.equal(await page.evaluate(() => window.lateVisits), 0);
   assert.ok(await dialog.getByText(fresh, { exact: true }).isVisible());
   assert.ok(await dialog.getByRole('button', { name: 'Cancel all' }).isEnabled());
   resume();
   await dialog.getByText(/Upload complete/).waitFor();
   assert.deepEqual(writes.slice(previousWrites), [owner + '/Native folder/' + fresh]);
   assert.deepEqual([...entries.keys()], [...existing, owner + '/Native folder/' + fresh]);
   await dialog.getByRole('button', { name: 'Done', exact: true }).click();
   await beginScan();
   await page.clock.fastForward(31000);
   await dialog.getByText(new RegExp('Timed out reading folder .*Stuck ' + mode)).waitFor({ timeout: 3000 });
   await page.evaluate(() => window.releaseLate());
   assert.equal(await dialog.getByText(/Upload complete/).count(), 0);
   assert.deepEqual([...entries.keys()], [...existing, owner + '/Native folder/' + fresh]);
   assert.equal(writes.length, previousWrites + 1);
   await dialog.getByRole('button', { name: 'Done', exact: true }).click();
   console.log('PASS '+engine+' '+width+'px: '+mode+' per-read timeout, Cancel all, immediate reuse and stale callback isolation');
  }
  assert.deepEqual(errors, []);
  console.log(`PASS ${engine} ${width}px: folder discovery, listing timeout recovery, mixed drop, empty folders, refresh, duplicates, quota errors, XHR and TUS cancellation, retry checksums and folder continuation`);
  await context.close();
  await new Promise(resolve => uploadServer.close(resolve));
 }
} finally { await browser.close(); await rm(temp, { recursive: true, force: true }); }
