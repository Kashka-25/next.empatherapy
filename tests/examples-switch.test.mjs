import test from 'node:test';
import assert from 'node:assert/strict';
import { publicContent, examplesVisible } from '../lib/content-store.mjs';

test('the fictional examples are hidden by default, and show only when switched on for a demonstration', async () => {
  assert.equal(examplesVisible({}), false);
  assert.equal(examplesVisible({ EMPATHERAPY_EXAMPLES: 'on' }), true);
  const { alchemists } = await publicContent(null, { EMPATHERAPY_EXAMPLES: 'on' });
  assert.ok(alchemists.filter((a) => a.demo).length >= 6);
  assert.ok(alchemists.some((a) => a.slug === 'cassidy-dugan'));
});

test('by default every example is hidden and the real profile stays', async () => {
  assert.equal(examplesVisible({ EMPATHERAPY_EXAMPLES: 'off' }), false);
  const { alchemists } = await publicContent(null, {});
  assert.deepEqual(alchemists.filter((a) => a.demo).length, 0, 'no fictional person is reachable by the public');
  assert.ok(alchemists.some((a) => a.slug === 'cassidy-dugan'), 'the founding profile stays');
  assert.ok(alchemists.length >= 1);
});

test('only the exact word "on" shows them (a typo never puts fictional people back in front of the public)', async () => {
  for (const v of ['ON', 'true', 'yes', '1', '', 'off']) assert.equal(examplesVisible({ EMPATHERAPY_EXAMPLES: v }), false, v);
});
