/**
 * Deleting an Alchemist (Cassidy, 23 Dec 2026: "a delete alchemist button so i can go through and delete the
 * fictional alchemists and potential future alchemists").
 *
 * A profile added in the admin is removed from storage. A built-in profile (data/alchemists.mjs) cannot be removed
 * from code at runtime, so a small `removed` marker is stored in its place and the site never shows it again.
 * Everything tied to the profile goes with it: photo files, writing, referral and credit records, reviews, and any Alchemist
 * login for it. Enquiries are kept, because they are the visitor's messages and follow their own retention rules.
 * The founder profile cannot be deleted here.
 */
import { alchemists as seedAlchemists } from '../data/alchemists.mjs';
import { loadContent } from './content-store.mjs';
import { photosOf } from './photos.mjs';
import { removeProfileReferrals } from './referrals.mjs';
import { removeProfileSpending } from './credit-spend.mjs';
import { removeProfileReviews } from './reviews.mjs';

export const FOUNDER_ID = 'alch-cassidy';

export async function deleteAlchemist(store, id, { blobs = null, now = new Date().toISOString() } = {}) {
  if (!id || id === FOUNDER_ID) return { ok: false, reason: 'not_allowed' };
  const { alchemists } = await loadContent(store);
  const profile = alchemists.find((a) => a.id === id);
  if (!profile) return { ok: false, reason: 'missing' };

  if (blobs) for (const p of photosOf(profile)) await blobs.remove(p.id).catch(() => {});
  for (const post of (await store.list('posts')).filter((x) => x.profile_id === id)) await store.remove('posts', post.id);
  await removeProfileReferrals(store, id);
  await removeProfileSpending(store, id);
  await removeProfileReviews(store, id);
  for (const c of (await store.list('credit_entries')).filter((x) => x.profile_id === id)) await store.remove('credit_entries', c.id);
  const logins = (await store.list('admins')).filter((x) => x.role === 'alchemist' && x.profile_id === id);
  for (const l of logins) await store.remove('admins', l.id);

  if (seedAlchemists.some((s) => s.id === id)) await store.put('alchemists', { id, removed: true, name: profile.name, removed_at: now });
  else await store.remove('alchemists', id);
  return { ok: true, name: profile.name, logins: logins.length };
}
