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
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1100 });
    page.setDefaultTimeout(25000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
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
    const deletes = [];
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
              owner_id: shared ? 'guest' : owner,
              id: 'trip',
              revision: 'one',
              description: '',
              videos: 1,
              photos: 1,
            },
          ],
        });
      }
      if (op === 'album_media_page') return route.fulfill({ json: [{ video: rows[0] }, { photo: rows[1] }] });
      if (op === 'manage_album') {
        albumChanges.push(route.request().postDataJSON());
        return route.fulfill({ json: 'trip' });
      }
      if (op === 'delete-photo') {
        const id = route.request().postDataJSON().id;
        deletes.push(id);
        if (id === rows.find((r) => r.file_name === 'Two')?.id && failOnce) {
          failOnce = false;
          return route.fulfill({ status: 503, json: { error: 'Fixture failure' } });
        }
        rows.splice(
          rows.findIndex((r) => r.id === id),
          1,
        );
        return route.fulfill({ json: { deleted: true } });
      }
      if (op === 'photos' && route.request().url().includes('select=id'))
        return route.fulfill({ json: [{ id: rows[0].id }] });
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
      await page.getByLabel('Filter media by privacy').selectOption('private');
      await button('Select').click();
      await button('Select all shown').click();
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 2);
      await page.getByLabel('Search', { exact: true }).fill('One');
      await button('Select').click();
      await button('Select all shown').click();
      assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 1);
      await button('Cancel').click();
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
    await button('Actions for Trip').click();
    await page.getByRole('menuitem', { name: 'Share album', exact: true }).click();
    await page.getByText(/Recipients can view and download/).waitFor();
    await button('Cancel').click();
    await page.getByText('Albums Shared with Me', { exact: true }).click();
    await page.getByText('Family', { exact: true }).waitFor();
    assert.equal(await button('Actions for Family').count(), 0);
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
    await page.close();
  }
} finally {
  await browser.close();
}
