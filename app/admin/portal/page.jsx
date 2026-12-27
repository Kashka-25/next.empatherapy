import Link from 'next/link';
import { requirePortal } from '@/lib/admin-auth.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { listEnquiries } from '@/lib/enquiries.mjs';
import { MAX_PHOTOS } from '@/lib/photos.mjs';
import { loadPosts } from '@/lib/posts-store.mjs';
import { ELIGIBLE_STATUSES } from '@/lib/matching/index.mjs';
import { listReviews } from '@/lib/reviews.mjs';

export const metadata = { title: 'Your space' };

export default async function PortalHome({ searchParams }) {
  const me = await requirePortal();
  const store = getStore();
  const profile = (await loadContent(store)).alchemists.find((a) => a.id === me.profile_id);
  const enquiries = store ? await listEnquiries(store, { alchemistId: me.profile_id }) : [];
  const fresh = enquiries.filter((e) => e.status === 'new').length;
  const isPublic = profile.publication_status === 'published' && ELIGIBLE_STATUSES.includes(profile.verification_status);
  const myPosts = (await loadPosts(store)).filter((p) => p.profile_id === me.profile_id);
  const live = myPosts.filter((p) => p.status === 'published').length;
  const inReview = myPosts.filter((p) => p.status === 'submitted').length;
  const myReviews = await listReviews(store, { alchemistId: me.profile_id });
  const reviewsWaiting = myReviews.filter((r) => r.status === 'waiting').length;

  return (
    <div className="stack" style={{ gap: '2rem' }}>
      <div className="stack">
        <h1 style={{ fontSize: '2.4rem' }}>Welcome, {me.name.split(' ')[0]}</h1>
        <p className="lede">Your space on Empatherapy. Changes you save to your profile and photos go live on the site within a minute.</p>
      </div>
      {searchParams?.e === 'forbidden' ? <p className="error" role="alert">That part is not part of your space.</p> : null}
      {!me.two_step ? <p className="demo-note" role="status"><strong>Protect your account.</strong> Two-step sign-in adds a code from your phone to your password. <Link href="/admin/account" className="link-arrow">Turn it on</Link></p> : null}

      <div className="admin-grid">
        <Link href="/admin/portal/profile" className="admin-card admin-card--link"><span className="eyebrow">Your profile</span><strong className="admin-stat">Edit</strong><span>{isPublic ? 'live on the site: story, sessions, prices, travel' : 'not public yet: the team publishes it'}</span></Link>
        <Link href="/admin/portal/photos" className="admin-card admin-card--link"><span className="eyebrow">Photos</span><strong className="admin-stat">{profile.photos?.length ?? 0} of {MAX_PHOTOS}</strong><span>your profile picture and carousel</span></Link>
        <Link href="/admin/portal/enquiries" className="admin-card admin-card--link"><span className="eyebrow">Enquiries</span><strong className="admin-stat">{store ? fresh : '–'}</strong><span>{store ? `new, ${enquiries.length} in total` : 'storage is off'}</span></Link>
        <Link href="/admin/portal/reviews" className="admin-card admin-card--link"><span className="eyebrow">Reviews</span><strong className="admin-stat">{store ? reviewsWaiting : '–'}</strong><span>{store ? `waiting to be read: invite past clients` : 'storage is off'}</span></Link>
      </div>

      <p style={{ color: 'var(--muted)' }}>
        {isPublic ? <><Link href={`/alchemists/${profile.slug}`} target="_blank" className="link-arrow">See your public profile</Link> · </> : null}
        <Link href="/admin/portal/posts">Your writing</Link>{store ? ` (${live} published${inReview ? `, ${inReview} waiting for review` : ''})` : ''} · <Link href="/admin/portal/summary">What Empatherapy brought you</Link> · <Link href="/admin/portal/circle">Referral circle</Link>
      </p>
    </div>
  );
}
