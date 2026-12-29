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
      assert.deepEqual(Object.keys(a).sort(), ['demo', 'id', 'initials', 'motif', 'name', 'palette', 'photo', 'slug', 'title']);
    }
  }
});

test('one or two letters only match names, so the list stays short', () => {
  for (const r of searchModalities(entries, 's')) assert.ok(r.name.toLowerCase().split(' ').some((w) => w.includes('s')));
});

test('a feeling finds practices people explore it for', () => {
  assert.ok(searchModalities(entries, 'stress').length > 0);
});
