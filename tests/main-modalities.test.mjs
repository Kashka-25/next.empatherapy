// Up to three main practices beside an Alchemist's photo on the homepage (Cassidy, 29 Dec 2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { alchemists } from '../data/alchemists.mjs';
import { modalities } from '../data/modalities.mjs';
import { alchemistToForm, validateAlchemist } from '../lib/admin-content.mjs';
import { mainModalitiesOf, photoPractices } from '../lib/content.mjs';

const ctx = { alchemists, modalities };
const cassidy = alchemists.find((a) => a.slug === 'cassidy-dugan');
const offered = cassidy.modalities.filter((m) => m.basis !== 'interest').map((m) => m.slug);

test('with none chosen, the first three practices they offer are shown', () => {
  assert.deepEqual(mainModalitiesOf(cassidy, modalities).map((m) => m.slug), offered.slice(0, 3));
});

test('chosen main practices are saved and shown in the chosen order', () => {
  const form = { ...alchemistToForm(cassidy), main_modality_1: offered[4], main_modality_2: offered[1], main_modality_3: '' };
  const r = validateAlchemist(form, cassidy, ctx);
  assert.deepEqual(r.errors, {});
  assert.deepEqual(r.record.main_modalities, [offered[4], offered[1]]);
  assert.deepEqual(mainModalitiesOf(r.record, modalities).map((m) => m.slug), [offered[4], offered[1]]);
  assert.deepEqual(alchemistToForm(r.record).main_modality_1, offered[4]);
});

test('clearing all three removes the choice', () => {
  const r = validateAlchemist({ ...alchemistToForm({ ...cassidy, main_modalities: [offered[2]] }), main_modality_1: '' }, { ...cassidy, main_modalities: [offered[2]] }, ctx);
  assert.deepEqual(r.errors, {});
  assert.equal('main_modalities' in r.record, false);
});

test('a main practice must be one they offer, and chosen once', () => {
  const notOffered = modalities.find((m) => !cassidy.modalities.some((x) => x.slug === m.slug)).slug;
  const r = validateAlchemist({ ...alchemistToForm(cassidy), main_modality_1: notOffered }, cassidy, ctx);
  assert.ok(r.errors.main_modality_1);
  const d = validateAlchemist({ ...alchemistToForm(cassidy), main_modality_1: offered[0], main_modality_2: offered[0] }, cassidy, ctx);
  assert.ok(d.errors.main_modality_2);
});

test('a chosen practice they no longer offer is skipped on the homepage', () => {
  const a = { ...cassidy, main_modalities: ['no-such-practice', offered[3]] };
  assert.deepEqual(mainModalitiesOf(a, modalities).map((m) => m.slug), [offered[3]]);
});

test('two main practices show, and "+ more" starts with the third, then the rest', () => {
  const a = { ...cassidy, main_modalities: [offered[4], offered[1], offered[3]] };
  const { shown, more } = photoPractices(a, modalities);
  assert.deepEqual(shown.map((m) => m.slug), [offered[4], offered[1]]);
  assert.equal(more[0].slug, offered[3]);
  assert.equal(shown.length + more.length, offered.filter((s) => modalities.some((m) => m.slug === s)).length);
  assert.equal(new Set([...shown, ...more].map((m) => m.slug)).size, shown.length + more.length);
});
