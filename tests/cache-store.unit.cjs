const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function createStore(limit = Infinity) {
  let raw = null;
  const localStorage = {
    getItem() { return raw; },
    setItem(key, value) {
      if (value.length * 2 > limit) {
        const error = new Error('quota');
        error.name = 'QuotaExceededError';
        throw error;
      }
      raw = value;
    },
  };
  const source = fs.readFileSync(require.resolve('../app.js'), 'utf8');
  const start = source.indexOf('  class CacheStore {');
  const end = source.indexOf('\n  class ', start + 1);
  const CacheStore = vm.runInNewContext(source.slice(start, end) + '\nCacheStore', {
    window: { localStorage }, console: { warn() {} },
    document: { cookie: '' },
  });
  return { cache: new CacheStore({ cacheStorageKey: 'cache' }), localStorage };
}

function createFilter() {
  const source = fs.readFileSync(require.resolve('../app.js'), 'utf8');
  const start = source.indexOf('  class KingdomFilter {');
  const end = source.indexOf('\n  class ', start + 1);
  const KingdomFilter = vm.runInNewContext(source.slice(start, end) + '\nKingdomFilter', {
    window: {},
  });
  return new KingdomFilter({
    pageSizeOptions: [50],
    defaultPageSize: 50,
    statusLabelMap: {},
    unknownStatusLabel: 'Unknown',
  });
}

const row = { kingdomId: 1414, rank: 42, num: 9, status: 1 };

test('retains 71 powers with 2043 kingdoms under a 5 MiB UTF-16 budget and restores every field', () => {
  const { cache, localStorage } = createStore(5 * 1024 * 1024);
  const items = {};
  for (let power = 1000; power <= 8000; power += 100) {
    items[power] = {
      requestedAt: new Date().toISOString(), requestPlan: { power },
      kingdomList: Array.from({ length: 2043 }, (_, i) => ({
        kingdomId: i + 1, rank: (i * 17 + power) % 51, num: 90, status: i % 5,
        searchText: 'derived search text that does not need storage',
      })),
    };
  }
  assert.equal(cache.writeStore({ items }, '8000'), true);
  const restored = JSON.parse(JSON.stringify(cache.readStore()));
  assert.equal(Object.keys(restored.items).length, 71);
  assert.deepEqual(restored.items[1000].kingdomList[1413], {
    kingdomId: 1414, rank: (1413 * 17 + 1000) % 51, num: 90, status: 1413 % 5,
  });
  assert.equal(items[1000].kingdomList[0].searchText.startsWith('derived'), true);
  assert.ok(localStorage.getItem().length * 2 < 5 * 1024 * 1024);
});

test('reads legacy object rows and preserves quota fallback with newest power protected', () => {
  const { cache, localStorage } = createStore();
  localStorage.setItem('cache', JSON.stringify({ items: { 1000: { kingdomList: [row] } } }));
  assert.deepEqual(JSON.parse(JSON.stringify(cache.readStore().items[1000].kingdomList)), [row]);
  const small = createStore(500);
  const items = {
    1000: { requestedAt: '2026-01-01', kingdomList: Array.from({length: 10}, () => row) },
    8000: { requestedAt: '2026-11-23', kingdomList: [row] },
  };
  assert.equal(small.cache.writeStore({items}, '8000'), true);
  assert.deepEqual(Object.keys(small.cache.readStore().items), ['8000']);
});

test('drops invalid rank rows before normalization and cache persistence', () => {
  const filter = createFilter();
  const normalized = filter.normalizeList([
    { kingdomId: 1, num: 90, status: 1 },
    { kingdomId: 2, rank: null, num: 90, status: 1 },
    { kingdomId: 3, rank: '', num: 90, status: 1 },
    { kingdomId: 4, rank: -1, num: 90, status: 1 },
    { kingdomId: 5, rank: 51, num: 90, status: 1 },
    { kingdomId: 6, rank: 0, num: 90, status: 1 },
    { kingdomId: 7, rank: '10', num: 90, status: 1 },
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(normalized.map(({ kingdomId, rank }) => [kingdomId, rank]))), [[6, 0], [7, 10]]);

  const { cache, localStorage } = createStore();
  localStorage.setItem('cache', JSON.stringify({ items: { 1000: { kingdomList: [
    { kingdomId: 9, rank: 51, num: 90, status: 1 },
  ] } } }));
  cache.write({ requestPlan: { power: 1100 }, kingdomList: [
    { kingdomId: 1, rank: null, num: 90, status: 1 },
    { kingdomId: 2, rank: 51, num: 90, status: 1 },
    { kingdomId: 3, rank: 0, num: 90, status: 1 },
    { kingdomId: 4, rank: 10, num: 90, status: 1 },
  ] }, { deferAverage: true });
  const stored = JSON.parse(localStorage.getItem('cache'));
  const saved = stored.items[1100].kingdomList;
  assert.deepEqual(saved, [[3, 0, 90, 1], [4, 10, 90, 1]]);
  assert.deepEqual(stored.items[1000].kingdomList, [[9, 51, 90, 1]]);

  localStorage.setItem('cache', JSON.stringify({ items: {
    1000: { kingdomList: [{ kingdomId: 8, rank: 10 }] },
    1100: { kingdomList: [{ kingdomId: 8, rank: 51 }] },
  } }));
  assert.equal(cache.getAverage([1000, 1100]).values[8], null);
});

test('backfills weighted average metadata without altering source rows or timestamps, and reuses valid aggregates', () => {
  const { cache, localStorage } = createStore();
  const items = {};
  for (const [power, ranks] of [[1000, [10, 8, 0]], [1100, [8, 8, 4]], [1200, [2, 8, 2]]]) {
    items[power] = { requestedAt: '2026-11-23T00:00:00Z', requestPlan: {power},
      kingdomRowFormat: 'tuple-v1', kingdomList: ranks.map((rank, i) => [1266 + i, rank, 90, 1]) };
  }
  localStorage.setItem('cache', JSON.stringify({ items, extra: 'keep', average: {
    version: 1, unit: 'M', method: 'band-midpoint-weighted', ranges: {
      '1000-1200': { signature: 'legacy', values: { 1266: 9999 } },
    },
  } }));
  const result = cache.getAverage([1000, 1200]);
  assert.equal(result.values[1266], 1125); // (2*1050 + 6*1150)/8
  assert.equal(result.values[1267], null); // No observed players, not an average of zero power.
  assert.equal(result.values[1268], 1150); // The rank-zero lower-bound band is excluded; the later exact band remains.
  const stored = JSON.parse(localStorage.getItem());
  assert.deepEqual(stored.items, items);
  assert.equal(stored.average.version, 3);
  assert.equal(stored.average.method, 'band-midpoint-weighted-coherent-v3');
  assert.equal(stored.extra, 'keep');
  assert.equal(stored.average.ranges['1000-1200'].values[1266], 1125);
  const raw = localStorage.getItem();
  cache.getAverage([1000, 1200]);
  assert.equal(localStorage.getItem(), raw);
  const changed = JSON.parse(raw);
  changed.items[1100].kingdomList[0][1] = 6;
  localStorage.setItem('cache', JSON.stringify(changed));
  assert.equal(cache.getAverage([1000, 1200]).values[1266], 1100);
});

test('a full quota can skip average persistence without evicting any source cache', () => {
  const items = {1000: {kingdomList: [row]}, 1100: {kingdomList: [{...row, rank: 40}]}};
  const raw = JSON.stringify({items});
  const {cache, localStorage} = createStore(raw.length * 2);
  localStorage.setItem('cache', raw);
  assert.equal(cache.getAverage([1000, 1100]).values[1414], 1050);
  assert.equal(localStorage.getItem(), raw);
});

test('historical block cache ignores expiry, computes averages in memory, and rejects all writes', () => {
  const source = fs.readFileSync(require.resolve('../app.js'), 'utf8');
  const start = source.indexOf('  class CacheStore {');
  const end = source.indexOf('  class SavedKingdomListStore {', start);
  const HistoricalCache = vm.runInNewContext(source.slice(start, end) + '\nKingdomBlockCache', {
    window: { localStorage: { getItem() { throw Error('Must not read live storage'); }, setItem() { throw Error('Must not write live storage'); } } },
    console: { warn() {} },
  });
  const plan = power => ({ power, num:90, status:0, order:1, url:'/api/migration', method:'POST' });
  const snapshot = { items: {
    1000: { requestedAt:'2020-01-01T00:00:00.000Z', requestPlan:plan(1000), kingdomRowFormat:'tuple-v1', kingdomList:[[123,10,90,1]] },
    1100: { requestedAt:'2020-01-01T00:01:00.000Z', requestPlan:plan(1100), kingdomRowFormat:'tuple-v1', kingdomList:[[123,5,90,1]] },
  } };
  const before = JSON.stringify(snapshot);
  const cache = new HistoricalCache({ cacheValidMs:86400000 }, snapshot);
  assert.equal(cache.isAvailable(cache.readByPower(1000),plan(1000)),true);
  assert.equal(cache.getAverage([1000,1100]).values[123],1050);
  assert.equal(cache.readByPower(1000).requestedAt,'2020-01-01T00:00:00.000Z');
  assert.throws(() => cache.writeBatch([]), /read-only/);
  assert.throws(() => cache.write({}), /read-only/);
  const older = JSON.parse(before);
  older.items[1100].requestedAt = '2020-01-02T00:00:00.000Z';
  const mixed = new HistoricalCache({ cacheValidMs:86400000 }, older);
  assert.equal(mixed.getAverage([1000, 1100]).values[123], null);
  assert.throws(() => cache.writeStore({items:{}}), /read-only/);
  assert.equal(JSON.stringify(snapshot),before);
});

test('detects contradictions across missing ranks and computes bounds and coverage independently', () => {
  const { cache } = createStore();
  const threshold = (power, ranks) => ({ power, time: 1000, ranks: new Map(ranks.map((rank, i) => [i, rank])) });
  const points = [
    threshold(1000, [40, 0, 10, 40, 0, 0]),
    threshold(1100, [20, 45, undefined, undefined, 0, 41]),
    threshold(1200, [30, 41, 20, undefined, 0, 31]),
    threshold(1300, [10, 41, 0, 10, 0, undefined]),
  ];
  const summaries = [0, 1, 2, 3, 4, 5].map(id => cache.summarizeKingdom(id, points));
  assert.deepEqual(summaries.map(c => c.totalStatus),
    ['inconsistent', 'minimum', 'inconsistent', 'exact', 'unavailable', 'minimum']);
  assert.deepEqual(summaries.map(c => c.average), [null, 1150, null, null, null, 1150]);
  assert.deepEqual(summaries.map(c => c.total), [0, 10, 0, 30, 0, 20]);
  assert.equal(summaries[1].averageCount, 4);
  assert.equal(summaries[1].exactBands, 2);
  assert.equal(summaries[5].incomplete, true);
});

test('respects the whole time span and prefers co-acquired endpoints to an old interior snapshot', () => {
  const { cache, localStorage } = createStore();
  const entry = (power, rank, minutes, batchId) => ({
    requestedAt: new Date(Date.now() - minutes * 60000).toISOString(),
    requestPlan: { power }, batchId, kingdomList: [{ ...row, rank }],
  });
  const items = { 1000: entry(1000, 40, 6), 1100: entry(1100, 30, 3), 1200: entry(1200, 20, 0) };
  const summary = () => cache.analyzeRange([1000, 1200], [row.kingdomId]).charts[0];
  localStorage.setItem('cache', JSON.stringify({items}));
  assert.equal(summary().quality, 'mixed');
  assert.equal(summary().totalStatus, 'inconsistent');
  assert.equal(summary().average, null);
  items[1000] = entry(1000, 40, 1, 'both');
  items[1100] = entry(1100, 45, 40, 'old');
  items[1200] = entry(1200, 20, 0, 'both');
  localStorage.setItem('cache', JSON.stringify({items}));
  assert.equal(summary().total, 20);
  assert.equal(summary().totalStatus, 'exact');
  assert.equal(summary().exactBands, 0);
  assert.equal(summary().average, null);
});

test('a rejected batch leaves all snapshots untouched and a coherent batch is read once per warm chart', async () => {
  const { cache, localStorage } = createStore();
  const powers = Array.from({ length: 71 }, (_, i) => 1000 + i * 100);
  const snapshots = powers.map((power, i) => ({
    requestedAt: new Date().toISOString(), batchId: 'same', requestPlan: { power },
    kingdomList: [{...row, rank: Math.max(1, 42-i)}],
  }));
  localStorage.setItem('cache', JSON.stringify({items:{}}));
  const before = localStorage.getItem('cache');
  assert.equal(await cache.writeBatch([...snapshots, { ...snapshots[0], batchId: 'different' }]), false);
  assert.equal(localStorage.getItem('cache'), before);
  assert.equal(await cache.writeBatch(snapshots), true);
  const original = localStorage.getItem;
  let reads = 0;
  localStorage.getItem = () => { reads++; return original(); };
  const { charts } = cache.analyzeRange(powers, [row.kingdomId]);
  assert.equal(charts[0].total, 41);
  assert.equal(reads, 1);
});
