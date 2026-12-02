import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fetchGrid, parseGrid } from '../src/cre.js';

const html = await readFile(new URL('./fixtures/cre-page.html', import.meta.url), 'utf8');

test('parseGrid extracts the period and every price of the grid', () => {
  const grid = parseGrid(html);
  assert.equal(grid.period, '2026-12');
  assert.deepEqual(grid.heating.average, { ht: 0.12414, ttc: 0.16896 });
  assert.deepEqual(grid.cooking.average, { ht: 0.15129, ttc: 0.20155 });
  assert.deepEqual(grid.heating.subscription, { ht: 252.04, ttc: 360.79 });
  assert.deepEqual(grid.cooking.subscription, { ht: 112.84, ttc: 152.46 });
  assert.deepEqual(grid.heating.low, { ht: 0.11612, ttc: 0.15934 });
  assert.deepEqual(grid.cooking.high, { ht: 0.1594, ttc: 0.21127 });
  assert.deepEqual(grid.mean, { ht: 150.67, ttc: 206.26 });
});

test('parseGrid refuses a page that is not the grid', () => {
  assert.throws(() => parseGrid('<html>Not found</html>'), /grid title not found/);
  assert.throws(
    () => parseGrid('<p>Grille du prix repère de vente du gaz pour mars 2027 sur la zone</p>'),
    /not found/,
  );
});

test('fetchGrid parses the response and reports an HTTP error', async () => {
  const ok = async () => ({ ok: true, text: async () => html });
  assert.equal((await fetchGrid(ok)).period, '2026-12');
  await assert.rejects(
    fetchGrid(async () => ({ ok: false, status: 503 })),
    /HTTP 503/,
  );
});
