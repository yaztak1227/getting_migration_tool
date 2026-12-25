const { test, expect } = require('playwright/test');

test('individual and checked cache refresh stay separate from chart power selection', async ({ page }) => {
  const calls = [];
  await page.addInitScript(() => {
    const items = {};
    for (const power of [1000, 1100, 1200]) items[power] = {
      requestedAt: new Date().toISOString(),
      requestPlan: { power, num: 90, status: 0, order: 1, url: '/api/migration', method: 'POST' },
      kingdomList: [{ kingdomId: 123, rank: power / 100, num: 90, status: 1 }],
    };
    if (!sessionStorage.getItem('refresh-test-seeded')) {
      localStorage.setItem('lm_migration_cache_store_v1', JSON.stringify({ items }));
      sessionStorage.setItem('refresh-test-seeded', '1');
    }
  });
  await page.route('**/api/migration', async (route) => {
    calls.push(Number(route.request().postDataJSON().power));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      code: 0, data: [{ kingdomId: 123, rank: 9, num: 90, status: 1 }],
    }) });
  });
  await page.goto('/ranking?power=1.0B-1.2B&kingdom=123');
  const graphSelection = () => page.locator('#rankChartPowerList option:checked').evaluateAll(options => options.map(option => option.value));
  expect(await graphSelection()).toEqual(['1000', '1100', '1200']);
  await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabData').click();
  await expect(page.locator('#cachedPowerRefreshList input[type="checkbox"]')).toHaveCount(3);
  await expect(page.locator('#refreshRankChartCacheButton')).toBeDisabled();
  await page.locator('[data-refresh-cached-power="1000"]').click();
  await expect(page.locator('[data-refresh-cached-power="1000"]')).toBeEnabled();
  await expect(page.locator('#cachedPowerRefreshStatus')).toContainText('1');
  expect(calls).toEqual([1000]);
  expect(await graphSelection()).toEqual(['1000', '1100', '1200']);
  await page.locator('#powerSelect').fill('1.1-1.2B');
  await page.locator('#selectSearchPowersButton').click();
  expect(await page.locator('#cachedPowerRefreshList input:checked').evaluateAll(inputs => inputs.map(input => input.value))).toEqual(['1100', '1200']);
  expect(await graphSelection()).toEqual(['1000', '1100', '1200']);
  await page.locator('#refreshRankChartCacheButton').click();
  await expect(page.locator('#clearCachedPowersButton')).toBeEnabled();
  await expect(page.locator('#cachedPowerRefreshStatus')).toContainText('2');
  expect(calls).toEqual([1000, 1100, 1200]);
  await page.locator('#clearCachedPowersButton').click();
  await expect(page.locator('#refreshRankChartCacheButton')).toBeDisabled();
  await page.locator('#selectAllCachedPowersButton').click();
  await expect(page.locator('#cachedPowerRefreshList input:checked')).toHaveCount(3);
  expect(await graphSelection()).toEqual(['1000', '1100', '1200']);
});
