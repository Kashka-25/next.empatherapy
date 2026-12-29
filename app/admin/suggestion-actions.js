'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth.mjs';
import { recordAudit } from '@/lib/audit.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { SUGGESTIONS } from '@/lib/modality-suggestions.mjs';

/** Clear a suggested practice once it has been looked at (added to the library, or set aside). */
export async function clearSuggestionAction(formData) {
  const me = await requireAdmin('content');
  const store = getStore();
  if (!store) redirect('/admin?e=store');
  const id = String(formData.get('id') ?? '');
  const rec = await store.get(SUGGESTIONS, id);
  if (rec) {
    await store.remove(SUGGESTIONS, id);
    try { await recordAudit(store, me, 'suggestion_deleted', id, `Cleared the suggested practice "${rec.name}"`); }
    catch (e) { console.error('Activity log could not be written:', e.message); }
  }
  revalidatePath('/admin', 'layout');
  redirect('/admin/suggestions?cleared=1');
}
