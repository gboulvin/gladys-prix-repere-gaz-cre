import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, SCENE_TRIGGER_KEYS } from '../src/devices/index.js';
import { gasPrice, refresh, resetCache, NEW_PRICE_TRIGGER } from '../src/devices/gasPrice.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { parseGrid } from '../src/cre.js';

const html = await readFile(new URL('./fixtures/cre-page.html', import.meta.url), 'utf8');
const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();

let calls;
const page = (text) => async () => {
  calls += 1;
  return { ok: true, text: async () => text };
};
const nextMonth = html
  .replace('décembre', 'janvier')
  .replace('d&eacute;cembre 2026', 'janvier 2027');

beforeEach(async () => {
  calls = 0;
  resetCache();
  process.env.DATA_DIR = await mkdtemp(path.join(tmpdir(), 'cre-'));
});

test('Gladys accepts the discovery payload, every feature carries its columns', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  for (const feature of devices[0].features) {
    assert.ok(feature.name && Number.isFinite(feature.min) && feature.min <= feature.max);
    assert.equal(feature.read_only, true);
    assert.equal(feature.has_feedback, false);
  }
});

test('refresh publishes every sensor, and the first run fires no trigger', async () => {
  const gladys = createFakeGladys();
  const grid = await refresh(gladys, config, { fetchImpl: page(html) });
  assert.equal(grid.period, '2026-12');
  assert.equal(gladys.fake.states.length, devicesFeatureCount(gladys));
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

const devicesFeatureCount = (gladys) => buildDiscoveredDevices(gladys, config)[0].features.length;

test('a new month fires new_price once, with the declared data only', async () => {
  const gladys = createFakeGladys();
  await refresh(gladys, config, { fetchImpl: page(html) });
  await refresh(gladys, config, { force: true, fetchImpl: page(html) });
  assert.equal(gladys.fake.sceneEvents.length, 0, 'same month: no event');

  await refresh(gladys, config, { force: true, fetchImpl: page(nextMonth) });
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, NEW_PRICE_TRIGGER);
  assert.equal(data.period, '2027-01');
  const trigger = manifest.scene_triggers.find((t) => t.key === key);
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const name of Object.keys(data)) assert.ok(declared.includes(name), name);
  assert.equal(data.device, gasPrice.deviceExternalId(gladys));
  assert.deepEqual(SCENE_TRIGGER_KEYS, [NEW_PRICE_TRIGGER]);
});

test('the page is downloaded at most every refresh_hours', async () => {
  const gladys = createFakeGladys();
  assert.ok(await refresh(gladys, config, { fetchImpl: page(html) }));
  assert.equal(await refresh(gladys, config, { fetchImpl: page(html) }), null);
  assert.equal(calls, 1);
});

test('a failed download throws and publishes nothing', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(
    refresh(gladys, config, { fetchImpl: async () => ({ ok: false, status: 500 }) }),
    /HTTP 500/,
  );
  assert.equal(gladys.fake.states.length, 0);
});

test('parseGrid of the fixture matches what the device publishes', () => {
  assert.equal(parseGrid(html).heating.average.ttc, 0.16896);
});

test('refresh_price returns exactly the declared outputs', async (t) => {
  const gladys = createFakeGladys();
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => html }));
  const outputs = await SCENE_ACTIONS.refresh_price(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { period: '2026-12', heating_price: 0.16896, cooking_price: 0.20155 });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'refresh_price')
    .outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(outputs), declared);
});

test('the test_cre action answers in four languages', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => html }));
  const message = await gasPrice.actions.test_cre(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.match(message[lang], /2026-12/);
});
