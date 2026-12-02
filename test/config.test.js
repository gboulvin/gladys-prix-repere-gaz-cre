import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces strings and falls back on invalid values', () => {
  assert.equal(normalizeConfig({ refresh_hours: '12' }).refresh_hours, 12);
  assert.equal(normalizeConfig({ refresh_hours: 'abc' }).refresh_hours, 6);
  assert.equal(normalizeConfig({ annual_consumption: -5 }).annual_consumption, 12000);
});
