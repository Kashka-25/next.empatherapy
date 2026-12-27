import { headers } from 'next/headers';
import Link from 'next/link';
import { requirePortal } from '@/lib/admin-auth.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { listReviews } from '@/lib/reviews.mjs';
import { requestOrigin } from '@/lib/request-origin.mjs';
import ReviewsManager from '@/components/admin/ReviewsManager';

export const metadata = { title: 'Your reviews' };

export default async function PortalReviews({ searchParams }) {
  const me = await requirePortal();
  const store = getStore();
  const profile = (await loadContent(store)).alchemists.find((a) => a.id === me.profile_id);
  const reviews = await listReviews(store, { alchemistId: me.profile_id });

  return (
    <div className="stack" style={{ gap: '1.6rem' }}>
      <Link href="/admin/portal" className="link-arrow" style={{ justifySelf: 'start' }}>Your space</Link>
      <h1 style={{ fontSize: '2.2rem' }}>Your reviews</h1>
      <p className="lede">Anyone can write a review from your profile, and you can invite people you have worked with. Each review waits here until you read it and choose Show.</p>
      {searchParams?.saved ? <p className="admin-flash" role="status">Saved.</p> : null}
      {searchParams?.error ? <p className="error" role="alert">{searchParams.error}</p> : null}
      {!store ? <p className="demo-note"><strong>Storage is switched off,</strong> so reviews cannot be written yet.</p> : null}
      {store && profile ? <ReviewsManager alchemist={profile} reviews={reviews} base={requestOrigin(await headers())} own /> : null}
    </div>
  );
}
