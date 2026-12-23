import test from 'node:test';
import assert from 'node:assert/strict';
import { appVersion, isNewerBuild, hasTypedText } from '../lib/app-version.mjs';

test('the build version comes from the commit on Vercel, and is local elsewhere', () => {
  assert.equal(appVersion({ VERCEL_GIT_COMMIT_SHA: 'abc123' }), 'abc123');
  assert.equal(appVersion({}), 'local');
});

test('only a different real build counts as newer', () => {
  assert.equal(isNewerBuild('abc', 'def'), true);
  assert.equal(isNewerBuild('abc', 'abc'), false);
  assert.equal(isNewerBuild('local', 'def'), false);
  assert.equal(isNewerBuild('abc', 'local'), false);
  assert.equal(isNewerBuild('abc', undefined), false);
});

test('typed text in a form blocks the reload; empty or hidden fields do not', () => {
  const doc = (els) => ({ querySelectorAll: () => els });
  const field = (type, value, defaultValue = '') => ({ getAttribute: () => type, value, defaultValue });
  assert.equal(hasTypedText(doc([])), false);
  assert.equal(hasTypedText(doc([field('text', ''), field('hidden', 'x')])), false);
  assert.equal(hasTypedText(doc([field('email', 'me@example.com')])), true);
  assert.equal(hasTypedText(doc([field(null, 'hello')])), true);
  assert.equal(hasTypedText(doc([field('checkbox', 'on')])), false);
});
