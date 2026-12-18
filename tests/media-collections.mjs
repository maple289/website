import { galleryFilter } from './gallery-filter.mjs';
import { testGalleryAlbums } from './gallery-albums.mjs';
import { ZipReader, Uint8ArrayReader, TextWriter } from '@zip.js/zip.js';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as engines from 'playwright';
const engine = process.env.BROWSER_ENGINE || 'chromium';
const browser = await engines[engine].launch({
  headless: true,
  ...(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {}),
});
const owner = '11111111-1111-4111-8111-111111111111';
const base = process.env.TEST_BASE_URL;
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
try {
  for (const [width, height] of [
    [1366, 900],
    [390, 844],
    [844, 390],
    [768, 1024],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1100 });
    const page = await context.newPage();
    page.setDefaultTimeout(25000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
    await testGalleryAlbums(page, base, owner, width);
    const button = (name) => page.getByRole('button', { name, exact: true });
    const check = (name) => page.getByRole('checkbox', { name: 'Select ' + name });
    const rows = ['One', 'Two', 'Shared'].map((file_name, i) => ({
      id: crypto.randomUUID(),
      file_name,
      owner_id: i === 2 ? crypto.randomUUID() : owner,
      file_size: 1024,
      processing_status: 'ready',
      visibility: i === 2 ? 'public' : 'private',
      created_at: '2026-01-01',
      storage_path: '',
      preview_path: '',
    }));
    const mutations = [], albumChanges = [];
    let populated = false;
    let largeLibrary = false;
    const deletes = [];
    let packet, states;
    let failOnce = true,
      failDownload = false;
    await page.route('https://upload-test.supabase.co/**', async (route) => {
      const op = new URL(route.request().url()).pathname.split('/').pop();
      if (op === 'serve-media' || op === 'serve-shared-image')
        return route.fulfill({ json: { url: 'https://upload-test.supabase.co/content' } });
      if (op === 'content' && failDownload) return route.abort();
      if (op === 'content') return route.fulfill({ body: 'test bytes' });
      if (op === 'media_filter_groups') return route.fulfill({ json: [{ id: 'team', name: 'Team' }] });
      if (op === 'bulk_media') {
        const payload = route.request().postDataJSON();
        mutations.push(payload);
        return route.fulfill({ json: payload.p_items.length });
      }
      if (op === 'album_sharing_rpc')
        return route.fulfill({
          json: { revision: 'one', users: [], selected_groups: [], groups: [], visibility: 'private' },
        });
      if (op === 'album_summary') {
        const shared = route.request().url().includes('neq.');
        return route.fulfill({
          json: [
            {
              name: shared ? 'Family' : 'Trip',
              shared,
              updated_at: '2026-01-01',
              owner_id: shared ? 'guest' : owner,
              id: 'trip',
              revision: 'one',
              description: '',
              videos: 1,
              photos: 1,
            },
            ...(shared ? [] : [{
              updated_at: '2026-01-02',
              name: 'Empty', owner_id: owner, id: 'empty', revision: 'two', shared: true,
              description: '', videos: populated ? 1 : 0, photos: 0,
            }]),
          ],
        });
      }
      if (op === 'album_media_page') {
        if (route.request().postDataJSON().p_album === 'empty')
          return route.fulfill({ json: populated ? [{ video: rows[0] }] : [] });
        return route.fulfill({ json: [{ video: rows[0] }, { photo: rows[1] }] });
      }
      if (op === 'manage_album') {
        albumChanges.push(route.request().postDataJSON());
        if (albumChanges.at(-1).p_data.albums?.[0].id === 'empty') populated = true;
        return route.fulfill({ json: 'trip' });
      }
      if (op === 'submit_operation_batch') {
        assert.equal(packet, undefined);
        packet = route.request().postDataJSON();
        assert.equal(packet.p_action, 'media');
        assert.equal(packet.p_items.length, 2);
        states = packet.p_items.map(({id}) => {
          deletes.push(id);
          const row = rows.find(r => r.id === id);
          if (row.file_name === 'Two' && failOnce) {
            failOnce = false;
            return { id, state: 'failed' };
          }
          rows.splice(rows.indexOf(row),1);
          return { id, state: 'completed' };
        });
        return route.abort();
      }
      if (op === 'operation_batch_status') {
        assert.equal(route.request().postDataJSON().p_id, packet.p_id);
        return route.fulfill({ json: states });
      }
      if (op === 'file_work_control') {
        const id = route.request().postDataJSON().p_id;
        const job = states.find(r => r.id === id);
        assert.equal(job.state,'failed');
        deletes.push(id);
        rows.splice(rows.findIndex(r => r.id === id),1);
        job.state = 'completed';
        return route.fulfill({json:null});
      }
      const params = new URL(route.request().url()).searchParams;
      if (['photos', 'videos'].includes(op) && params.has('album_items.album_id')) {
        assert.equal(params.get('owner_id'), 'eq.' + owner);
        assert.equal(params.get('select'), '*,album_items(album_id)');
        if (op === 'videos') assert.equal(params.get('processing_status'), 'eq.ready');
        const trip = params.get('album_items.album_id') === 'eq.trip';
        if (largeLibrary && op === 'videos') return route.fulfill({ json: [] });
        if (largeLibrary && op === 'photos') {
          const offset = Number(params.get('offset'));
          assert.equal(params.get('limit'), '25');
          return route.fulfill({ json: Array.from({ length: 25 - offset }, (_, i) => ({
            ...rows[0], id: 'p' + (i + offset), file_name: 'Image ' + (i + offset), album_items: [],
          })) });
        }
        const candidates = rows.slice(0, 2).map((row, i) => ({
          ...row, album_items: trip && i === (op === 'videos' ? 0 : 1) ? [{ album_id: 'trip' }] : [],
        }));
        if (params.has('file_name')) {
          assert.equal(params.get('file_name'), 'ilike.%One%');
          return route.fulfill({ json: candidates.slice(0, 1) });
        }
        return route.fulfill({ json: candidates });
      }
      if (op === 'photos' && route.request().url().includes('select=id'))
        return route.fulfill({ json: [{ id: rows[0].id }] });
      if (op === 'gallery_page') {
        const q = route.request().postDataJSON();
        const found = rows.filter(row => row.file_name.includes(q.p_search));
        if (q.p_counts) return route.fulfill({ json: Object.fromEntries(['public','private'].map(v => {
          const group = found.filter(r => r.visibility === v);
          return [v, { all: group.length, none: group.filter(r => r.owner_id === owner).length, in: 0 }];
        })) });
        return route.fulfill({ json: found.filter(r => q.p_visibility === 'all' || r.visibility === q.p_visibility) });
      }
      if (op === 'photos' || op === 'videos') return route.fulfill({ json: rows });
      return route.fulfill({ json: [] });
    });
    for (const kind of ['photo', 'video']) {
      await page.goto(base + '/tests/media-collections.html?' + kind, { waitUntil: 'domcontentloaded' });
      await button('Select').click();
      await check('One').click();
      await check('Two').press('Space');
      await page.getByText('2 selected · 2.0 KB').waitFor();
      await button('Select all shown').click();
      await button('Deselect all').click();
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 0);
      await page.keyboard.press('Escape');
      await button('Select').click();
      await page.getByLabel('Sort media').selectOption('name');
      await button('Select').click();
      await galleryFilter(page).change('All Media', 'Private');
      await button('Select').click();
      await button('Select all shown').click();
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 2);
      await page.getByLabel('Search', { exact: true }).fill('One');
      await button('Select').click();
      await button('Select all shown').click();
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 1);
      await button('Cancel').click();
      await galleryFilter(page).change('All Media', 'All media');
    }
    await page.goto(base + '/tests/media-collections.html?albums#/albums');
    if (width === 1366) {
      await button('New Album').click();
      await page.getByLabel('Album name').fill('Summer');
      await page.getByLabel('Description').fill('Family photos');
      await button('Save').click();
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      assert.equal(albumChanges[0].p_action, 'create');
      assert.equal(albumChanges[0].p_data.name, 'Summer');
      await page.getByText('Trip', { exact: true }).click();
      await button('Select').click();
      await button('Select all shown').click();
      await page.goBack();
      await button('New Album').waitFor();
      await page.goForward();
      await button('Select').click();
      await check('One').click();
      await page.reload();
      await button('Select').waitFor();
      await page.getByRole('link', { name: 'Back to My Albums' }).click();
    }
    const picker = page.getByRole('dialog', { name: 'Add media to Trip' });
    await button('Actions for Trip').click();
    await page.getByRole('menuitem', { name: 'Add media' }).click();
    await picker.getByLabel('Already added video One').waitFor();
    assert.ok(await picker.evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth &&
      Array.from(dialog.querySelectorAll('input,select,button')).every((control) => {
        const rect = control.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= window.innerWidth;
      })));
    assert.ok(await picker.getByLabel('Already added photo Two').isDisabled());
    assert.equal(await picker.getByRole('checkbox').count(), 4);
    await picker.getByLabel('Media type').selectOption('photo');
    await picker.getByLabel('Search media').fill('One');
    await picker.getByLabel('Select photo One').press('Space');
    assert.equal(await picker.getByRole('checkbox').count(), 1);
    await page.keyboard.press('Escape');
    await picker.getByRole('button', { name: 'Cancel' }).click();
    await button('Keep Editing').click();
    await picker.getByText('1 selected · 1.0 KB').waitFor();
    await picker.getByLabel('Search media').fill('');
    await picker.getByLabel('Media type').selectOption('all');
    await picker.getByLabel('Select video Two').waitFor();
    await picker.getByText('0 selected · 0 B').waitFor();
    await button('Select all shown').click();
    await picker.getByText('2 selected · 2.0 KB').waitFor();
    await button('Add 2 items').click();
    await picker.waitFor({ state: 'hidden' });
    assert.deepEqual(albumChanges.at(-1), {
      p_action: 'add',
      p_data: { albums: [{ id: 'trip', revision: 'one', confirmShared: false }],
        items: [{ kind: 'video', id: rows[1].id }, { kind: 'photo', id: rows[0].id }] },
    });
    await page.getByText('Empty', { exact: true }).click();
    await page.locator('.mg-empty').getByRole('button', { name: 'Add media' }).click();
    await page.getByLabel('Select video One').click();
    await button('Add 1 item').click();
    await page.getByRole('alertdialog').getByText(/existing album recipients/).waitFor();
    assert.equal(populated, false);
    await button('Add and share').click();
    await button('Open One').waitFor();
    assert.deepEqual(albumChanges.at(-1).p_data.albums, [{ id: 'empty', revision: 'two', confirmShared: true }]);
    largeLibrary = width === 1366;
    await button('Add media').click();
    await page.getByRole('dialog', { name: 'Add media to Empty' }).waitFor();
    if (largeLibrary) {
      await page.getByLabel('Select photo Image 0', { exact: true }).click();
      await button('Next').click();
      await page.getByLabel('Select photo Image 24').waitFor();
      await page.getByText('0 selected · 0 B').waitFor();
      assert.equal(await page.getByRole('dialog').getByRole('checkbox').count(), 1);
      assert.ok(await button('Next').isDisabled());
    }
    await button('Cancel').click();
    await page.getByRole('link', { name: 'Back to My Albums' }).click();
    await button('Actions for Trip').click();
    await page.getByRole('menuitem', { name: 'Share album', exact: true }).click();
    await page.getByText(/Recipients can view and download/).waitFor();
    await button('Cancel').click();
    await page.getByText('Albums Shared with Me', { exact: true }).click();
    await page.getByText('Family', { exact: true }).waitFor();
    assert.equal(await button('Actions for Family').count(), 0);
    await page.getByText('Family', { exact: true }).click();
    await button('Open One').waitFor();
    assert.equal(await button('Add media').count(), 0);
    await page.goBack();
    await page.getByText('Family', { exact: true }).waitFor();
    await page.goBack();
    await page.getByText('Trip', { exact: true }).click();
    await button('Select').click();
    await button('Select all shown').click();
    await page.getByText('2 selected · 2.0 KB').waitFor();
    await page.evaluate(() => {
      Object.defineProperty(window, 'showSaveFilePicker', { value: undefined, configurable: true });
    });
    const pending = page.waitForEvent('download', { timeout: 25000 }).catch(async (e) => {
      console.error(await page.locator('body').innerText());
      throw e;
    });
    await button('Download ZIP').click();
    const zip = new ZipReader(new Uint8ArrayReader(await readFile(await (await pending).path())));
    const entries = await zip.getEntries();
    assert.deepEqual(entries.map((e) => e.filename).sort(), ['One.mp4', 'Two']);
    for (const entry of entries) assert.equal(await entry.getData(new TextWriter()), 'test bytes');
    await zip.close();
    if (width === 1366) {
      // Exercise direct-to-disk writes and cleanup without touching a user file.
      await page.evaluate(() => {
        window.testFile = { bytes: 0, closed: false, aborted: false };
        Object.defineProperty(window, 'showSaveFilePicker', {
          configurable: true,
          value: async () => ({
            createWritable: async () => ({
              write: async (chunk) => {
                window.testFile.bytes += chunk.byteLength;
              },
              close: async () => {
                window.testFile.closed = true;
              },
              abort: async () => {
                window.testFile.aborted = true;
              },
            }),
          }),
        });
      });
      await button('Download ZIP').click();
      await page.waitForFunction(() => window.testFile.closed && window.testFile.bytes > 20);
      failDownload = true;
      await button('Download ZIP').click();
      await page.waitForFunction(() => window.testFile.aborted);
      await button('Dismiss').click();
      failDownload = false;
      const names = await page.evaluate(async () => {
        const { archiveName } = await import('/src/lib/mediaDownload.ts');
        const used = new Set();
        return ['../a.jpg', 'Test.png', 'test.png', 'con.txt', 'Київ.jpg'].map((name) => archiveName(name, used));
      });
      assert.deepEqual(names, ['_a.jpg', 'Test.png', 'test (2).png', '_con.txt', 'Київ.jpg']);
    }
    await button('Share').click();
    await page.getByRole('dialog').getByText('Team', { exact: true }).click();
    await button('Save').click();
    await button('Select').click();
    assert.deepEqual(mutations[0].p_data.groups, ['team']);
    assert.equal(mutations[0].p_items.length, 2);
    await button('Select all shown').click();
    await page.getByText('More Actions', { exact: true }).click();
    await button('Media information').click();
    await page.getByRole('dialog').getByText('1 video · 1 photo').waitFor();
    await button('Close').click();
    await button('Make public').click();
    assert.equal(mutations.length, 1);
    await page.getByRole('alertdialog').getByRole('button', { name: 'Make public' }).click();
    await button('Select').click();
    assert.equal(mutations[1].p_action, 'public');
    await button('Select all shown').click();
    await button('Add to Album').click();
    await page.getByRole('dialog').getByText('Trip', { exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Add to Album' }).click();
    await button('Select').click();
    await check('Two').click();
    await button('Remove from Album').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();
    assert.equal(deletes.length, 0);
    await page.goto(base + '/tests/media-collections.html?photo');
    await button('Select').click();
    await button('Select all shown').click();
    assert.ok(await button('Delete permanently').isDisabled());
    assert.ok(await button('Share').isDisabled());
    assert.ok(await button('Add to Album').isDisabled());
    assert.ok(await button('Download ZIP').isEnabled());
    await check('Shared').click();
    await button('Delete permanently').click();
    const confirm = page.getByRole('alertdialog');
    const remove = confirm.getByRole('button', { name: 'Delete permanently' });
    await page.keyboard.press('Escape');
    assert.equal(deletes.length, 0);
    await remove.click();
    await confirm.getByRole('alert').waitFor();
    assert.equal(await page.locator('[aria-checked=true][role=checkbox]').count(), 1);
    await remove.click();
    await confirm.waitFor({ state: 'hidden' });
    assert.equal(deletes.length, 3);
    assert.deepEqual(
      rows.map((row) => row.file_name),
      ['Shared'],
    );
    assert.deepEqual(errors, []);
    console.log('PASS', process.env.BROWSER_CHANNEL || engine, width, height);
    await context.close();
  }
} finally {
  await browser.close();
}
