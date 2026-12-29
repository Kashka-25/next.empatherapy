/**
 * Changes an Alchemist makes to their own profile.
 *
 * Since 22 Dec 2026 (Cassidy's decision) an Alchemist's saved changes go live straight away: `saveOwnChanges` checks them
 * with every normal publishing rule and returns the record to store. Who is verified and whether a profile is published
 * stay the team's, and every save is recorded in the activity log with the fields that changed.
 *
 * The older review flow below (propose, approve, reject) is kept so that changes sent before then can still be handled.
 *
 * A proposal stores only the fields that differ (as editor form values), so approving merges it onto the profile as it is
 * *now*, even if the team edited something else in the meantime. Approving runs every normal publishing rule again.
 * Who is verified and whether a profile is published are not theirs to change.
 */
import { alchemistToForm, validateAlchemist } from './admin-content.mjs';

export const LOCKED_KEYS = ['publication_status', 'verification_status', 'featured_status', 'featured_rank'];

/** Changing these affects what the team verified: approving them deserves a second look. */
export const CHECK_KEYS = ['qualifications', 'modalities', 'training', 'experience', 'pricing_from', 'pricing_sessions', 'pricing_sliding', 'safety_information', 'delivery_formats'];

export const FIELD_LABEL = {
  name: 'Name', title: 'Title', offering_name: 'Name of their offering', tagline: 'Tagline', short_bio: 'Short bio',
  personal_story: 'Personal story', what_brought_me: 'What brought them to this work', pull_quote: 'Featured line', philosophy: 'Philosophy',
  modalities: 'Practices', main_modality_1: 'First main practice', main_modality_2: 'Second main practice', main_modality_3: 'Third main practice', approach_tags: 'Approach', interests: 'Interests', qualifications: 'Qualifications', training: 'Training and study',
  experience: 'Experience', suits: 'Who it may suit', outcomes: 'What people may take away', session_steps: 'A typical session',
  delivery_formats: 'How they work', location_label: 'Where they are based', location_region: 'Town for the location filter', location_note: 'Location note', travel: 'Where they will be',
  pricing_from: 'Sessions from', pricing_note: 'Price note', pricing_sliding: 'Sliding scale', pricing_sliding_note: 'Sliding scale note', pricing_sliding_wording: 'Sliding scale wording', pricing_sessions: 'Sessions and prices', safety_information: 'Safety information',
  enquiry_email: 'Enquiry email', website: 'Website',
};

const norm = (v) => (Array.isArray(v) ? [...v].sort().join('|') : String(v ?? ''));

/** The form keys whose values differ. */
export function changedKeys(liveForm, nextForm) {
  return Object.keys(nextForm).filter((k) => !LOCKED_KEYS.includes(k) && norm(liveForm[k]) !== norm(nextForm[k]));
}

/** What the Alchemist sees in their editor: the live profile with their own waiting proposal laid over it. */
export function editorValues(profile) {
  return { ...alchemistToForm(profile), ...(profile.pending?.form ?? {}) };
}

/**
 * Checks a submitted form and, if valid, makes the proposal.
 * @returns {{ok:false, errors:object} | {ok:true, same:true} | {ok:true, pending:object}}
 */
export function propose(profile, raw, ctx, who, now = new Date()) {
  const live = alchemistToForm(profile);
  const form = { ...raw };
  for (const k of LOCKED_KEYS) form[k] = live[k]; // never theirs to change, whatever was sent
  const { pending: _p, ...base } = profile;
  const v = validateAlchemist(form, base, ctx);
  if (!v.valid) return { ok: false, errors: v.errors };
  const nextForm = alchemistToForm(v.record);
  const changed = changedKeys(live, nextForm);
  if (!changed.length) return { ok: true, same: true };
  return { ok: true, pending: { submitted_at: now.toISOString(), by: who.id, by_name: who.name, changed, form: Object.fromEntries(changed.map((k) => [k, nextForm[k]])) } };
}

/**
 * An Alchemist saves their own profile: checked like any save, locked fields kept as they are, and the result goes live.
 * @returns {{ok:false, errors:object} | {ok:true, same:true} | {ok:true, record:object, changed:string[]}}
 */
export function saveOwnChanges(profile, raw, ctx) {
  const live = alchemistToForm(profile);
  const form = { ...raw };
  for (const k of LOCKED_KEYS) form[k] = live[k]; // never theirs to change, whatever was sent
  const { pending: _p, last_review: _r, ...base } = profile;
  const v = validateAlchemist(form, base, ctx);
  if (!v.valid) return { ok: false, errors: v.errors };
  const changed = changedKeys(live, alchemistToForm(v.record));
  if (!changed.length && !profile.pending) return { ok: true, same: true };
  return { ok: true, record: v.record, changed };
}

/**
 * Merges a proposal onto the profile as it is now and checks it. Returns the record to store (without the proposal)
 * or the errors that stop it.
 */
export function approve(profile, ctx, reviewer, now = new Date()) {
  const { pending, ...base } = profile;
  if (!pending) return { ok: false, reason: 'nothing_waiting' };
  const merged = { ...alchemistToForm(base), ...pending.form };
  const v = validateAlchemist(merged, base, ctx);
  if (!v.valid) return { ok: false, reason: 'invalid', errors: v.errors };
  return { ok: true, record: { ...v.record, last_review: { at: now.toISOString(), status: 'approved', by: reviewer.name } } };
}

export function reject(profile, note, reviewer, now = new Date()) {
  const { pending, ...base } = profile;
  if (!pending) return { ok: false, reason: 'nothing_waiting' };
  const text = String(note ?? '').replace(/[\u0000-\u001F\u007F<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
  return { ok: true, record: { ...base, last_review: { at: now.toISOString(), status: 'rejected', by: reviewer.name, note: text } } };
}

/** For the team: each changed field with the old and new value, trimmed, and whether it deserves a second look. */
export function describeChanges(profile) {
  if (!profile.pending) return [];
  const live = alchemistToForm(profile);
  const show = (v) => { const s = Array.isArray(v) ? v.join(', ') : String(v ?? ''); return s.length > 400 ? `${s.slice(0, 400)}…` : s; };
  return profile.pending.changed.map((k) => ({ key: k, label: FIELD_LABEL[k] ?? k, before: show(live[k]), after: show(profile.pending.form[k]), check: CHECK_KEYS.includes(k) }));
}
