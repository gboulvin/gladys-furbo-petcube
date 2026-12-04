import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, isConfigured, normalizeConfig } from '../src/config.js';

test('normalizeConfig applies the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces, trims and clamps', () => {
  const config = normalizeConfig({
    provider: 'petcube',
    email: ' a@b.c ',
    api_base_url: 'https://x.test/api//',
    poll_frequency: '10',
  });
  assert.equal(config.provider, 'petcube');
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.api_base_url, 'https://x.test/api');
  assert.equal(config.poll_frequency, 60);
  assert.equal(normalizeConfig({ provider: 'other' }).provider, 'furbo');
});

test('isConfigured needs an account and an HTTPS address', () => {
  const ok = { email: 'a@b.c', password: 'p', api_base_url: 'https://x.test' };
  assert.equal(isConfigured(normalizeConfig(ok)), true);
  assert.equal(isConfigured(normalizeConfig({ ...ok, api_base_url: 'http://x.test' })), false);
  assert.equal(isConfigured(normalizeConfig({ ...ok, password: '' })), false);
});
