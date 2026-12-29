import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { listSuggestions } from '@/lib/modality-suggestions.mjs';
import { clearSuggestionAction } from '../suggestion-actions';

export const metadata = { title: 'Suggested practices' };

export default async function SuggestionsAdmin({ searchParams }) {
  await requireAdmin('content');
  const store = getStore();
  const all = await listSuggestions(store);
  const sp = await searchParams;

  return (
    <div className="stack" style={{ gap: '1.6rem' }}>
      <h1 style={{ fontSize: '2.2rem' }}>Suggested practices</h1>
      <p className="lede">Visitors can suggest a practice from the look-up on <a href="/modalities" target="_blank">Explore Modalities</a>. Only the practice&rsquo;s name and their note are kept. Clear each one once you have looked at it. To add it to the library, use <Link href="/admin/modalities">Practices (modalities)</Link>.</p>
      {sp?.cleared ? <p className="admin-flash" role="status">Cleared.</p> : null}
      {!store ? <p className="demo-note"><strong>Storage is switched off,</strong> so suggestions cannot be sent yet.</p> : null}
      {store && !all.length ? <p style={{ color: 'var(--muted)' }}>No suggestions waiting.</p> : null}
      {all.map((s) => (
        <section key={s.id} className="admin-card stack" style={{ gap: '0.6rem' }}>
          <h2 style={{ fontSize: '1.35rem', margin: 0 }}>{s.name}</h2>
          {s.note ? <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{s.note}</p> : <p style={{ color: 'var(--muted)', margin: 0 }}>No note.</p>}
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>Sent {new Date(s.created_at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          <form action={clearSuggestionAction}>
            <input type="hidden" name="id" value={s.id} />
            <button type="submit" className="btn btn--soft btn--sm">Clear</button>
          </form>
        </section>
      ))}
    </div>
  );
}
