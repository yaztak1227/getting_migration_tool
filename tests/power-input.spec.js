const { test, expect } = require('playwright/test');

const powerKey = 'lm_search_power_input_v1';
const cacheKey = 'lm_migration_cache_store_v1';

test('keeps a typed power across reloads even when another cache is newer', async ({ page }) => {
  await page.addInitScript(({ cacheKey }) => {
    const makeCache = (power, requestedAt) => ({
      requestedAt,
      requestPlan: { power, num: 90, status: 0, order: 1, url: '/api/migration', method: 'POST' },
      kingdomList: [{ kingdomId: power, rank: 1, num: 90, status: 1 }],
    });
    if (!sessionStorage.getItem('power-test-seeded')) {
      localStorage.setItem(cacheKey, JSON.stringify({ items: {
        1000: makeCache(1000, new Date(Date.now() - 60000).toISOString()),
        2000: makeCache(2000, new Date().toISOString()),
      } }));
      sessionStorage.setItem('power-test-seeded', '1');
    }
  }, { cacheKey });
  await page.goto('/');
  await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabData').click();
  await page.locator('#powerSelect').fill('1.0B');
  expect(await page.evaluate(key => localStorage.getItem(key), powerKey)).toBe('1.0B');
  await page.reload();
  await expect(page.locator('#powerSelect')).toHaveValue('1.0B');
  await expect(page.locator('#resultTable')).toContainText('1,000');
  await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabData').click();
  await page.locator('#powerSelect').fill('');
  await page.reload();
  await expect(page.locator('#powerSelect')).toHaveValue('');
});

test('keeps a fetched range in the input and in localStorage', async ({ page }) => {
  await page.route('**/api/migration', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      code: 0, data: [{ kingdomId: 1234, rank: 10, num: 90, status: 1 }],
    }) });
  });
  await page.goto('/');
  await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabData').click();
  await page.locator('#powerSelect').fill('1.0-1.1B');
  await page.locator('#fetchButton').click();
  await expect(page.locator('#resultTable')).toBeVisible();
  await expect(page.locator('#powerSelect')).toHaveValue('1.0-1.1B');
  expect(await page.evaluate(key => localStorage.getItem(key), powerKey)).toBe('1.0-1.1B');
  await page.reload();
  await expect(page.locator('#powerSelect')).toHaveValue('1.0-1.1B');
  await expect(page.locator('#resultTable')).toContainText('1,234');
});
