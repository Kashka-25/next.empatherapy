import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SERVICE_PROVIDERS, PRIVACY_UPDATED, CONTACT_EMAIL } from '../lib/privacy-info.mjs';

const page = readFileSync(new URL('../app/privacy/page.jsx', import.meta.url), 'utf8');

test('every service provider names what it does and where it is, honestly', () => {
  assert.ok(SERVICE_PROVIDERS.length >= 3);
  for (const p of SERVICE_PROVIDERS) {
    assert.ok(p.name && p.purpose && p.where, `${p.name} is complete`);
    assert.ok(!/australia only|only in australia/i.test(p.where), 'no false claim of staying in one country');
  }
  const names = SERVICE_PROVIDERS.map((p) => p.name);
  for (const n of ['Supabase', 'Resend', 'Vercel']) assert.ok(names.includes(n), `${n} is listed`);
});

test('the page does not hard-code a provider or a country: those live in one data file', () => {
  for (const word of ['Supabase', 'Resend', 'Vercel', 'Singapore', 'Ireland']) assert.ok(!page.includes(word) || /DevNote/.test(page.slice(page.indexOf(word) - 600, page.indexOf(word))), `${word} should come from lib/privacy-info.mjs`);
  assert.match(page, /SERVICE_PROVIDERS/);
});

test('the notice works for people in Australia, the UK and EU, and elsewhere', () => {
  assert.match(page, /Privacy Act 1988/);
  assert.match(page, /GDPR/);
  assert.match(page, /wherever you live/i);
  assert.match(page, /within 30 days/);
  assert.match(page, /Office of the Australian Information Commissioner/);
  assert.match(page, /data protection authority/);
  assert.match(page, /other than the one you live in/, 'says plainly that information can be handled in other countries');
});

test('it keeps one contact, a date, and crisis signposting that is not Australia-only', () => {
  assert.match(CONTACT_EMAIL, /@empatherapy\.co$/);
  assert.match(PRIVACY_UPDATED, /\d{4}/);
  assert.match(page, /Last updated/);
  for (const n of ['000', '112', '999', '911', '13 11 14']) assert.ok(page.includes(n), `${n} is in the emergency line`);
  assert.match(page, /findahelpline\.com/);
  assert.match(page, /not crisis care/);
});
