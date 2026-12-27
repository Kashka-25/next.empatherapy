'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth.mjs';
import { can } from '@/lib/accounts.mjs';
import { recordAudit } from '@/lib/audit.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { moderateReview, REVIEWS, HIDE_REASONS } from '@/lib/reviews.mjs';

/**
 * Reviews in the admin. The same actions serve the team (/admin/reviews, editors and owners) and an Alchemist's own
 * space (/admin/portal/reviews). An Alchemist can only ever touch their own profile's reviews. Only owners delete.
 */
const text = (fd, k) => String(fd.get(k) ?? '');

async function who(alchemistId) {
  const me = await requireAdmin();
  const portal = me.role === 'alchemist';
  if (portal ? me.profile_id !== alchemistId : !can(me.role, 'content')) redirect(portal ? '/admin/portal?e=forbidden' : '/admin?e=forbidden');
  return { me, back: portal ? '/admin/portal/reviews' : '/admin/reviews' };
}

function needStore() {
  const store = getStore();
  if (!store) redirect('/admin?e=store');
  return store;
}

async function audit(me, action, target, summary) {
  try { await recordAudit(getStore(), me, action, target, summary); }
  catch (e) { console.error('Activity log could not be written:', e.message); }
}

function done(back, q, slug) {
  revalidatePath('/admin', 'layout');
  if (slug) revalidatePath(`/alchemists/${slug}`);
  redirect(`${back}?${q}`);
}

export async function moderateReviewAction(formData) {
  const store = needStore();
  const id = text(formData, 'id');
  const rec = await store.get(REVIEWS, id);
  if (!rec) redirect(`/admin?e=forbidden`);
  const { me, back } = await who(rec.alchemist_id);
  const action = text(formData, 'action');
  const reason = text(formData, 'reason');
  const r = await moderateReview(store, id, { action, reason }, me);
  if (!r.ok) redirect(`${back}?error=${encodeURIComponent(r.reason === 'need_reason' ? 'Choose why it should be hidden.' : 'That did not work.')}`);
  const slug = (await loadContent(store)).alchemists.find((a) => a.id === rec.alchemist_id)?.slug;
  await audit(me, 'review_moderated', id, action === 'show' ? `Showed a review on ${rec.alchemist_name}'s profile` : `Hid a review for ${rec.alchemist_name}: ${HIDE_REASONS[reason]}`);
  done(back, 'saved=1', slug);
}

/** Owners only, for a test review or when the writer asks for it to be deleted entirely. */
export async function deleteReviewAction(formData) {
  const me = await requireAdmin('retention');
  const store = needStore();
  const id = text(formData, 'id');
  const rec = await store.get(REVIEWS, id);
  if (rec) {
    await store.remove(REVIEWS, id);
    await audit(me, 'review_deleted', id, `Deleted a review for ${rec.alchemist_name}`);
    const slug = (await loadContent(store)).alchemists.find((a) => a.id === rec.alchemist_id)?.slug;
    done('/admin/reviews', 'deleted=1', slug);
  }
  done('/admin/reviews', 'deleted=1');
}
