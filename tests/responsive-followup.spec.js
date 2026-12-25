const { test, expect } = require('playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');
const outputDir = path.resolve(__dirname, '../output/responsive-followup');
const cacheKey = 'lm_migration_cache_store_v1';
const widths = [320, 360, 390, 480, 600, 768, 1024, 1280];

async function open(page, route = '/', cached = false) {
  await fs.mkdir(outputDir, { recursive: true });
  await page.addInitScript(({ cached, cacheKey }) => {
    localStorage.setItem('lm_language_v1', 'ja');
    localStorage.setItem('lm_theme_v1', 'ocean');
    if (cached) {
      const items = {};
      for (let power = 1000; power <= 3000; power += 100) items[power] = {
        requestedAt: new Date().toISOString(), requestPlan: { power, num: 90, status: 0, order: 1, url: '/api/migration', method: 'POST' },
        kingdomList: [{ kingdomId: 1, rank: 10, num: 90, status: 1 }],
      };
      localStorage.setItem(cacheKey, JSON.stringify({ items }));
      window.__sourceBefore = JSON.stringify(items);
    }
  }, { cached, cacheKey });
  await page.route('**/api/migration', () => { throw Error('Responsive UI must not fetch data'); });
  await page.goto(route);
  await page.waitForLoadState('networkidle');
}
async function frames(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function untouched(page) {
  expect(await page.evaluate(key => JSON.stringify(JSON.parse(localStorage.getItem(key)).items) === window.__sourceBefore, cacheKey)).toBe(true);
}

test('help stays inside both views across eight widths and dismisses with Escape and outside click', async ({ page }) => {
  await open(page);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 720 });
    for (const view of ['kingdom', 'ranking']) {
      await page.locator(view === 'kingdom' ? '#showKingdomInfoButton' : '#showRankDistributionButton').click();
      const originalPageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      await page.locator('#headerInfoButton').click();
      await expect(page.locator('#headerHelpPanel')).toBeVisible();
      const metrics = await page.locator('#headerHelpPanel').evaluate(el => ({
        rect: el.getBoundingClientRect().toJSON(), page: document.documentElement.scrollWidth, width: innerWidth, contentRight: document.documentElement.getBoundingClientRect().right,
        clipped: el.scrollHeight > el.clientHeight,
      }));
      expect(metrics.rect.left).toBeGreaterThanOrEqual(11);
      expect(metrics.rect.right).toBeLessThanOrEqual(metrics.contentRight - 11);
      expect(metrics.rect.bottom).toBeLessThanOrEqual(720 - 11);
      expect(metrics.page).toBe(originalPageWidth);
      expect(metrics.page).toBeLessThanOrEqual(width);
      expect(metrics.clipped).toBe(false);
      await page.screenshot({ path: path.join(outputDir, `help-${view}-${width}.png`), animations: 'disabled' });
      await page.keyboard.press('Escape');
      await expect(page.locator('#headerHelpPanel')).toBeHidden();
    }
  }
  await page.locator('#headerInfoButton').click();
  await page.mouse.click(4, 700);
  await expect(page.locator('#headerHelpPanel')).toBeHidden();
});

test('touch settings entry remains open through repeated taps and delayed opener focus', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await open(page);
  for (let i = 0; i < 2; i++) {
    await page.locator('#openDataSettingsButton').tap();
    await frames(page);
    await expect(page.locator('#powerSelect')).toBeVisible();
    expect(await page.evaluate(() => document.activeElement.tagName)).not.toBe('INPUT');
    await page.locator('#openDataSettingsButton').evaluate(el => el.focus({ preventScroll: true }));
    await frames(page);
    await expect(page.locator('#powerSelect')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/is-data-settings-open/);
    await page.locator('#closeDataSettingsButton').tap();
    await expect(page.locator('#powerSelect')).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/is-data-settings-open/);
  }
  await page.locator('#rankChartCacheOptionsSummary').tap();
  await expect(page.locator('#powerSelect')).toBeVisible();
  await context.close();
});

test('tab text fits and kingdom entry takes the remaining field width at all eight widths', async ({ page }) => {
  await open(page, '/ranking?power=1.0B-3.0B', true);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 720 });
    const tabs = await page.locator('#rankChartTabs [role="tab"]').evaluateAll(elements => elements.map(el => {
      const style = getComputedStyle(el), range = document.createRange(); range.selectNodeContents(el);
      return { text: el.textContent, textWidth: range.getBoundingClientRect().width,
        innerWidth: el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) };
    }));
    for (const tab of tabs) expect(tab.textWidth, `${width}: ${tab.text}`).toBeLessThanOrEqual(tab.innerWidth + 0.5);
    const input = await page.locator('#rankChartKingdomEntryInput').boundingBox();
    const field = await page.locator('#rankChartKingdomField').boundingBox();
    expect(input.width).toBeGreaterThan(field.width - 30);
    const placeholder = await page.locator('#rankChartKingdomEntryInput').evaluate(el => {
      const context = document.createElement('canvas').getContext('2d');
      context.font = getComputedStyle(el).font;
      return { width: context.measureText(el.placeholder).width, available: el.clientWidth };
    });
    expect(placeholder.width).toBeLessThanOrEqual(placeholder.available);
    await page.screenshot({ path: path.join(outputDir, `controls-${width}.png`), animations: 'disabled' });
  }
  await page.locator('#rankChartKingdomEntryInput').fill('1');
  await page.locator('#rankChartKingdomEntryInput').press('Enter');
  await page.setViewportSize({ width: 844, height: 390 });
  const entry = await page.locator('#rankChartKingdomEntryInput').boundingBox();
  const tag = await page.locator('.rank-chart-kingdom-tag').boundingBox();
  const field = await page.locator('#rankChartKingdomField').boundingBox();
  expect(entry.width).toBeGreaterThan(field.width - tag.width - 35);
  await untouched(page);
});

test('switching a scrolled mobile chart preserves scroll and tab viewport positions', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await open(page, '/ranking?power=1.0B-3.0B&kingdom=123&tab=bar', true);
  await page.evaluate(() => scrollTo(0, 50));
  await frames(page);
  expect(await page.evaluate(() => scrollY)).toBe(50);
  const before = await page.locator('#rankChartTabs').boundingBox();
  for (const type of ['heatmap-h', 'bar', 'heatmap-h', 'line', 'heatmap-v', 'bar']) {
    await page.locator(`[data-chart-type="${type}"]`).tap();
    await frames(page);
    expect(await page.evaluate(() => scrollY)).toBe(50);
    const after = await page.locator('#rankChartTabs').boundingBox();
    expect(after.y).toBeCloseTo(before.y, 0);
    expect(after.width).toBe(before.width);
  }
  await page.screenshot({ path: path.join(outputDir, 'switch-scroll-320.png'), animations: 'disabled' });
  await untouched(page);
  await context.close();
});

test('landscape settings start near the top, scroll internally and have readable heading contrast', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page, '/ranking?power=1.0B-3.0B&kingdom=123', true);
  await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabData').click();
  await expect(page.locator('#powerSelect')).toBeVisible();
  const panel = await page.locator('.rank-chart-cache-options-body').boundingBox();
  expect(panel.top ?? panel.y).toBeGreaterThanOrEqual(11);
  expect(panel.y).toBeLessThanOrEqual(16);
  expect(panel.y + panel.height).toBeLessThanOrEqual(379);
  const fetch = await page.locator('#fetchButton').boundingBox();
  expect(fetch.y).toBeGreaterThanOrEqual(panel.y);
  expect(fetch.y + fetch.height).toBeLessThanOrEqual(panel.y + panel.height);
  expect(fetch.y + fetch.height).toBeLessThan(390);
  await page.screenshot({ path: path.join(outputDir, "settings-landscape-initial-844x390.png"), animations: "disabled" });
  const before = await page.evaluate(() => scrollY);
  await page.locator('#cachedPowerRefreshList').hover();
  await page.mouse.wheel(0, 900);
  await frames(page);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  expect(await page.locator('.rank-chart-cache-options-body').evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  const contrast = await page.locator('#dataSettingsTitle').evaluate(el => {
    const rgb = s => s.match(/[\d.]+/g).slice(0,3).map(Number);
    const luminance = c => c.map(v => v/255).map(v => v <= 0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4).reduce((sum,v,i) => sum+v*[.2126,.7152,.0722][i],0);
    const a = luminance(rgb(getComputedStyle(el).color));
    const b = luminance(rgb(getComputedStyle(document.querySelector('.rank-chart-cache-options-body')).backgroundColor));
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
  await page.screenshot({ path: path.join(outputDir, 'settings-landscape-844x390.png'), animations: 'disabled' });
  await page.locator('#closeDataSettingsButton').click();
  await expect(page.locator('html')).not.toHaveClass(/is-data-settings-open/);
  await untouched(page);
  await page.addInitScript(() => { localStorage.removeItem('lm_migration_cache_store_v1'); });
  await page.goto('/');
  await page.locator('#openDataSettingsButton').click();
  await expect(page.locator('#settingsPanelData')).toBeVisible();
  const directFetch = await page.locator('#fetchButton').boundingBox();
  expect(directFetch.y).toBeGreaterThanOrEqual(12);
  expect(directFetch.y + directFetch.height).toBeLessThan(390);
  await page.locator('#closeDataSettingsButton').click();
});

test('touch removal targets are separate, large enough, and do not toggle neighbouring kingdoms', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await open(page, '/ranking?power=1.0B-3.0B&kingdom=1,123', true);
  const toggle = page.locator('[data-rank-chart-kingdom="1"]');
  const remove = page.locator('[data-remove-rank-chart-kingdom="1"]');
  const a = await toggle.boundingBox(), b = await remove.boundingBox();
  expect(b.width).toBeGreaterThanOrEqual(32);
  expect(b.height).toBeGreaterThanOrEqual(32);
  expect(b.x - a.x - a.width).toBeGreaterThanOrEqual(8);
  await remove.tap();
  await expect(page.locator('[data-rank-chart-kingdom="1"]')).toHaveCount(0);
  await expect(page.locator('[data-rank-chart-kingdom="123"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#rankChartKingdomField')).toHaveCSS('height', '40px');
  await untouched(page);
  await context.close();
});
