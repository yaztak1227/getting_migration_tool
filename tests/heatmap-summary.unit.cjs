const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const window = {};
vm.runInNewContext(fs.readFileSync(require.resolve('../heatmap.js'), 'utf8'), { window });
const Heatmap = window.MigrationHeatmap;

const rows = [
  { kingdomId: 1, counts: [20, 0, 20], total: 0, totalStatus: 'inconsistent', quality: 'inverted' },
  { kingdomId: 2, counts: [0, 0, 0], total: 30, totalStatus: 'exact', quality: 'missing' },
  { kingdomId: 3, counts: [0, 0, 0], total: 0, totalStatus: 'exact', quality: 'ok' },
  { kingdomId: 4, counts: [0, 0, 0], total: 0, totalStatus: 'unavailable', quality: 'expired' },
  { kingdomId: 5, counts: [0, 5, 0], total: 5, totalStatus: 'minimum', incomplete: true, quality: 'missing' },
];

test('total order uses endpoints, keeps exact zero and puts unavailable totals last in both directions', () => {
  const ids = sort => Array.from(Heatmap.orderedCharts(rows, sort), row => row.kingdomId);
  assert.deepEqual(ids('total-asc'), [3, 5, 2, 1, 4]);
  assert.deepEqual(ids('total-desc'), [2, 5, 3, 1, 4]);
  assert.deepEqual(rows.map(row => Heatmap.totalText(row)), ['Unavailable', '30', '0', 'Unavailable', '≥5*']);
});

test('both heatmap export layouts preserve the full-range summary and data issues across pages', () => {
  const snapshot = { labels: ['A', 'B', 'C'], charts: rows };
  for (const layout of ['heatmap-h', 'heatmap-v']) {
    const pages = Heatmap.pages(snapshot, layout, { rowsPerImage: 2, columnsPerImage: 2, sort: 'total-desc' });
    assert.equal(pages.length, 3);
    const charts = Array.from(pages).flatMap(page => page.charts);
    assert.deepEqual(charts.map(row => Heatmap.totalText(row)), ['30', '≥5*', '0', 'Unavailable', 'Unavailable']);
    assert.deepEqual(charts.map(row => row.quality), ['missing', 'missing', 'ok', 'inverted', 'expired']);
  }
});
