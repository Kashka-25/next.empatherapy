/**
 * "Suggest a modality": a visitor tells us about a practice the library is missing (Cassidy, 29 Dec 2026:
 * "in case we miss something so users can help us build out our site").
 *
 * Only the practice's name and an optional note are kept. No name, email or anything about the visitor's device.
 * The team reads them at /admin/suggestions and deletes each once handled; any left are deleted after 12 months.
 */
export const SUGGESTIONS = 'modality_suggestions';
export const SUGGESTION_DAYS = 365;
const MAX_WAITING = 300; // a ceiling so the list can never be flooded

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0009\u000B-\u001F\u007F<>]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max + 1);

export function validateSuggestion(raw = {}) {
  const name = clean(raw.name, 80).replace(/\s+/g, ' ');
  const note = clean(raw.note, 600);
  const errors = {};
  if (name.length < 2) errors.name = 'Tell us the name of the practice.';
  else if (name.length > 80) errors.name = 'Please keep the name under 80 characters.';
  if (note.length > 600) errors.note = 'Please keep the note under 600 characters.';
  return Object.keys(errors).length ? { valid: false, errors } : { valid: true, data: { name, note } };
}

export async function submitSuggestion(store, raw) {
  if (!store) return { ok: false, reason: 'unavailable' };
  const v = validateSuggestion(raw);
  if (!v.valid) return { ok: false, reason: 'invalid', errors: v.errors };
  if ((await store.list(SUGGESTIONS)).length >= MAX_WAITING) return { ok: false, reason: 'full' };
  const record = await store.put(SUGGESTIONS, { name: v.data.name, note: v.data.note });
  return { ok: true, record };
}

/** Newest first. */
export async function listSuggestions(store) {
  if (!store) return [];
  return (await store.list(SUGGESTIONS)).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
