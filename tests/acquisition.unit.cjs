const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { proxyMigration } = require('../migration-proxy.cjs');
const { handler } = require('../lambda-work/lambda-handler.js');

const row = { kingdom_id: 42, rank: 0, num: 1, status: 2 };
const data = { code: 0, data: [row] };
const config = {
  api: { url: '/api/migration', method: 'POST', defaults: { num: 90, status: 0, order: 1 } },
  maxSnapshotSpanMs: 300000,
};

function makeApi(axios = async () => ({ data })) {
  const source = fs.readFileSync(require.resolve('../app.js'), 'utf8');
  const code = source.slice(source.indexOf('  class MigrationApi {'), source.indexOf('  class OcrManager {'));
  const Api = vm.runInNewContext(code + '\nMigrationApi', {
    window: { axios, location: { protocol: 'http:' } }, setTimeout, clearTimeout,
  });
  return new Api(config, key => key);
}

test('rejects malformed envelopes, invalid fields and duplicates before normalizing', () => {
  const api = makeApi();
  for (const invalid of [null, '<html>', {}, { code: null, data: [row] }, { code: 0, data: {} }, { code: 0, data: [] }]) {
    assert.throws(() => api.validateResponse(invalid), /fetchInvalidResponse/);
  }
  for (const field of [
    { kingdom_id: 0 }, { rank: '' }, { rank: 51 }, { rank: false }, { rank: null },
    { status: -1 }, { status: undefined }, { num: 91 }, { num: 2.1 },
  ]) {
    assert.throws(() => api.validateResponse({ code: 0, data: [{ ...row, ...field }] }), /fetchInvalidKingdom/);
  }
  assert.throws(() => api.validateResponse({ code: 0, data: [row, { ...row, kingdom_id: '42' }] }), /fetchInvalidKingdom/);
  assert.deepEqual({ ...api.validateResponse(data)[0] }, { kingdomId: 42, rank: 0, num: 1, status: 2 });
});

test('rejects sudden drops and mismatched kingdom IDs within a batch', async () => {
  const api = makeApi();
  const signal = new AbortController().signal;
  const batch = { batchId: 'a', powers: [1000], snapshots: [] };
  await assert.rejects(api.collect(batch, [{ kingdomList: [row, row] }], signal, () => {}), /fetchKingdomDrop/);
  assert.equal(batch.snapshots.length, 0);
  batch.powers.push(1100);
  batch.snapshots.push({ kingdomList: [{ kingdomId: 99 }], requestedAt: new Date().toISOString() });
  await assert.rejects(api.collect(batch, [], signal, () => {}), /fetchKingdomDrop/);
  assert.equal(batch.snapshots.length, 1);
});

test('limits transient retries and honors Retry-After without retrying business errors', async () => {
  const retries = [];
  const waits = [];
  const signal = new AbortController().signal;
  const api = makeApi(async request => {
    assert.equal(request.timeout, 20000);
    assert.equal(request.signal, signal);
    throw Object.assign(new Error('Unavailable'), { response: { status: 429, headers: { 'retry-after': '5' } } });
  });
  api.wait = ms => waits.push(ms);
  await assert.rejects(api.fetchKingdomList(2400, signal, attempt => retries.push(attempt)), /Unavailable/);
  assert.deepEqual(retries, [1, 2]);
  assert.equal(waits.length, 3);
  assert.ok(waits.slice(1).every(ms => ms > 4900 && ms <= 5000));
  const rejected = makeApi(async () => ({ data: { code: 1001, msg: 'Invalid power' } }));
  await assert.rejects(rejected.fetchKingdomList(2400, signal, assert.fail), /Invalid power/);
});

test('cancelling a pending delay never issues the request', async () => {
  const api = makeApi(assert.fail);
  api.nextRequestAt = Date.now() + 30000;
  const controller = new AbortController();
  const pending = api.fetchKingdomList(2400, controller.signal, assert.fail);
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});

test('shared proxy checks request parameters and sends only the four form fields', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://lordsmobile.igg.com/project/game_tool/ajax.php?action=get_migration_scroll&lang=ja');
    assert.equal(options.method, 'POST');
    assert.ok(options.signal instanceof AbortSignal);
    assert.deepEqual(Object.fromEntries(options.body), { power: '2400', num: '90', status: '0', order: '1' });
    return new Response(JSON.stringify(data), { status: 200 });
  });
  for (const invalid of [{}, null, { power: true }, { power: 1.2 }, { power: 2400, num: 0 },
    { power: 2400, status: -1 }, { power: 2400, order: 3 }]) {
    assert.equal((await proxyMigration(invalid)).statusCode, 400);
  }
  assert.equal(fetch.mock.callCount(), 0);
  const result = await proxyMigration({ power: 2400, extra: 1 });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), data);
  assert.equal(fetch.mock.callCount(), 1);
});

test('Lambda uses shared validation and passes through the upstream retry delay', async t => {
  const event = { rawPath: '/api/migration', httpMethod: 'POST' };
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('busy', {
    status: 429, headers: { 'Retry-After': '2' },
  }));
  for (const body of ['{', '{}', '{"power":0}']) {
    assert.equal((await handler({ ...event, body })).statusCode, 400);
  }
  assert.equal(fetch.mock.callCount(), 0);
  const response = await handler({ ...event, body: '{"power":2400}' });
  assert.equal(response.statusCode, 429);
  assert.equal(response.headers['retry-after'], '2');
});
