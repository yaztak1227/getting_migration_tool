const { test, expect } = require('playwright/test');

const cacheKey = 'lm_migration_cache_store_v1';

function snapshot(power, ranks, hoursAgo = 0) {
  return {
    requestedAt: new Date(Date.now() - hoursAgo * 3600000).toISOString(),
    requestPlan: { power, num: 90, status: 0, order: 1, url: '/api/migration', method: 'POST' },
    kingdomList: ranks.flatMap((rank, i) =>
      rank === null ? [] : [{ kingdomId: i + 1, rank, num: 90, status: 1 }]),
  };
}

async function seed(page, items) {
  await page.addInitScript(({ key, items }) => {
    localStorage.setItem('lm_language_v1', 'en');
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ items }));
  }, { key: cacheKey, items });
}

const source = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)).items, cacheKey);

async function forceRefresh(page, value) {
  await page.goto('/');
  await page.locator('#rankChartCacheOptionsSummary').click();
  await page.locator('#settingsTabData').click();
  await page.locator('#powerSelect').fill(value);
  await page.locator('#refetchButton').click();
}

test('an unexpected HTTP 200 payload cannot overwrite a valid snapshot', async ({ page }) => {
  const items = { 1000: snapshot(1000, [42]) };
  await seed(page, items);
  await page.route('**/api/migration', route =>
    route.fulfill({ contentType: 'text/html', body: '<html>Maintenance</html>' }));
  await forceRefresh(page, '1.0B');
  await expect(page.locator('#retryKingdomDataButton')).toBeVisible();
  expect(await source(page)).toEqual(items);
});

for (const interruption of ['failed', 'cancelled']) {
  test(`a ${interruption} forced refresh preserves the previous range and resumes unfinished requests`, async ({ page }) => {
    const items = { 1000: snapshot(1000, [48]), 1100: snapshot(1100, [45]), 1200: snapshot(1200, [43]) };
    await seed(page, items);
    const calls = [];
    const ranks = { 1000: 40, 1100: 30, 1200: 10 };
    const pending = Promise.withResolvers();
    await page.route('**/api/migration', async route => {
      const power = Number(route.request().postDataJSON().power);
      calls.push(power);
      if (calls.length === 2) {
        if (interruption === 'failed') return route.fulfill({ json: { code: 1001, msg: 'Rejected', data: [] } });
        await pending.promise;
        return route.abort();
      }
      return route.fulfill({ json: { code: 0, data: [{ kingdom_id: 1, rank: ranks[power], num: 90, status: 1 }] } });
    });

    await forceRefresh(page, '1.0-1.2B');
    if (interruption === 'cancelled') {
      try {
        await expect.poll(() => calls).toEqual([1000, 1100]);
        await page.locator('#cancelFetchButton').click();
      } finally {
        pending.resolve();
      }
    }
    const retry = page.locator(interruption === 'failed' ? '#retryKingdomDataButton' : '#resumeFetchButton');
    await expect(retry).toBeVisible();
    expect(calls).toEqual([1000, 1100]);
    expect(await source(page)).toEqual(items);
    if (interruption === 'failed') await page.locator('#closeDataSettingsButton').click();
    await retry.click();
    await expect(page.locator('#resultTable tbody tr td:last-child')).toHaveText('10');
    expect(calls).toEqual([1000, 1100, 1100, 1200]);
    const updated = await source(page);
    expect(updated[1000].batchId).toBeTruthy();
    for (const [power, rank] of Object.entries(ranks)) {
      expect(updated[power].batchId).toBe(updated[1000].batchId);
      expect(updated[power].kingdomList).toEqual([[1, rank, 90, 1]]);
    }
  });
}

test('a full localStorage can retry a failed IndexedDB commit and preserve the range across reloads', async ({ page }) => {
  const items = { 900: snapshot(900, [45]) };
  await seed(page, items);
  await page.addInitScript(key => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && Object.keys(JSON.parse(value).items || {}).length > 1) {
        throw new DOMException('quota exceeded', 'QuotaExceededError');
      }
      return setItem.call(this, name, value);
    };
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      if (this.transaction.db.name === 'lm_migration_live_v1') {
        IDBObjectStore.prototype.add = add;
        this.transaction.abort();
        throw new DOMException('quota exceeded', 'QuotaExceededError');
      }
      return add.apply(this, args);
    };
  }, cacheKey);
  const calls = [];
  await page.route('**/api/migration', route => {
    const power = Number(route.request().postDataJSON().power);
    calls.push(power);
    const rank = { 1000: 40, 1100: 30, 1200: 10 }[power];
    return route.fulfill({ json: { code: 0, data: [{ kingdom_id: 1, rank, num: 90, status: 1 }] } });
  });
  await forceRefresh(page, '1.0-1.2B');
  const retry = page.locator('#retryKingdomDataButton');
  await expect(retry).toBeVisible();
  expect(await source(page)).toEqual(items);
  expect(calls).toEqual([1000, 1100, 1200]);
  await page.locator('#closeDataSettingsButton').click();
  await retry.click();
  const displayedRank = page.locator('#resultTable tbody tr td:last-child');
  await expect(displayedRank).toHaveText('10');
  const pointer = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), cacheKey);
  expect(pointer).toEqual({ liveSnapshot: expect.any(String) });
  await page.reload();
  await expect(displayedRank).toHaveText('10');
  await page.goto('/ranking?power=900M-1.2B&kingdom=1&tab=heatmap-h');
  await expect(page.locator('canvas table td')).toHaveText(['5', '10', '20']);
  await expect(page.locator('canvas table th[scope="row"]'))
    .toHaveAttribute('aria-label', /1\.09 B.*35.*3\/3 bands confirmed/);
  expect(calls).toEqual([1000, 1100, 1200]);
});

test('the range total can span gaps, excludes inconsistent rankings and sorts unknowns last', async ({ page }) => {
  const items = {
    1000: snapshot(1000, [40, 40, 10, 0]),
    1100: snapshot(1100, [20, null, 10, 0]),
    1200: snapshot(1200, [30, null, 10, 0]),
    1300: snapshot(1300, [10, 10, 10, 0]),
  };
  await seed(page, items);
  await page.route('**/api/migration', () => { throw new Error('Charts must use the existing snapshots'); });
  await page.goto('/ranking?power=1.0-1.3B&kingdom=1,2,3,4&tab=heatmap-h&sort=total-asc');
  const rows = page.locator('canvas table th[scope="row"]');
  await expect(rows.filter({ hasText: 'K0001' }))
    .toHaveAttribute('aria-label', /Range total: Unavailable.*Average unavailable.*Rank reversal/);
  await expect(rows.filter({ hasText: 'K0002' }))
    .toHaveAttribute('aria-label', /Range total: 30\b.*Average unavailable.*Missing data/);
  await expect(page.locator('canvas table tr').filter({ hasText: 'K0002' }).locator('td'))
    .toHaveText(['Unavailable', 'Unavailable', 'Unavailable']);
  await expect(rows.filter({ hasText: 'K0003' })).toHaveAttribute('aria-label', /Range total: 0\b/);
  await expect(rows).toHaveText(['K0003', 'K0002', 'K0001', 'K0004']);
  await page.locator('#rankChartSortSelect').selectOption('total-desc');
  await expect(rows).toHaveText(['K0002', 'K0003', 'K0001', 'K0004']);
  expect(await source(page)).toEqual(items);
});

for (const age of [6, 25]) {
  test(`an observation ${age} hours older than its neighbour cannot provide an exact band or average`, async ({ page }) => {
    const items = { 1000: snapshot(1000, [40], age), 1100: snapshot(1100, [20]) };
    await seed(page, items);
    await page.route('**/api/migration', () => { throw new Error('Reading stale data must not trigger a fetch'); });
    await page.goto('/ranking?power=1.0-1.1B&kingdom=1&tab=heatmap-h');
    await expect(page.locator('canvas table td')).toHaveText('Unavailable');
    const summary = page.locator('canvas table th[scope="row"]');
    await expect(summary).toHaveAttribute('aria-label', /Range total: Unavailable.*Average unavailable/);
    await expect(summary).toHaveAttribute('aria-label', age === 25 ? /Expired/ : /Time gap/);
    const average = await page.evaluate(key =>
      JSON.parse(localStorage.getItem(key)).average?.ranges['1000-1100']?.values[1], cacheKey);
    expect(average).toBeNull();
    expect(await source(page)).toEqual(items);
  });
}
