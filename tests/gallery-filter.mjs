import assert from 'node:assert/strict';

export function galleryFilter(page) {
  const trigger = page.locator('.mg-toolbar').getByRole('button', { name: /^Show / });
  const panel = page.getByRole('group', { name: 'Gallery filters' });
  const visibility = panel.getByRole('group', { name: 'Visibility' });
  const albums = panel.getByRole('group', { name: 'Album membership' });
  const apply = panel.getByRole('button', { name: 'Apply' });
  const reset = panel.getByRole('button', { name: 'Reset filters' });
  const chooseVisibility = name => visibility.getByRole('radio', { name, exact: true }).check();
  const chooseMembership = name => albums.getByRole('radio', { name: new RegExp('^' + name + ' ') }).check();
  async function change(membership, privacy) {
    await trigger.click();
    if (privacy) await chooseVisibility(privacy);
    if (membership) await chooseMembership(membership);
    await apply.click();
    await page.locator(".mg-grid, .mg-empty").first().waitFor();
  }
  async function counts() {
    await trigger.click();
    const values = await albums.locator('label').allTextContents();
    await page.keyboard.press('Escape');
    return values;
  }
  return { trigger, panel, apply, reset, visibility, albums, chooseVisibility, chooseMembership, change, counts };
}

export async function testFilterCombinations(page, width) {
  const { trigger, panel, apply, reset, visibility, albums, chooseVisibility, chooseMembership, change } = galleryFilter(page);
  const button = name => page.getByRole('button', { name, exact: true });
  const shown = async () => {
    await page.locator('.mg-grid, .mg-empty').first().waitFor();
    return page.locator('.mg-grid .mg-title').allTextContents();
  };
  const search = page.getByLabel('Search', { exact: true });
  const sort = page.getByLabel('Sort media');
  const options = ['All Media', 'Not in Albums', 'In Albums'];
  const expected = {
    'All media': [['Lake', 'Sun', 'Guest'], ['Sun'], ['Lake']],
    Public: [['Lake', 'Guest'], [], ['Lake']],
    Private: [['Sun'], ['Sun'], []],
  };
  for (const [privacy, sets] of Object.entries(expected)) {
    for (const [index, option] of options.entries()) {
      const original = await shown();
      await trigger.click();
      await chooseVisibility(privacy);
      assert.deepEqual(await albums.locator('label').allTextContents(), options.map((label, i) => label + ' (' + sets[i].length + ')'));
      await chooseMembership(option);
      assert.deepEqual(await shown(), original);
      assert.equal(await panel.getByRole('radio', { checked: true }).count(), 2);
      assert.ok(await panel.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.top >= 0 && rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight &&
          el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth;
      }));
      await apply.click();
      const media = privacy === 'All media' ? '' : privacy + ' media';
      const summary = [media, ['', 'Not in albums', 'In albums'][index]].filter(Boolean).join(' · ') || 'All media';
      assert.equal(await trigger.textContent(), summary);
      assert.deepEqual(await shown(), sets[index]);
    }
  }
  await page.reload();
  await button('Show Private media · In albums').waitFor();
  await trigger.click();
  await reset.click();
  await page.keyboard.press('Escape');
  assert.equal(await trigger.textContent(), 'Private media · In albums');
  await search.fill('Lake');
  await sort.selectOption('name');
  await button('Compact gallery').click();
  await trigger.click();
  await reset.click();
  await apply.click();
  assert.equal(await search.inputValue(), 'Lake');
  assert.equal(await sort.inputValue(), 'name');
  assert.equal(await button('Compact gallery').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(await shown(), ['Lake']);
  await search.fill('');
  await button('Comfortable gallery').click();
  await sort.selectOption('newest');
  await button('Select').click();
  await button('Select all shown').click();
  await trigger.press('Enter');
  assert.ok(await visibility.getByRole('radio', { name: 'All media' }).evaluate(el => el === document.activeElement));
  await page.keyboard.press('ArrowDown');
  assert.ok(await visibility.getByRole('radio', { name: 'Public' }).isChecked());
  await page.keyboard.press('Escape');
  assert.equal(await trigger.textContent(), 'All media');
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
  await trigger.click();
  await chooseMembership('In Albums');
  await page.getByRole('heading', { level: 1 }).click();
  await panel.waitFor({ state: 'hidden' });
  assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 3);
  await change('All Media', 'All media');
  assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 3);
  await change('Not in Albums', 'Private');
  await button('Select').waitFor();
  assert.equal(await page.getByRole('checkbox').count(), 0);
  await button('Select').click();
  await button('Select all shown').click();
  assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 1);
  await button('Cancel').click();
  if (width < 1100) {
    await trigger.tap();
    await reset.tap();
    await apply.tap();
  } else await change('All Media', 'All media');
  await button('Show All media').waitFor();
}
