/**
 * Reviews (Cassidy, 27 Dec 2026: "let's get reviews up and running so i can ask for some past clients to leave me reviews").
 * Storage-agnostic (takes a store), like enquiries.
 *
 * How it works
 *   - Each Alchemist turns reviews on for their own profile (off until they do), in their space or by the team.
 *   - They get a private review link to send to past clients. The public profile has no "leave a review" button, so
 *     only people they invited can write one. Renewing the link stops the old one.
 *   - A review waits until the Alchemist or the team reads it and presses Show. Nobody can edit a review.
 *   - A review is only held back for a reason from HIDE_REASONS, never for being less than glowing. This follows the
 *     ACCC's guidance on online reviews: don't suppress genuine negative reviews, don't edit them, publish the policy.
 *   - Words only: no stars or scores.
 *
 * Privacy
 *   - The reviewer gives their name so the Alchemist knows who wrote it. It is never shown. The reviewer chooses what
 *     shows: their first name, their initials, or no name at all ("A past client").
 *   - No email, address or device details are kept. Spam protection keeps only a hashed address for two days.
 *   - Hidden reviews are deleted 90 days after they were hidden (lib/retention.mjs). Shown reviews stay until the
 *     reviewer asks for them to be taken down, or the profile is deleted.
 *
 * Wellness care
 *   - The form asks people to describe their experience of working together, not health results, because words like
 *     "cured my anxiety" read as a health claim. Such words are flagged for the person checking it (HEALTH_WORDS).
 *   - Words that suggest someone is struggling are flagged too, and the reviewer is shown support information.
 *   - AHPRA's advertising rules ban testimonials for registered health practitioners (psychologists and the like), so a
 *     registered practitioner should leave reviews off. That is why reviews are off until switched on.
 */
import { randomBytes } from 'node:crypto';
import { clean } from './validation.mjs';
import { detectCrisis, ELIGIBLE_STATUSES } from './matching/index.mjs';

export const REVIEWS = 'reviews';
export const REVIEW_SETTINGS = 'review_settings';
export * from './review-rules.mjs';
import { validateReview, displayName, mentionsHealthResults, HIDE_REASONS, MAX_WAITING } from './review-rules.mjs';

/* ---------- each Alchemist's switch and private link ---------- */

const newToken = () => randomBytes(16).toString('base64url');

export async function getReviewSettings(store, alchemistId) {
  const rec = store ? await store.get(REVIEW_SETTINGS, String(alchemistId)) : null;
  return { on: rec?.on === true, token: rec?.token ?? '' };
}

/** Turns reviews on or off. Turning them on the first time makes the private link. */
export async function setReviewsOn(store, alchemistId, on) {
  const cur = await store.get(REVIEW_SETTINGS, String(alchemistId));
  return store.put(REVIEW_SETTINGS, { id: String(alchemistId), on: on === true, token: cur?.token || newToken() });
}

/** A new private link. The old one stops working at once. */
export async function renewReviewLink(store, alchemistId) {
  const cur = await store.get(REVIEW_SETTINGS, String(alchemistId));
  return store.put(REVIEW_SETTINGS, { id: String(alchemistId), on: cur?.on === true, token: newToken() });
}

export const reviewLink = (base, slug, token) => `${String(base).replace(/\/+$/, '')}/alchemists/${encodeURIComponent(slug)}/review?k=${encodeURIComponent(token)}`;

/** Constant-time-ish comparison of the link's key. */
function sameToken(a, b) {
  const x = String(a ?? ''); const y = String(b ?? '');
  if (!x || !y || x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i += 1) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}

const canBeReviewed = (a) => Boolean(a) && a.demo !== true && a.publication_status === 'published' && ELIGIBLE_STATUSES.includes(a.verification_status);

/** Whether this link may be used to write a review for this Alchemist. */
export async function linkOpen(store, alchemist, token) {
  if (!store || !canBeReviewed(alchemist)) return false;
  const s = await getReviewSettings(store, alchemist.id);
  return s.on && sameToken(s.token, token);
}

/* ---------- writing, reading and checking reviews ---------- */

/** @returns {{ok:true,record:object,support:boolean}|{ok:false,reason:string,errors?:object}} */
export async function submitReview(store, alchemist, raw, now = new Date()) {
  if (!(await linkOpen(store, alchemist, raw.k))) return { ok: false, reason: 'unavailable' };
  const v = validateReview(raw);
  if (!v.valid) return { ok: false, reason: 'invalid', errors: v.errors };
  const waiting = (await store.list(REVIEWS)).filter((r) => r.alchemist_id === alchemist.id && r.status === 'waiting');
  if (waiting.length >= MAX_WAITING) return { ok: false, reason: 'full' };
  const support = detectCrisis(v.data.text);
  const record = await store.put(REVIEWS, {
    alchemist_id: alchemist.id, alchemist_name: alchemist.name,
    name: v.data.name, shown_as: v.data.shown_as, display: displayName(v.data.name, v.data.shown_as), text: v.data.text,
    consent_at: now.toISOString(), status: 'waiting', support_flag: support, health_flag: mentionsHealthResults(v.data.text),
  });
  return { ok: true, record, support };
}

/** Newest first. */
export async function listReviews(store, { alchemistId } = {}) {
  if (!store) return [];
  return (await store.list(REVIEWS)).filter((r) => !alchemistId || r.alchemist_id === alchemistId).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** What visitors see: shown reviews only, with the chosen name and the words, never the private name. Empty when reviews are off. */
export async function publicReviews(store, alchemistId) {
  if (!store || !(await getReviewSettings(store, alchemistId)).on) return [];
  return (await listReviews(store, { alchemistId })).filter((r) => r.status === 'shown')
    .sort((a, b) => (b.shown_at ?? b.created_at).localeCompare(a.shown_at ?? a.created_at))
    .map((r) => ({ id: r.id, display: r.display, text: r.text, at: r.created_at }));
}

/** Show or hide. Hiding needs a reason from HIDE_REASONS. The words are never changed. */
export async function moderateReview(store, id, { action, reason } = {}, actor = {}, now = new Date()) {
  const rec = await store.get(REVIEWS, String(id));
  if (!rec) return { ok: false, reason: 'not_found' };
  const next = { ...rec, moderated_by: clean(actor.name, 80), moderated_at: now.toISOString() };
  if (action === 'show') { next.status = 'shown'; next.shown_at = now.toISOString(); delete next.hidden_reason; delete next.hidden_at; }
  else if (action === 'hide') {
    if (!Object.hasOwn(HIDE_REASONS, reason)) return { ok: false, reason: 'need_reason' };
    next.status = 'hidden'; next.hidden_reason = reason; next.hidden_at = now.toISOString(); delete next.shown_at;
  } else return { ok: false, reason: 'bad_action' };
  return { ok: true, record: await store.put(REVIEWS, next) };
}

/** Everything about reviews for one profile, for when the profile is deleted. */
export async function removeProfileReviews(store, alchemistId) {
  for (const r of (await store.list(REVIEWS)).filter((x) => x.alchemist_id === alchemistId)) await store.remove(REVIEWS, r.id);
  await store.remove(REVIEW_SETTINGS, String(alchemistId));
}
