/**
 * Reviews (Cassidy, 27 Dec 2026: "let's get reviews up and running so i can ask for some past clients to leave me reviews").
 * Storage-agnostic (takes a store), like enquiries.
 *
 * How it works (Cassidy, 27 Dec 2026: "the ability to leave a review for an alchemist should be universal and to see
 * their reviews should be universal too")
 *   - Every real Alchemist's profile shows its reviews and has a "Write a review" button. Anyone can write one.
 *   - Each Alchemist also has a review link to send past clients, with a ready message.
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
 *   - AHPRA's advertising rules ban testimonials for registered health practitioners (psychologists and the like).
 *     Reviews are on for everyone, so check this before a registered practitioner joins.
 */
import { clean } from './validation.mjs';
import { detectCrisis, ELIGIBLE_STATUSES } from './matching/index.mjs';

export const REVIEWS = 'reviews';
export * from './review-rules.mjs';
import { validateReview, displayName, mentionsHealthResults, HIDE_REASONS, MAX_WAITING } from './review-rules.mjs';

/* ---------- who can be reviewed, and the link to send ---------- */

export const reviewLink = (base, slug) => `${String(base).replace(/\/+$/, '')}/alchemists/${encodeURIComponent(slug)}/review`;

/** Every real, public Alchemist. Never a fictional example or a hidden profile. */
export const canBeReviewed = (a) => Boolean(a) && a.demo !== true && a.publication_status === 'published' && ELIGIBLE_STATUSES.includes(a.verification_status);

/* ---------- writing, reading and checking reviews ---------- */

/** @returns {{ok:true,record:object,support:boolean}|{ok:false,reason:string,errors?:object}} */
export async function submitReview(store, alchemist, raw, now = new Date()) {
  if (!store || !canBeReviewed(alchemist)) return { ok: false, reason: 'unavailable' };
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

/** What visitors see: shown reviews only, with the chosen name and the words, never the private name. */
export async function publicReviews(store, alchemistId) {
  if (!store) return [];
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
}
