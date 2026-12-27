import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryDriver } from '../lib/store/index.mjs';
import {
  validateReview, displayName, submitReview, publicReviews, moderateReview, listReviews, setReviewsOn, renewReviewLink,
  getReviewSettings, linkOpen, reviewLink, removeProfileReviews, mentionsHealthResults, MAX_WAITING, HIDE_REASONS,
} from '../lib/reviews.mjs';
import { reviewWaitingEmail, founderReviewEmail, notifyReview } from '../lib/notify.mjs';
import { findExpired, purgeExpired } from '../lib/retention.mjs';

const live = { id: 'alch-sam', slug: 'sam-example', name: 'Sam Example', demo: false, publication_status: 'published', verification_status: 'verified', enquiry_email: 'sam@alchemist.test' };
const good = { name: 'Jo River', text: 'The session felt calm and unhurried, and I left feeling heard.', shown_as: 'first', past_client: true, consent: true };

async function openFor(store, a = live) { const s = await setReviewsOn(store, a.id, true); return s.token; }

test('validation: words, a private name, a choice of name, and both ticks', () => {
  assert.equal(validateReview(good).valid, true);
  const bad = validateReview({ name: '', text: 'short', shown_as: 'nickname', past_client: 'true', consent: false });
  assert.deepEqual(Object.keys(bad.errors).sort(), ['consent', 'name', 'past_client', 'shown_as', 'text']);
  assert.ok(validateReview({ ...good, text: `${good.text} https://spam.test` }).errors.text, 'links are left out');
  assert.ok(!validateReview({ ...good, text: `${good.text}<script>` }).data.text.includes('<'));
});

test('the reviewer chooses how their name shows, and the full name is never public', () => {
  assert.equal(displayName('Jo River', 'first'), 'Jo');
  assert.equal(displayName('jo river', 'initials'), 'J. R.');
  assert.equal(displayName('Jo River', 'none'), 'A past client');
});

test('reviews are off until switched on, and only the private link opens the form', async () => {
  const store = createMemoryDriver();
  assert.equal((await getReviewSettings(store, live.id)).on, false);
  assert.equal(await linkOpen(store, live, 'anything'), false);
  const token = await openFor(store);
  assert.ok(token.length >= 20);
  assert.equal(await linkOpen(store, live, token), true);
  assert.equal(await linkOpen(store, live, 'wrong'), false);
  assert.equal(await linkOpen(store, { ...live, demo: true }, token), false, 'never for an example profile');
  assert.equal(await linkOpen(store, { ...live, publication_status: 'draft' }, token), false);
  const fresh = (await renewReviewLink(store, live.id)).token;
  assert.notEqual(fresh, token);
  assert.equal(await linkOpen(store, live, token), false, 'the old link stops working');
  await setReviewsOn(store, live.id, false);
  assert.equal(await linkOpen(store, live, fresh), false, 'turning off closes the link');
  assert.equal((await setReviewsOn(store, live.id, true)).token, fresh, 'turning back on keeps the same link');
  assert.equal(reviewLink('https://empatherapy.co/', 'sam-example', 'abc'), 'https://empatherapy.co/alchemists/sam-example/review?k=abc');
});

test('a review waits to be read, keeps only what was asked, and shows only once someone chooses Show', async () => {
  const store = createMemoryDriver();
  const k = await openFor(store);
  assert.equal((await submitReview(store, live, { ...good, k: 'nope' })).reason, 'unavailable');
  const r = await submitReview(store, live, { ...good, k, ip: '1.2.3.4', email: 'jo@x.test' }, new Date('2026-12-27T00:00:00Z'));
  assert.equal(r.ok, true);
  assert.deepEqual(Object.keys(r.record).sort(), ['alchemist_id', 'alchemist_name', 'consent_at', 'created_at', 'display', 'health_flag', 'id', 'name', 'shown_as', 'status', 'support_flag', 'text', 'updated_at']);
  assert.equal(r.record.status, 'waiting');
  assert.deepEqual(await publicReviews(store, live.id), [], 'nothing shows before it is read');
  assert.equal((await moderateReview(store, r.record.id, { action: 'show' }, { name: 'Sam' })).ok, true);
  const shown = await publicReviews(store, live.id);
  assert.equal(shown.length, 1);
  assert.deepEqual(Object.keys(shown[0]).sort(), ['at', 'display', 'id', 'text']);
  assert.ok(!JSON.stringify(shown).includes('River'), 'the private name is never public');
  await setReviewsOn(store, live.id, false);
  assert.deepEqual(await publicReviews(store, live.id), [], 'turning reviews off hides them all');
});

test('hiding needs one of the listed reasons, and the words are never changed', async () => {
  const store = createMemoryDriver();
  const k = await openFor(store);
  const { record } = await submitReview(store, live, { ...good, k });
  assert.equal((await moderateReview(store, record.id, { action: 'hide' })).reason, 'need_reason');
  assert.equal((await moderateReview(store, record.id, { action: 'hide', reason: 'too negative' })).reason, 'need_reason');
  const h = await moderateReview(store, record.id, { action: 'hide', reason: 'private_details', text: 'changed' });
  assert.equal(h.record.status, 'hidden');
  assert.equal(h.record.text, good.text);
  assert.ok(Object.keys(HIDE_REASONS).every((k2) => !/negative|bad|low/i.test(k2)));
});

test('health results and hard times are flagged for the person reading, never blocked', async () => {
  const store = createMemoryDriver();
  const k = await openFor(store);
  assert.equal(mentionsHealthResults('Sam cured my anxiety in one session'), true);
  assert.equal(mentionsHealthResults('I felt calmer and more like myself'), false);
  const r = await submitReview(store, live, { ...good, k, text: 'Honestly Sam cured my anxiety, I no longer need my medication.' });
  assert.equal(r.ok, true); assert.equal(r.record.health_flag, true);
  const s = await submitReview(store, live, { ...good, k, text: 'Some days I do not want to be here anymore, and Sam was so gentle with that.' });
  assert.equal(s.support, true);
});

test('a leaked link cannot flood the list', async () => {
  const store = createMemoryDriver();
  const k = await openFor(store);
  for (let i = 0; i < MAX_WAITING; i += 1) await store.put('reviews', { alchemist_id: live.id, status: 'waiting', text: 'x' });
  assert.equal((await submitReview(store, live, { ...good, k })).reason, 'full');
});

test('hidden reviews are cleaned up after 90 days; shown ones stay; deleting a profile removes them', async () => {
  const store = createMemoryDriver();
  const k = await openFor(store);
  const a = (await submitReview(store, live, { ...good, k })).record;
  const b = (await submitReview(store, live, { ...good, k })).record;
  await moderateReview(store, a.id, { action: 'hide', reason: 'not_genuine' }, {}, new Date('2026-01-01T00:00:00Z'));
  await moderateReview(store, b.id, { action: 'show' }, {}, new Date('2026-01-01T00:00:00Z'));
  const later = Date.parse('2026-06-01T00:00:00Z');
  assert.deepEqual((await findExpired(store, later)).reviews.map((r) => r.id), [a.id]);
  assert.equal((await purgeExpired(store, later)).reviews, 1);
  assert.equal((await listReviews(store)).length, 1);
  await removeProfileReviews(store, live.id);
  assert.equal((await listReviews(store)).length, 0);
  assert.equal((await getReviewSettings(store, live.id)).token, '');
});

test('emails say a review is waiting, without the review or who wrote it', async () => {
  const review = { id: 'r1', name: 'Jo River', text: 'Lovely and calm, thank you so much.', support_flag: false };
  const env = { SITE_URL: 'https://empatherapy.co', ADMIN_NOTIFY_EMAIL: 'team@empatherapy.test' };
  const toAlchemist = reviewWaitingEmail(review, live, env, { portal: true });
  assert.equal(toAlchemist.to, live.enquiry_email);
  assert.ok(toAlchemist.text.includes('/admin/portal/reviews'));
  for (const m of [toAlchemist, founderReviewEmail(review, live, env)]) {
    assert.ok(!m.text.includes('Jo River') && !m.text.includes('Lovely and calm'));
  }
  const sent = [];
  const fetchImpl = async (_u, init) => { sent.push(JSON.parse(init.body)); return { ok: true, status: 200, text: async () => '{}', json: async () => ({}) }; };
  const out = await notifyReview(review, { ...live, enquiry_email: 'team@empatherapy.test' }, { ...env, EMPATHERAPY_MAIL: 'resend', RESEND_API_KEY: 're_test_key_123456789', MAIL_FROM: 'Empatherapy <hello@empatherapy.co>' }, fetchImpl);
  assert.equal(out.founder, false, 'not told twice when it is the same inbox');
});
