const { test, expect } = require('playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');
const outputDir = path.resolve(__dirname, '../output/ui-entry-verification');
const cacheKey = 'lm_migration_cache_store_v1';

function fixture() {
  const items = {};
  for (let power = 1000; power <= 3000; power += 100) {
    items[power] = { requestedAt: new Date().toISOString(),
      requestPlan: { power, num: 90, status: 0, order: 1, url: '/api/migration', method: 'POST' },
      kingdomList: [{ kingdomId: 1, rank: power <= 1100 ? 10 : 20, num: 90, status: 1 }] };
  }
  return { items };
}
async function init(page, store = null) {
  await fs.mkdir(outputDir, { recursive: true });
  await page.addInitScript(({ store, cacheKey }) => {
    localStorage.setItem('lm_language_v1', 'ja');
    localStorage.setItem('lm_theme_v1', 'ocean');
    if (store) localStorage.setItem(cacheKey, JSON.stringify(store));
  }, { store, cacheKey });
}
async function assertNoOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
}

for (const width of [1440, 768, 320]) {
  test(`kingdom entry stays visible on first visit and returning from ranking at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await init(page);
    await page.route('**/api/migration', () => { throw Error('No automatic API request'); });
    await page.goto('/');
    const input = page.locator('#kingdomRangeListInput');
    await expect(input).toBeVisible();
    await expect(input).toBeEnabled();
    expect((await input.boundingBox()).y).toBeLessThan(220);
    await expect(page.locator('#kingdomResultsCard')).toBeHidden();
    await expect(page.locator('#kingdomDataMessage')).toContainText('王国番号を入力');
    await input.fill('123');
    await expect.poll(() => new URL(page.url()).searchParams.get('kingdom')).toBe('123');
    await page.screenshot({ path: path.join(outputDir, `first-search-${width}.png`) });
    await page.locator('#showRankDistributionButton').click();
    await expect(page.locator('[data-rank-chart-kingdom="123"]')).toBeVisible();
    await expect(page.locator('#exportRankChartsImageButton')).toBeDisabled();
    await expect(page.locator('#rankChartEmptyState')).toBeVisible();
    await page.locator('#rankChartKingdomEntryInput').fill('456');
    await page.locator('#rankChartKingdomEntryInput').press('Enter');
    await page.locator('#showKingdomInfoButton').click();
    await expect(input).toBeVisible();
    await expect(input).toHaveValue('123,456');
    await page.reload();
    await expect(input).toHaveValue('123,456');
    await assertNoOverflow(page);
  });

  test(`ranking input order, compact settings, readable range and names at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const store = fixture();
    await init(page, store);
    await page.route('**/api/migration', () => { throw Error('No automatic API request'); });
    await page.goto('/ranking?power=1.0B-3.0B&tab=heatmap-h&sort=kingdom-asc');
    await expect(page.locator('#rankChartEmptyState')).toContainText('王国番号');
    await expect(page.locator('#exportRankChartsImageButton')).toBeDisabled();
    const kingdom = await page.locator('#rankChartKingdomField').boundingBox();
    const power = await page.locator('.rank-chart-range-control').boundingBox();
    const tabs = await page.locator('#rankChartTabs').boundingBox();
    expect(kingdom.y).toBeLessThan(220);
    expect(kingdom.y).toBeLessThanOrEqual(power.y);
    if (width >= 1024) expect(kingdom.x).toBeLessThan(power.x);
    expect(tabs.y).toBeGreaterThan(power.y);
    if (width < 1024) {
      await expect(page.locator('#languageSelect')).toBeHidden();
      await page.locator('#rankChartCacheOptionsSummary').click();
      await page.locator('#settingsTabAppearance').click();
      await expect(page.locator('#settingsPreferences #languageSelect')).toBeVisible();
      await expect(page.locator('#settingsPreferences #themeSelect')).toBeVisible();
      await page.locator('#themeSelect').selectOption('rosewood');
      await page.locator('#themeSelect').selectOption('ocean');
      await page.locator('#closeDataSettingsButton').click();
    } else await expect(page.locator('#headerPreferencesSlot #languageSelect')).toBeVisible();
    await page.locator('#rankChartKingdomEntryInput').fill('1');
    await page.locator('#rankChartKingdomEntryInput').press('Enter');
    await expect(page.locator('.rank-heatmap-wrap')).toHaveCount(1);
    await expect(page.locator('#exportRankChartsImageButton')).toBeEnabled();
    await expect(page.locator('#rankChartActiveName')).toHaveText('王国別ヒートマップ');
    await expect(page.locator('#rankChartTabHeatmapH')).toHaveText('王国別');
    await expect(page.locator('#rankChartTabHeatmapV')).toHaveText('パワー帯別');
    await page.locator('#rankChartTabHeatmapV').click();
    await expect(page.locator('#rankChartActiveName')).toHaveText('パワー帯別ヒートマップ');
    await page.locator('#rankChartSortSelect').selectOption('average-desc');
    await expect(page.locator('#rankChartSortSelect option:checked')).toHaveText('平均パワー ↓');
    await expect(page.locator('#rankChartSortSelect option:checked')).toHaveAttribute('aria-label', '平均パワー：高い順');
    if (width === 320) {
      const min = await page.locator('#rankChartPowerMinValue').boundingBox();
      const max = await page.locator('#rankChartPowerMaxValue').boundingBox();
      const slider = await page.locator('#rankChartPowerSlider').boundingBox();
      expect(min.y).toBe(max.y);
      expect(slider.y).toBeGreaterThan(min.y + min.height);
      expect(slider.width).toBeGreaterThan(power.width * 0.85);
      const ticks = await page.locator('#rankChartPowerTicks span').evaluateAll(es => es.map(e => e.getBoundingClientRect().toJSON()));
      for (let i = 1; i < ticks.length; i++) expect(ticks[i].left).toBeGreaterThan(ticks[i-1].right + 2);
      const optionFits = await page.locator('#rankChartSortSelect').evaluate(el => {
        const ctx = document.createElement('canvas').getContext('2d'); ctx.font = getComputedStyle(el).font;
        return ctx.measureText(el.selectedOptions[0].textContent).width <= el.clientWidth - 36;
      });
      expect(optionFits).toBe(true);
    }
    await assertNoOverflow(page);
    await page.screenshot({ path: path.join(outputDir, `ranking-${width}.png`) });
    expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).items, cacheKey)).toEqual(store.items);
  });
}

test('failed data loading keeps kingdom input and exposes an inline retry that preserves selection', async ({ page }) => {
  await init(page);
  let calls = 0;
  await page.route('**/api/migration', async route => {
    calls++;
    if (calls === 1) await route.fulfill({ status: 200, contentType: 'application/json', body: '{"code":1001,"msg":"unavailable"}' });
    else await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0,
      data: [{ kingdomId: 1414, rank: 12, num: 90, status: 1 }] }) });
  });
  await page.goto('/');
  await page.locator('#kingdomRangeListInput').fill('123');
  await page.locator('#openDataSettingsButton').click();
  await page.locator('#powerSelect').fill('1.0B');
  await page.locator('#fetchButton').click();
  await expect(page.locator('#retryKingdomDataButton')).toBeVisible();
  await page.locator('#closeDataSettingsButton').click();
  await expect(page.locator('#kingdomDataState')).toHaveClass(/is-error/);
  await expect(page.locator('#kingdomDataMessage')).not.toBeEmpty();
  await page.locator('#kingdomRangeListInput').fill('1414');
  await page.locator('#retryKingdomDataButton').click();
  await expect(page.locator('#resultTable')).toBeVisible();
  await expect(page.locator('#resultTable')).toContainText('1,414');
  await expect(page.locator('#kingdomRangeListInput')).toHaveValue('1414');
  await expect(page.locator('#retryKingdomDataButton')).toBeHidden();
  expect(calls).toBe(2);
});

test('bar and line draw unavailable bands separately from zero players, including PNG export', async ({ page }) => {
  const store = fixture();
  await init(page, store);
  await page.route('**/api/migration', () => { throw Error('No automatic API request'); });
  await page.goto('/ranking?power=1.0B-3.0B&kingdom=123&tab=bar');
  for (const type of ['bar', 'line']) {
    await page.locator(`[data-chart-type="${type}"]`).click();
    const canvas = page.locator('#rankChartCanvasList canvas');
    await expect(canvas).toHaveAttribute('aria-label', /K0123.*算出不可/);
    const missing = await canvas.evaluate(canvas => {
      const chart = Chart.getChart(canvas);
      const cb = chart.options.plugins.tooltip.callbacks.label;
      return { labels: chart.data.labels.length, tooltip: cb({ dataIndex: 0, parsed: { y: 0 } }),
        subtitle: chart.options.plugins.subtitle.text, hasPlugin: chart.config.plugins.some(p => p.id === 'migrationAvailability') };
    });
    expect(missing).toMatchObject({ labels: 20, tooltip: '算出不可', subtitle: ['範囲内合計 算出不可 · データ不足', '平均対象 0人 · 確定 0/20区間', '斜線：算出不可 ／ ≥：下限 ／ 0：0人'], hasPlugin: true });
    await page.screenshot({ path: path.join(outputDir, `${type}-unavailable.png`) });
    await page.locator('#rankChartKingdomEntryInput').fill('1');
    await page.locator('#rankChartKingdomEntryInput').press('Enter');
    const zero = page.locator('#rankChartCanvasList canvas').first();
    await expect(zero).toHaveAttribute('aria-label', /K0001.*0 人数/);
    expect(await zero.evaluate(canvas => Chart.getChart(canvas).options.plugins.tooltip.callbacks.label({ dataIndex: 0, parsed: { y: 0 } }))).toBe('0 人数');
    await page.evaluate(() => {
      const capture = window.html2canvas;
      window.__exportAvailability = [];
      window.html2canvas = (el, options) => { window.__exportAvailability = [...el.querySelectorAll('canvas')].map(c => c.getAttribute('aria-label')); return capture(el, options); };
    });
    const pending = page.waitForEvent('download');
    await page.locator('#exportRankChartsImageButton').click();
    const download = await pending;
    await download.saveAs(path.join(outputDir, `${type}-availability.png`));
    expect(await page.evaluate(() => window.__exportAvailability)).toEqual([expect.stringMatching(/K0001.*0 人数/), expect.stringMatching(/K0123.*算出不可/)]);
    await page.locator('[data-remove-rank-chart-kingdom="1"]').click();
  }
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).items, cacheKey)).toEqual(store.items);
});

test('an incomplete cache triggers a coherent fetch, staging results until retry completes', async ({ page }) => {
  const original = { ...fixture().items[1000], kingdomRowFormat: "tuple-v1", kingdomList: [[1, 10, 90, 1]] };
  await init(page, { items: { 1000: original } });
  const calls = [];
  await page.route('**/api/migration', async route => {
    const power = route.request().postDataJSON().power;
    calls.push(Number(power));
    if (calls.length === 2) await route.fulfill({ status: 200, body: '{"code":1001,"msg":"unavailable"}', contentType: 'application/json' });
    else await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0,
      data: [{ kingdomId: 1, rank: 20, num: 90, status: 1 }] }) });
  });
  await page.goto('/');
  await page.locator('#kingdomRangeListInput').fill('1');
  await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabData').click();
  await page.locator('#powerSelect').fill('1.0-1.1B');
  await page.locator('#fetchButton').click();
  await expect(page.locator('#retryKingdomDataButton')).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).items, cacheKey)).toEqual({ 1000: original });
  await page.locator('#closeDataSettingsButton').click();
  await page.locator('#retryKingdomDataButton').click();
  await expect(page.locator('#retryKingdomDataButton')).toBeHidden();
  await expect(page.locator('#resultTable')).toBeVisible();
  await expect(page.locator("#resultTable tbody td").last()).toHaveText("20");
  expect(calls).toEqual([1000, 1100, 1100]);
  const items = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).items, cacheKey);
  expect(items[1000].batchId).toBeTruthy();
  expect(items[1000].batchId).toBe(items[1100].batchId);
  expect(items[1000].kingdomList[0][1]).toBe(20);
});
