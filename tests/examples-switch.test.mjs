import test from 'node:test';
import assert from 'node:assert/strict';
import { publicContent, examplesVisible } from '../lib/content-store.mjs';

test('the fictional examples show by default, so nothing changes until the setting is used', async () => {
  assert.equal(examplesVisible({}), true);
  assert.equal(examplesVisible({ EMPATHERAPY_EXAMPLES: 'on' }), true);
  const { alchemists } = await publicContent(null, {});
  assert.ok(alchemists.filter((a) => a.demo).length >= 6);
  assert.ok(alchemists.some((a) => a.slug === 'cassidy-dugan'));
});

test('EMPATHERAPY_EXAMPLES=off hides every example and keeps the real profile', async () => {
  assert.equal(examplesVisible({ EMPATHERAPY_EXAMPLES: 'off' }), false);
  const { alchemists } = await publicContent(null, { EMPATHERAPY_EXAMPLES: 'off' });
  assert.deepEqual(alchemists.filter((a) => a.demo).length, 0, 'no fictional person is reachable by the public');
  assert.ok(alchemists.some((a) => a.slug === 'cassidy-dugan'), 'the founding profile stays');
  assert.ok(alchemists.length >= 1);
});

test('only the exact word "off" hides them (a typo does not hide real content by surprise)', async () => {
  for (const v of ['OFF', 'false', 'no', '0', '']) assert.equal(examplesVisible({ EMPATHERAPY_EXAMPLES: v }), true, v);
});
