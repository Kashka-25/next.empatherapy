import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookupEntries, searchModalities } from '../lib/modality-search.mjs';
import { modalities } from '../data/modalities.mjs';
import { alchemists } from '../data/alchemists.mjs';

const entries = lookupEntries(modalities, alchemists);

test('every published modality is in the look-up', () => {
  assert.equal(entries.length, modalities.filter((m) => m.publication_status === 'published').length);
});

test('a name finds its modality first, whatever the case or accents', () => {
  assert.equal(searchModalities(entries, 'breath')[0].slug, 'breathwork');
  assert.equal(searchModalities(entries, 'REIKI')[0].slug, 'reiki-energy-work');
  assert.equal(searchModalities(entries, 'shadow')[0].slug, 'internal-family-systems');
});

test('nothing typed shows nothing, and a word that fits nothing finds nothing', () => {
  assert.deepEqual(searchModalities(entries, '   '), []);
  assert.deepEqual(searchModalities(entries, 'zzzqqq'), []);
});

test('each result lists only published Alchemists who offer it, with public details only', () => {
  for (const e of entries) {
    for (const a of e.alchemists) {
      const full = alchemists.find((x) => x.id === a.id);
      assert.equal(full.publication_status, 'published');
      assert.ok(full.modalities.some((m) => m.slug === e.slug && m.basis !== 'interest'));
      assert.deepEqual(Object.keys(a).sort(), ['demo', 'id', 'initials', 'motif', 'name', 'online', 'palette', 'photo', 'places', 'slug', 'title']);
    }
  }
});

test('one or two letters only match names, so the list stays short', () => {
  for (const r of searchModalities(entries, 's')) assert.ok(r.name.toLowerCase().split(' ').some((w) => w.includes('s')));
});

test('a feeling finds practices people explore it for', () => {
  assert.ok(searchModalities(entries, 'stress').length > 0);
});

import { createMemoryDriver } from '../lib/store/index.mjs';
import { validateSuggestion, submitSuggestion, listSuggestions, SUGGESTIONS } from '../lib/modality-suggestions.mjs';
import { findExpired, purgeExpired } from '../lib/retention.mjs';

test('a suggestion needs a name and keeps only the name and note', async () => {
  assert.equal(validateSuggestion({ name: ' ' }).valid, false);
  assert.equal(validateSuggestion({ name: 'x'.repeat(81) }).valid, false);
  assert.equal(validateSuggestion({ name: 'Qigong', note: 'n'.repeat(601) }).valid, false);
  const store = createMemoryDriver();
  const r = await submitSuggestion(store, { name: '  Qigong <b>', note: 'Gentle moving meditation', email: 'a@b.co' });
  assert.ok(r.ok);
  const [saved] = await listSuggestions(store);
  assert.equal(saved.name, 'Qigong b');
  assert.equal(saved.note, 'Gentle moving meditation');
  assert.equal(saved.email, undefined);
});

test('no storage means no suggestions are taken', async () => {
  assert.equal((await submitSuggestion(null, { name: 'Qigong' })).ok, false);
});

test('suggested practices are deleted after 12 months', async () => {
  const store = createMemoryDriver();
  const day = 24 * 60 * 60 * 1000, now = Date.parse('2027-06-01T00:00:00Z');
  await store.put(SUGGESTIONS, { id: 'old', name: 'A' }, new Date(now - 366 * day).toISOString());
  await store.put(SUGGESTIONS, { id: 'new', name: 'B' }, new Date(now - 10 * day).toISOString());
  assert.deepEqual((await findExpired(store, now)).suggestions.map((s) => s.id), ['old']);
  assert.equal((await purgeExpired(store, now)).suggestions, 1);
});
