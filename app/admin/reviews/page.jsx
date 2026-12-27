import { headers } from 'next/headers';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth.mjs';
import { can } from '@/lib/accounts.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { listReviews } from '@/lib/reviews.mjs';
import { requestOrigin } from '@/lib/request-origin.mjs';
import ReviewsManager from '@/components/admin/ReviewsManager';

export const metadata = { title: 'Reviews' };

export default async function ReviewsAdmin({ searchParams }) {
  const me = await requireAdmin('content');
  const store = getStore();
  const base = requestOrigin(await headers());
  const { alchemists } = await loadContent(store);
  const real = alchemists.filter((a) => !a.demo && !a.removed);
  const all = await listReviews(store);
  const rows = real.map((a) => ({ a, reviews: all.filter((r) => r.alchemist_id === a.id) }));
  rows.sort((x, y) => y.reviews.filter((r) => r.status === 'waiting').length - x.reviews.filter((r) => r.status === 'waiting').length);

  return (
    <div className="stack" style={{ gap: '1.6rem' }}>
      <h1 style={{ fontSize: '2.2rem' }}>Reviews</h1>
      <p className="lede">Anyone can write a review from an Alchemist&rsquo;s profile, or through the link below that the Alchemist sends past clients. Each one waits here until someone reads it and chooses Show. Words are never edited.</p>
      {searchParams?.saved ? <p className="admin-flash" role="status">Saved.</p> : null}
      {searchParams?.deleted ? <p className="admin-flash" role="status">Deleted.</p> : null}
      {searchParams?.error ? <p className="error" role="alert">{searchParams.error}</p> : null}
      {!store ? <p className="demo-note"><strong>Storage is switched off,</strong> so reviews cannot be written yet.</p> : null}
      <details className="admin-card">
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>How reviews work</summary>
        <ul className="tick-list" style={{ marginTop: '0.8rem' }}>
          <li>Every real Alchemist&rsquo;s profile shows its reviews and a &ldquo;Write a review&rdquo; button. AHPRA&rsquo;s rules ban testimonials for registered practitioners such as psychologists, so check this before one joins.</li>
          <li>Visitors see the words and the name the writer chose (first name, initials or none). The writer&rsquo;s full name is only seen here.</li>
          <li>A review is held back only for a reason in the list. Hidden reviews are deleted after 90 days.</li>
        </ul>
      </details>
      {store ? rows.map(({ a, reviews }) => (
        <ReviewsManager key={a.id} alchemist={a} reviews={reviews} base={base} canDelete={can(me.role, 'retention')} />
      )) : null}
      {store && !rows.length ? <p style={{ color: 'var(--muted)' }}>No real Alchemist profiles yet. <Link href="/admin/alchemists">Alchemists</Link></p> : null}
    </div>
  );
}
