import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { GAS_PRICE_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { resetCache } from '../src/devices/gasPrice.js';
import { normalizeConfig } from '../src/config.js';

const html = await readFile(new URL('./fixtures/cre-page.html', import.meta.url), 'utf8');
const widget = WIDGETS[GAS_PRICE_WIDGET];
const config = normalizeConfig();
const gladys = createFakeGladys();

beforeEach(() => {
  resetCache();
  process.env.DATA_DIR = '/nonexistent-readonly/cre';
});

const get = () => widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the widget content is valid and shows the grid', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => html }));
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  const items = content.components.find((c) => c.type === 'status').items;
  assert.ok(items.some((item) => item.value === '2026-12'));
});

test('the widget degrades to a valid "unavailable" content when the CRE is down', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('the refresh button is handled and answers a short toast', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => html }));
  const button = (await get()).components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  assert.ok(message.en && message.en.length <= 200);
});

test('an unknown widget action fails', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'x', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
