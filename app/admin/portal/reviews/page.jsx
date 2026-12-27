import { headers } from 'next/headers';
import Link from 'next/link';
import { requirePortal } from '@/lib/admin-auth.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { listReviews, getReviewSettings } from '@/lib/reviews.mjs';
import { requestOrigin } from '@/lib/request-origin.mjs';
import ReviewsManager from '@/components/admin/ReviewsManager';

export const metadata = { title: 'Your reviews' };

export default async function PortalReviews({ searchParams }) {
  const me = await requirePortal();
  const store = getStore();
  const profile = (await loadContent(store)).alchemists.find((a) => a.id === me.profile_id);
  const settings = await getReviewSettings(store, me.profile_id);
  const reviews = await listReviews(store, { alchemistId: me.profile_id });

  return (
    <div className="stack" style={{ gap: '1.6rem' }}>
      <Link href="/admin/portal" className="link-arrow" style={{ justifySelf: 'start' }}>Your space</Link>
      <h1 style={{ fontSize: '2.2rem' }}>Your reviews</h1>
      <p className="lede">Invite people you have worked with to write a few words for your profile. Each review waits here until you read it and choose Show.</p>
      {searchParams?.saved ? <p className="admin-flash" role="status">Saved.</p> : null}
      {searchParams?.renewed ? <p className="admin-flash" role="status">New link made. The old link no longer works.</p> : null}
      {searchParams?.error ? <p className="error" role="alert">{searchParams.error}</p> : null}
      {!store ? <p className="demo-note"><strong>Storage is switched off,</strong> so reviews cannot be turned on yet.</p> : null}
      {store && profile ? <ReviewsManager alchemist={profile} settings={settings} reviews={reviews} base={requestOrigin(await headers())} own /> : null}
    </div>
  );
}
