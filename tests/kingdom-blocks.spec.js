const { test, expect } = require('playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const key = 'lm_migration_cache_store_v1';
const output = path.resolve(__dirname, '../output/kingdom-blocks');

function fixture(date = '2020-01-01T00:00:00.000Z') {
  const items = {};
  for (const [i, power] of [1000, 1100, 1200].entries()) items[power] = {
    requestedAt: date, requestPlan: { power, num: 90, status: 0, order: 1, url: '/api/migration', method: 'POST' },
    kingdomList: [{ kingdomId: 123, rank: [18,16,10][i], num: 90, status: 1 },
      { kingdomId: 456, rank: [30,26,20][i], num: 90, status: 1 }, { kingdomId: 999, rank: 100, num: 90, status: 1 }],
  };
  return { items };
}
async function setup(page, { file = false, unsupported = false } = {}) {
  const store = fixture();
  await fs.mkdir(output, { recursive: true });
  await page.addInitScript(({ store, key, unsupported }) => {
    if (window.top !== window) return;
    if (!sessionStorage.getItem("block-test-seeded")) {
      localStorage.setItem(key, JSON.stringify(store));
      sessionStorage.setItem("block-test-seeded", "1");
    }
    if (!localStorage.getItem('lm_language_v1')) localStorage.setItem('lm_language_v1', 'en');
    if (!localStorage.getItem('lm_theme_v1')) localStorage.setItem('lm_theme_v1', 'ocean');
    if (unsupported) Object.defineProperty(window, 'indexedDB', { value: undefined });
  }, { store, key, unsupported });
  await page.route('**/api/migration', () => { throw Error('History operations must not fetch migration data'); });
  const query = '?power=1.0B-1.2B&kingdom=123,!456,!999&tab=heatmap-h&sort=average-desc&keep=yes#selection';
  await page.goto(file ? pathToFileURL(path.resolve(__dirname, '../index.html')).href + query.replace('?', '?view=ranking&') : '/ranking' + query);
  await expect(page.locator('.rank-heatmap-wrap')).toHaveCount(1);
  return store;
}
async function blocks(page) {
  if (!await page.locator('#settingsTabs').isVisible()) await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabBlocks').click();
}
async function save(page, name = 'Block A') {
  await blocks(page);
  if (!await page.locator('#kingdomBlockName').isVisible()) await page.locator('#saveKingdomBlockSummary').click();
  await page.locator('#kingdomBlockName').fill(name);
  await page.locator('#saveKingdomBlockButton').click();
  await expect(page.locator('#kingdomBlockStatus')).toBeVisible();
  await expect(page.locator('#saveKingdomBlockButton')).toBeEnabled();
  await expect.poll(() => page.locator('#kingdomBlockSelect option').count()).toBeGreaterThan(1);
  const id = await page.locator('#kingdomBlockSelect option').nth(1).getAttribute('value');
  return id;
}
async function choose(page, id) {
  await blocks(page);
  await page.locator('#kingdomBlockSelect').selectOption(id);
  await expect.poll(() => new URL(page.url()).searchParams.get('block') || '').toBe(id);
  await expect(page.locator('#kingdomBlockSelect')).toBeEnabled();
  await expect(page.locator('#settingsTabs')).toBeHidden();
}
async function assertLive(page, store) {
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).items, key)).toEqual(store.items);
}

test('LAN HTTP can save and reopen blocks without crypto.randomUUID', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window.crypto, 'randomUUID', { value: undefined }));
  await setup(page);
  await page.selectOption('#languageSelect', 'ja');
  const id = await save(page, 'LAN');
  await expect(page.locator('#kingdomBlockMeta')).toBeHidden();
  await expect(page.locator('#kingdomBlockSaveHelp')).toHaveText('ブラウザ内に保存します。');
  await expect(page.locator('#kingdomBlockStatus')).toHaveText('「LAN」を保存しました。');
  expect(id).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
  await page.reload();
  await choose(page, id);
  await expect(page.locator('#kingdomBlockSource')).toContainText('LAN');
});

test('saves a separate immutable kingdom-block snapshot without changing the live source', async ({ page }) => {
  const store = await setup(page);
  const id = await save(page, '<Block A>');
  expect(new URL(page.url()).searchParams.has('block')).toBe(false);
  await expect(page.locator('#kingdomBlockSelect')).toHaveValue('');
  await expect(page.locator('#kingdomBlockSource')).toBeHidden();
  const record = await page.evaluate(id => new KingdomBlockStore().get(id), id);
  expect(record.name).toBe('<Block A>');
  expect(record.kingdomSpec).toBe('123,!456,!999');
  expect(record.powers).toEqual([1000,1100,1200]);
  expect(record.createdAt).toMatch(/^\d{4}-\d\d-\d\dT/);
  for (const [power, cache] of Object.entries(record.cache.items)) {
    expect(cache.requestedAt).toBe(store.items[power].requestedAt);
    expect(cache.requestPlan).toEqual(store.items[power].requestPlan);
    expect(cache.kingdomList).toEqual(store.items[power].kingdomList.map(row => [row.kingdomId,row.rank,row.num,row.status]));
  }
  await save(page, '<Block A>');
  expect(await page.evaluate(() => new KingdomBlockStore().list().then(records => records.length))).toBe(2);
  await assertLive(page, store);
});

test('saves the entire fetched cache without an entered kingdom selection', async ({ page }) => {
  const store = await setup(page);
  await page.goto('/ranking?power=1.0B-1.2B');
  const id = await save(page, 'All cached kingdoms');
  const record = await page.evaluate(id => new KingdomBlockStore().get(id), id);
  expect(record.kingdomSpec).toBe('123,456,999');
  expect(record.kingdomCount).toBe(3);
  for (const [power, cache] of Object.entries(record.cache.items)) {
    expect(cache.kingdomList).toEqual(store.items[power].kingdomList.map(row => [row.kingdomId,row.rank,row.num,row.status]));
  }
  await assertLive(page, store);
});

test('Tab fills an empty block name from the oldest cache hour and Enter saves it', async ({ page }) => {
  await setup(page);
  await page.evaluate(key => {
    const store = JSON.parse(localStorage.getItem(key));
    store.items[1000].requestedAt = '2019-04-02T03:47:00.000Z';
    store.items[1100].requestedAt = '2019-04-02T04:53:00.000Z';
    localStorage.setItem(key, JSON.stringify(store));
  }, key);
  const expected = await page.evaluate(() => {
    const date = new Date('2019-04-02T03:47:00.000Z');
    date.setMinutes(0, 0, 0);
    const pad = value => String(value).padStart(2, '0');
    return `Kingdom block ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:00`;
  });
  await blocks(page);
  await page.locator('#saveKingdomBlockSummary').click();
  await expect(page.locator('#kingdomBlockName')).toHaveAttribute('placeholder', expected);
  await page.locator('#kingdomBlockName').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#kingdomBlockName')).toHaveValue(expected);
  await expect(page.locator('#saveKingdomBlockButton')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#kingdomBlockStatus')).toContainText(expected);
  const first = await page.locator('#kingdomBlockSelect option').nth(1).getAttribute('value');
  expect((await page.evaluate(id => new KingdomBlockStore().get(id), first)).name).toBe(expected);

  await page.locator('#kingdomBlockName').fill('My custom block');
  await page.keyboard.press('Tab');
  await expect(page.locator('#kingdomBlockName')).toHaveValue('My custom block');
});

test('switches immediately to old data, preserves timestamps, blocks refreshing, and returns to live data', async ({ page }) => {
  const store = await setup(page);
  const id = await save(page);
  const original = await page.evaluate(id => new KingdomBlockStore().get(id), id);
  const newer = JSON.parse(JSON.stringify(store));
  for (const cache of Object.values(newer.items)) {
    cache.requestedAt = new Date().toISOString();
    for (const row of cache.kingdomList) row.rank = Math.floor(row.rank * 1.5);
  }
  await page.evaluate(({ key, newer }) => {
    localStorage.setItem(key, JSON.stringify(newer));
    const status = document.getElementById('status');
    status.hidden = false;
    status.querySelector('.message-body').textContent = 'Fetched latest live data';
  }, { key, newer });
  await choose(page, id);
  await expect(page.locator('#kingdomBlockSource')).toContainText('Historical kingdom block');
  await expect(page.locator('canvas table th[scope="row"]')).toHaveText('K0123');
  expect(await page.locator('canvas table td').allTextContents()).toEqual(['2','6']);
  await blocks(page);
  await page.locator('#settingsTabData').click();
  await expect(page.locator('#fetchButton')).toBeHidden();
  await expect(page.locator('#refreshRankChartCacheButton')).toBeHidden();
  await expect(page.locator('#kingdomBlockReadOnly')).toBeVisible();
  await expect(page.locator('#status')).toBeHidden();
  await page.locator('#fetchButton').dispatchEvent('click');
  await page.locator('#refreshRankChartCacheButton').dispatchEvent('click');
  await page.locator('#closeDataSettingsButton').click();
  await page.locator('#showKingdomInfoButton').click();
  await expect(page.locator('#resultTable')).toBeVisible();
  await expect(page.locator('#cacheInfo')).toContainText('2020');
  await expect(page.locator('#kingdomRangeListInput')).toHaveValue('123,456,999');
  await page.evaluate(() => {
    const capture = window.html2canvas;
    window.__blockExportLabels = [];
    window.html2canvas = (element, options) => {
      window.__blockExportLabels.push(element.querySelector('[data-kingdom-block-source]')?.textContent);
      return capture(element, options);
    };
  });
  const tableImage = page.waitForEvent('download');
  await page.locator('#exportTableImageButton').click();
  await (await tableImage).saveAs(path.join(output, 'historical-table.png'));
  expect(await page.evaluate(() => window.__blockExportLabels.at(-1))).toContain('Block A');
  await page.locator('#showRankDistributionButton').click();
  for (const type of ['heatmap-h', 'heatmap-v', 'bar', 'line']) {
    await page.locator(`[data-chart-type="${type}"]`).click();
    const download = page.waitForEvent('download');
    await page.locator('#exportRankChartsImageButton').click();
    const chartImage = await download;
    await chartImage.saveAs(path.join(output, `historical-${type}.png`));
    const bytes = await fs.readFile(await chartImage.path());
    expect(bytes.readUInt32BE(16)).toBe(2880);
    expect(await page.evaluate(() => window.__blockExportLabels.at(-1))).toContain('Block A');
  }
  await page.locator('#rankChartTabHeatmapH').click();
  expect(await page.evaluate(id => new KingdomBlockStore().get(id), id)).toEqual(original);
  await page.locator('#returnLiveCacheButton').click();
  await expect(page.locator('#kingdomBlockSource')).toBeHidden();
  expect(await page.locator('canvas table td').allTextContents()).toEqual(['3','9']);
  await assertLive(page, newer);
});

test('restores block selection across views, reloads and Back/Forward without replacing the live cache', async ({ page }) => {
  const store = await setup(page);
  const first = await save(page, 'First');
  const second = await save(page, 'Second');
  expect(second).not.toBe(first);
  await choose(page, first);
  await page.locator('#showKingdomInfoButton').click();
  expect(new URL(page.url()).searchParams.get('block')).toBe(first);
  await page.reload();
  await expect(page.locator('#kingdomBlockSource')).toContainText('First');
  await expect(page.locator('#resultTable')).toBeVisible();
  await page.locator('#showRankDistributionButton').click();
  await choose(page, second);
  await page.goBack();
  await expect(page.locator('#kingdomBlockSource')).toContainText('First');
  await page.goForward();
  await expect(page.locator('#kingdomBlockSource')).toContainText('Second');
  expect(new URL(page.url()).searchParams.get('keep')).toBe('yes');
  expect(new URL(page.url()).hash).toBe('#selection');
  await assertLive(page, store);
});

test('deletes only the selected saved block and handles a removed or unknown block URL explicitly', async ({ page }) => {
  const store = await setup(page);
  const first = await save(page, 'First');
  const second = await save(page, 'Second');
  await choose(page, first);
  await blocks(page);
  await page.locator('#deleteKingdomBlockButton').click();
  await expect(page.locator('#kingdomBlockSource')).toBeHidden();
  expect(await page.evaluate(() => new KingdomBlockStore().list().then(rows => rows.map(row => row.id)))).toEqual([second]);
  expect(await page.evaluate(id => new KingdomBlockStore().get(id), first)).toBeNull();
  await page.goto('/ranking?block=' + first + '&power=1.0B-1.2B&kingdom=123');
  await expect(page.locator('#kingdomBlockSource')).toContainText('not found');
  expect(new URL(page.url()).searchParams.has('block')).toBe(false);
  await assertLive(page, store);
});

test('a failed snapshot transaction rolls back metadata and preserves all saved and live data', async ({ page }) => {
  const store = await setup(page);
  const id = await save(page);
  const original = await page.evaluate(id => new KingdomBlockStore().get(id), id);
  await page.evaluate(() => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function(...args) {
      if (this.name === 'snapshots') throw new DOMException('full', 'QuotaExceededError');
      return add.apply(this, args);
    };
  });
  await page.locator('#kingdomBlockName').fill('Must not survive');
  await page.locator('#saveKingdomBlockButton').click();
  await expect(page.locator('#kingdomBlockStatus')).toContainText('Storage is full');
  expect(await page.evaluate(() => new KingdomBlockStore().list().then(rows => rows.length))).toBe(1);
  expect(await page.evaluate(id => new KingdomBlockStore().get(id), id)).toEqual(original);
  await assertLive(page, store);
});

test('storage unavailability is reported without breaking current cached charts', async ({ page }) => {
  const store = await setup(page, { unsupported: true });
  await blocks(page);
  await expect(page.locator('#kingdomBlockStatus')).toContainText('Could not save or load');
  await expect(page.locator('.rank-heatmap-wrap')).toHaveCount(1);
  await page.locator('#closeDataSettingsButton').click();
  await page.locator('#rankChartTabLine').click();
  await expect(page.locator('.rank-chart-canvas-wrap')).toHaveCount(1);
  await assertLive(page, store);
});

test('direct file use can save and reload a historical block without a server', async ({ page }) => {
  const store = await setup(page, { file: true });
  const id = await save(page, 'Direct file block');
  await choose(page, id);
  await page.reload();
  await expect(page.locator('#kingdomBlockSource')).toContainText('Direct file block');
  expect(new URL(page.url()).protocol).toBe('file:');
  await expect(page.locator('.rank-heatmap-wrap')).toHaveCount(1);
  await page.locator('#showKingdomInfoButton').click();
  await expect(page.locator('#resultTable')).toBeVisible();
  expect(new URL(page.url()).searchParams.get('block')).toBe(id);
  await assertLive(page, store);
});

test('settings stay compact on mobile and landscape, with source selection and keyboard tabs', async ({ page }) => {
  await setup(page);
  await page.locator('#languageSelect').selectOption('ja');
  const id = await save(page, '日本語の王国ブロック');
  for (const [width, height] of [[320,720],[844,390],[1280,900]]) {
    await page.setViewportSize({ width, height });
    await blocks(page);
    await expect(page.locator('#settingsPanelBlocks')).toBeVisible();
    const panel = await page.locator('.rank-chart-cache-options-body').boundingBox();
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(width);
    expect(panel.y + panel.height).toBeLessThanOrEqual(height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: path.join(output, `settings-${width}x${height}.png`) });
    await page.locator('#settingsTabBlocks').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#settingsPanelData')).toBeVisible();
    if (width < 1024) {
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#settingsPanelAppearance')).toBeVisible();
      await expect(page.locator('#themeSelect')).toBeVisible();
    }
    await page.locator('#closeDataSettingsButton').click();
  }
  await page.locator('#languageSelect').selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await blocks(page);
  await page.locator('#settingsTabBlocks').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#settingsPanelData')).toBeVisible();
  await page.locator('#closeDataSettingsButton').click();
  await page.locator('#languageSelect').selectOption('ja');
  await choose(page, id);
  await page.setViewportSize({ width:320, height:720 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path:path.join(output,'historical-320.png') });
});


test('saved blocks remain usable after live caches are removed, including after reload', async ({ page }) => {
  await setup(page);
  const id = await save(page);
  await page.evaluate(key => localStorage.removeItem(key), key);
  await choose(page, id);
  await page.reload();
  await expect(page.locator('#kingdomBlockSource')).toContainText('Block A');
  expect(await page.locator('canvas table td').allTextContents()).toEqual(['2','6']);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  await choose(page, '');
  await expect(page.locator('#kingdomBlockSource')).toBeHidden();
  await expect(page.locator('#rankChartCanvasList canvas')).toHaveCount(0);
  await expect(page.locator('#exportRankChartsImageButton')).toBeDisabled();
});


for (const kind of ['chart', 'table']) {
  test(`browser Back during a ${kind} image export waits to switch the historical source until capture ends`, async ({ page }) => {
    await setup(page);
    if (kind === 'table') await page.locator('#showKingdomInfoButton').click();
    const id = await save(page);
    await choose(page, id);
    await page.evaluate(() => {
      const capture = window.html2canvas;
      window.html2canvas = async (...args) => {
        await new Promise(resolve => { window.__finishBlockCapture = resolve; });
        return capture(...args);
      };
    });
    const download = page.waitForEvent('download');
    await page.locator(kind === 'chart' ? '#exportRankChartsImageButton' : '#exportTableImageButton').click();
    await expect(page.locator('#kingdomBlockSelect')).toBeDisabled();
    await expect.poll(() => page.evaluate(() => typeof window.__finishBlockCapture)).toBe('function');
    await page.goBack();
    await expect(page.locator('#kingdomBlockSource')).toContainText('Block A');
    await page.evaluate(() => window.__finishBlockCapture());
    await download;
    await expect(page.locator('#kingdomBlockSource')).toBeHidden();
    expect(new URL(page.url()).searchParams.has('block')).toBe(false);
  });
}
