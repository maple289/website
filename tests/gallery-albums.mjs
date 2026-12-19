import { galleryFilter, testFilterCombinations } from './gallery-filter.mjs';
import assert from 'node:assert/strict';

export async function testGalleryAlbums(page, base, owner, width) {
  const button = name => page.getByRole('button', { name, exact: true });
  const menu = name => page.getByRole('menuitem', { name, exact: true });
  const dialog = page.getByRole('dialog');
  const confirm = page.getByRole('alertdialog');
  const filter = galleryFilter(page);
  const deleteRequests = [];
  const rows = ['Lake', 'Sun', 'Guest'].map((file_name, i) => ({
    id: crypto.randomUUID(), owner_id: i === 2 ? 'guest' : owner, file_name, file_size: 1024,
    visibility: i === 2 ? 'public' : 'private', processing_status: 'ready', created_at: '2026-01-01',
  }));
  const albums = ['Home', 'Travel', 'Team'].map((name, i) => ({
    id: crypto.randomUUID(), name, owner_id: owner, revision: crypto.randomUUID(),
    shared: i === 2, videos: 1, photos: 1, cover: null,
  }));
  const links = { video: [[0, 1], [], []], photo: [[0, 1], [], []] };
  const changes = [];
  let fail = false;
  let large = false;
  const pages = [];
  let alternate = false;
  const pattern = 'https://upload-test.supabase.co/**';
  const handler = async route => {
    const url = new URL(route.request().url());
    const op = url.pathname.split('/').pop();
    const params = url.searchParams;
    const respond = json => route.fulfill({ json });
    if (op === 'delete-photo' || op === 'delete-video') {
      deleteRequests.push(op);
      return route.abort();
    }

    if (op === 'media_intent_status') return respond([{ id: rows[0].id, name: 'Recent fixture', status: 'ready' }]);
    if (op === 'gallery_page') {
      const q = route.request().postDataJSON();
      if (large) {
        const found = Array.from({length:1050},(_,i)=>({...rows[0],id:'fixture-'+i,file_name:'Item '+i}))
          .filter(r=>r.file_name.includes(q.p_search));
        if (q.p_counts) return respond({private:{all:found.length,none:found.length,in:0}});
        const start = q.p_after ? found.findIndex(r=>r.id===q.p_after.id)+1 : 0;
        pages.push(start);
        return respond(q.p_album==='in'?[]:found.slice(start,start+31));
      }
      const result = rows.filter(row => row.file_name.toLowerCase().includes(q.p_search.toLowerCase()));
      const counts = {};
      const group = row => row.owner_id === owner ? (links[q.p_kind][rows.indexOf(row)].length ? 'in' : 'none') : null;
      for (const row of result) {
        const bucket = counts[row.visibility] ??= { all: 0, in: 0, none: 0 };
        bucket.all++;
        if (group(row)) bucket[group(row)]++;
      }
      if (q.p_counts) return respond(counts);
      return respond(result.filter(row => (q.p_visibility === 'all' || row.visibility === q.p_visibility) &&
        (q.p_album === 'all' || group(row) === q.p_album)));
    }
    if (op === 'album_summary') return respond(albums);
    if (op === 'album_items') {
      if (alternate) return respond([]);
      assert.equal(params.get('media_albums.owner_id'), 'eq.' + owner);
      const kind = params.has('video_id') ? 'video' : 'photo';
      const col = kind + '_id';
      if (large) {
        assert.ok(params.get(col).split(',').length<=30);
        return respond([]);
      }
      const matches = links[kind].flatMap((list, i) => list.map(index => ({
        [col]: rows[i].id, media_albums: albums[index],
      })));
      matches.push({ [col]: rows[1].id, media_albums: { ...albums[0], owner_id: 'guest', name: 'Foreign' } });
      return respond(matches.filter(item => params.get(col) === 'not.is.null' || params.get(col).includes(item[col])));
    }
    if (op === 'manage_album') {
      const { p_action: action, p_data: data } = route.request().postDataJSON();
      if (fail) {
        fail = false;
        return route.fulfill({ status: 403, json: { message: 'Album unavailable or access denied' } });
      }
      changes.push({ action, data });
      if (action === 'create') albums.push({ ...albums[0], name: data.name, id: crypto.randomUUID() });
      for (const { kind, id } of data.items) {
        const target = links[kind][rows.findIndex(item => item.id === id)];
        if (action === 'remove') target.splice(target.indexOf(albums.findIndex(a => a.id === data.id)), 1);
        else for (const dest of data.albums ?? [albums.at(-1)]) {
          const index = albums.findIndex(a => a.id === dest.id);
          assert.ok(index >= 0);
          if (albums[index].shared) assert.equal(dest.confirmShared, true);
          if (!target.includes(index)) target.push(index);
        }
      }
      return respond(albums[0].id);
    }
    return respond([]);
  };
  await page.route(pattern, handler);
  const open = async name => {
    await button('Actions for ' + name).click();
    const labels = await page.getByRole('menuitem').allTextContents();
    assert.deepEqual(labels.slice(2, 5), ['Rename', 'Add to Album', 'Share']);
    await menu('Add to Album').click();
    await dialog.getByText('Home', { exact: true }).waitFor();
  };
  const save = () => dialog.getByRole('button', { name: 'Add to Album', exact: true }).click();
  const gallery = kind => page.goto(base + '/tests/media-collections.html?' + kind);
  for (const kind of ['video', 'photo']) {
    rows[0].visibility = 'public';
    await gallery(kind);
    const recent = page.locator('.mg-toolbar').getByRole('button', { name: 'Recent uploads (1)' });
    await recent.click();
    await page.getByText(/Recent fixture · Ready/).waitFor();
    assert.ok(await recent.evaluate(el => el.getBoundingClientRect().right <= window.innerWidth));
    await recent.click();
    assert.ok(await page.getByText(/Recent fixture · Ready/).isHidden());
    await button('2 albums for Lake').waitFor();
    if (width === 1366) {
      // A preference saved by the former Albums dropdown must survive the upgrade.
      await page.evaluate(key => localStorage.setItem(key, 'in'), 'myhostage-gallery-albums:' + owner + ':' + kind);
      await page.reload();
      await button('Show In albums').waitFor();
      await button('2 albums for Lake').waitFor();
      await page.locator('.mg-card').first().waitFor();
    assert.equal(await page.locator('.mg-card').count(), 1);
      await filter.change('All Media');
    }
    if (width === 1366 || width === 390) await testFilterCombinations(page, width);
    rows[0].visibility = 'private';
    await page.reload();
    await button('2 albums for Lake').waitFor();
    assert.equal(await filter.trigger.textContent(), 'All media');
    await page.locator('.mg-grid, .mg-empty').first().waitFor();
    assert.deepEqual(await filter.counts(),
      ['All Media (3)', 'Not in Albums (1)', 'In Albums (1)']);
    assert.ok(await filter.trigger.evaluate(el => el.getBoundingClientRect().right <= window.innerWidth));
    await button('Actions for Lake').click();
    await menu('Delete permanently').click();
    await confirm.getByText('Delete ' + kind, { exact: true }).waitFor();
    await confirm.getByText(/This cannot be undone/).waitFor();
    await confirm.getByRole('button', { name: 'Cancel', exact: true }).click();
    await confirm.waitFor({ state: 'hidden' });
    await button('Actions for Lake').waitFor();
    assert.deepEqual(deleteRequests, []);
    await button('Actions for Guest').click();
    await menu('Download').waitFor();
    assert.equal(await page.getByRole('menuitem', { name: /^Delete/ }).count(), 0);
    assert.equal(await menu('Add to Album').count(), 0);
    await page.keyboard.press('Escape');
    await button('Select').click();
    await button('Select all shown').click();
    await filter.change('In Albums');
    await button('Select').waitFor();
    await page.locator('.mg-card').first().waitFor();
    assert.equal(await page.locator('.mg-card').count(), 1);
    await page.getByLabel('Search', { exact: true }).fill('Sun');
    await page.locator('.mg-grid, .mg-empty').first().waitFor();
    assert.deepEqual(await filter.counts(),
      ['All Media (1)', 'Not in Albums (1)', 'In Albums (0)']);
    await page.locator('.mg-empty').getByRole('button', { name: 'Reset filters', exact: true }).click();
    assert.equal(await page.getByLabel('Search', { exact: true }).inputValue(), 'Sun');
    await page.locator('.mg-card').first().waitFor();
    assert.equal(await page.locator('.mg-card').count(), 1);
    await page.getByLabel('Search', { exact: true }).fill('');
    await button('2 albums for Lake').click();
    assert.equal(await dialog.getByRole('link', { name: 'Home' }).getAttribute('href'), '#/albums?id=' + albums[0].id);
    assert.equal(await dialog.getByText('Foreign').count(), 0);
    await button('Add to Album').click();
    await dialog.getByText('Already added').first().waitFor();
    assert.equal(await dialog.getByRole('checkbox', { disabled: true }).count(), 2);
    await button('Cancel').click();
    await filter.change('Not in Albums');
    await page.reload();
    await button('Actions for Sun').waitFor();
    assert.equal(await filter.trigger.textContent(), 'Not in albums');
    await open('Sun');
    await dialog.getByText('Home', { exact: true }).click();
    await dialog.getByText('Team', { exact: true }).click();
    const before = changes.length;
    await save();
    await confirm.waitFor();
    assert.equal(changes.length, before);
    await button('Add and share').click();
    await button('Actions for Sun').waitFor({ state: 'hidden' });
    assert.deepEqual(links[kind][1], [0, 2]);
    const empty = page.locator('.mg-empty');
    const search = page.getByLabel('Search', { exact: true });
    const showAll = empty.getByRole('button', { name: 'Show all ' + kind + 's', exact: true });
    assert.match(await empty.innerText(), new RegExp('No ' + kind + 's outside albums'));
    assert.ok(await showAll.evaluate(el => el.getBoundingClientRect().height >= 44 && el.getBoundingClientRect().right <= innerWidth));
    if (width < 1100) await showAll.tap();
    else await showAll.press('Enter');
    await button('Actions for Sun').waitFor();
    assert.equal(await filter.trigger.textContent(), 'All media');
    await page.locator('.mg-card').first().waitFor();
    assert.equal(await page.locator('.mg-card').count(), 3);
    assert.equal(await empty.count(), 0);
    await page.getByLabel('Sort media').selectOption('name');
    await button('Compact gallery').click();
    await filter.change('Not in Albums', 'Private');
    await search.fill('missing');
    assert.match(await empty.innerText(), new RegExp('No matching ' + kind + 's'));
    await empty.getByRole('button', { name: 'Clear search', exact: true }).click();
    assert.equal(await search.inputValue(), '');
    assert.equal(await filter.trigger.textContent(), 'Private media · Not in albums');
    assert.match(await empty.innerText(), new RegExp('No private ' + kind + 's outside albums'));
    await showAll.click();
    assert.equal(await filter.trigger.textContent(), 'All media');
    await page.locator('.mg-card').first().waitFor();
    assert.equal(await page.locator('.mg-card').count(), 3);
    assert.equal(await page.getByLabel('Sort media').inputValue(), 'name');
    assert.equal(await button('Compact gallery').getAttribute('aria-pressed'), 'true');
    await button('Comfortable gallery').click();
    await page.getByLabel('Sort media').selectOption('newest');
    assert.deepEqual(await page.evaluate(key => ['albums', 'visibility'].map(group =>
      localStorage.getItem('myhostage-gallery-' + group + ':' + key)), owner + ':' + kind), ['all', 'all']);
    assert.equal(changes.length, before + 1);
    console.log('PASS ' + kind + ' empty gallery after last album addition, filter reset and independent search clearing at ' + width);
    await filter.change('In Albums');
    for (const [n, name] of [[2, 'Team'], [1, 'Home']]) {
      await button(n + (n === 1 ? ' album' : ' albums') + ' for Sun').click();
      await button('Remove from ' + name).click();
      if (n === 2) {
        await confirm.getByRole('button', { name: 'Cancel' }).click();
        assert.equal(links[kind][1].length, 2);
        await button('Remove from ' + name).click();
      }
      await confirm.getByRole('button', { name: 'Remove from Album' }).click();
    }
    await button('Actions for Sun').waitFor({ state: 'hidden' });
    await filter.change('Not in Albums');
    await button('Actions for Sun').waitFor();
    if (kind === 'photo') await filter.change('All Media');
    else await filter.change('Not in Albums', 'Private');
  }
  if (width === 1366) {
    alternate = true;
    await gallery('video#alternate-account');
    await button('Actions for Guest').waitFor();
    assert.equal(await filter.trigger.textContent(), 'All media');
    assert.equal(await page.locator('.album-badge').count(), 0);
    alternate = false;
  }
  await gallery('video');
  await button('Actions for Sun').waitFor();
  assert.equal(await filter.trigger.textContent(), 'Private media · Not in albums');
  await filter.change('All Media', 'Private');
  await button('Select').click();
  await button('Select all shown').click();
  await button('Add to Album').click();
  await dialog.getByText('1 of 2 already added').first().waitFor();
  await dialog.getByText('Home', { exact: true }).click();
  fail = true;
  await save();
  await dialog.getByRole('alert').waitFor();
  assert.ok(await dialog.getByRole('checkbox', { name: /Home/ }).isChecked());
  await save();
  await button('1 album for Sun').waitFor();
  await open('Sun');
  await dialog.getByText('Create New Album').click();
  await dialog.getByLabel('Album name').fill('Winter');
  await save();
  await button('2 albums for Sun').waitFor();
  assert.equal(changes.at(-1).action, 'create');
  assert.deepEqual(changes.at(-1).data.items, [{ kind: 'video', id: rows[1].id }]);
  if (width === 1366) {
    await filter.change('In Albums');
    await button('Select').click();
    await button('Select all shown').click();
    await page.getByText('2 selected · 2.0 KB').waitFor();
    // Another tab removes the last memberships while the gallery has a selection.
    const otherTab = await page.context().newPage();
    await otherTab.route(base + '/sync.html', route => route.fulfill({ contentType: 'text/html', body: '<body></body>' }));
    await otherTab.goto(base + '/sync.html');
    links.video[1] = [];
    await otherTab.evaluate(async () => {
      const { notifyLibraryChange } = await import('/src/lib/albumSync.ts');
      notifyLibraryChange();
    });
    await page.getByText('1 selected · 1.0 KB').waitFor();
    await otherTab.close();
    await button('Cancel').click();
    await filter.change('All Media', 'All media');
    await button('2 albums for Lake').click();
    await dialog.getByRole('link', { name: 'Home' }).click();
    await page.waitForURL(url => url.hash === '#/albums?id=' + albums[0].id);
    large = true;
    await gallery('photo');
    await button('Actions for Item 29').waitFor();
    await page.getByText(/1050 photos/).waitFor();
    assert.equal(await page.locator('.mg-card').count(),30);
    await button('Select').click();
    await button('Select all shown').click();
    assert.equal(await page.getByRole('checkbox',{checked:true}).count(),30);
    await button('Load more').scrollIntoViewIfNeeded();
    await page.locator('.mg-card').nth(59).waitFor({state:'attached'});
    assert.equal(await page.getByRole('checkbox',{checked:true}).count(),30);
    assert.deepEqual(pages.slice(0,2),[0,30]);
    await page.getByLabel('Search',{exact:true}).fill('Item 1049');
    await button('Actions for Item 1049').waitFor();
    assert.equal(await page.locator('.mg-card').count(),1);
    assert.equal(await page.getByRole('checkbox',{checked:true}).count(),0);
    console.log('PASS first 30, scroll cursor, no implicit selection, server search beyond page one');
  }
  await filter.change('All Media', 'All media');
  await page.unroute(pattern, handler);
}
