import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth.mjs';
import { getStore, storeEnabled } from '@/lib/store/index.mjs';
import { listApplications } from '@/lib/applications.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { listEnquiries } from '@/lib/enquiries.mjs';
import { can, ROLE_LABEL } from '@/lib/accounts.mjs';
import { waitingPhotos } from '@/lib/photos.mjs';
import { loadPosts } from '@/lib/posts-store.mjs';
import { listAudit } from '@/lib/audit.mjs';
import { listReviews } from '@/lib/reviews.mjs';

export default async function AdminHome({ searchParams }) {
  const me = await requireAdmin();
  if (me.role === 'alchemist') redirect(searchParams?.e === 'forbidden' ? '/admin/portal?e=forbidden' : '/admin/portal');
  const store = getStore();
  const seeApps = can(me.role, 'applications');
  const seeContent = can(me.role, 'content');
  const { alchemists } = await loadContent(store);
  const profileChanges = alchemists.filter((a) => a.pending).length;
  const photoReviews = alchemists.reduce((n, a) => n + waitingPhotos(a).length, 0);
  const postReviews = store && seeContent ? (await loadPosts(store)).filter((p) => p.status === 'submitted').length : 0;
  const apps = store && seeApps ? await listApplications(store) : [];
  const seeEnquiries = can(me.role, 'enquiries');
  const enquiries = store && seeEnquiries ? await listEnquiries(store) : [];
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const waiting = apps.filter((a) => a.status === 'new').length;
  const reviews = store && seeContent ? await listReviews(store) : [];
  const reviewsWaiting = reviews.filter((r) => r.status === 'waiting').length;
  const real = alchemists.filter((a) => !a.demo);
  const founder = real.find((a) => a.verification_status === 'founder');
  // What Alchemists changed themselves lately (their saves go live straight away), so the team can glance at it.
  const selfEdits = store && can(me.role, 'activity') ? (await listAudit(store, 300)).filter((x) => x.actor_role === 'alchemist' && ['alchemist_saved', 'photo_changed'].includes(x.action)).slice(0, 5) : [];

  return (
    <div className="stack" style={{ gap: '2rem' }}>
      <div className="stack">
        <h1 style={{ fontSize: '2.4rem' }}>Overview</h1>
        <p className="lede">Nothing here is visible to the public.{me.id !== 'bootstrap' ? ` Signed in as ${me.name} (${ROLE_LABEL[me.role]}).` : ''}</p>
      </div>

      {me.id !== 'bootstrap' && !me.two_step ? <p className="demo-note" role="status"><strong>Protect your account.</strong> Two-step sign-in adds a code from your phone to your password. <Link href="/admin/account" className="link-arrow">Turn it on</Link></p> : null}
      {searchParams?.e === 'forbidden' ? <p className="error" role="alert">Your role does not include that part of the admin.</p> : null}
      {!storeEnabled() ? (
        <p className="demo-note" role="status"><strong>Storage is switched off.</strong> Applications cannot be received and schedules cannot be saved until it is on. For local work set <code>EMPATHERAPY_STORE=file</code> in <code>.env.local</code>. A hosted site uses the Supabase database (see <code>docs/ADMIN.md</code>).{searchParams?.e === 'store' ? ' (That action needs storage.)' : ''}</p>
      ) : null}

      <div className="admin-grid">
        {seeContent ? <Link href="/admin/alchemists" className="admin-card admin-card--link">
          <span className="eyebrow">Alchemists</span>
          <strong className="admin-stat">{real.length}</strong>
          <span>{real.length === 1 ? 'profile' : 'profiles'}: edit stories, sessions, prices and photos</span>
        </Link> : null}
        {seeEnquiries ? <Link href="/admin/enquiries" className="admin-card admin-card--link">
          <span className="eyebrow">Enquiries</span>
          <strong className="admin-stat">{store ? newEnquiries : '–'}</strong>
          <span>{store ? `new, ${enquiries.length} in total` : 'storage is off'}</span>
        </Link> : null}
        {seeApps ? <Link href="/admin/applications" className="admin-card admin-card--link">
          <span className="eyebrow">Applications</span>
          <strong className="admin-stat">{store ? waiting : '–'}</strong>
          <span>{store ? `waiting for a first look, ${apps.length} in total` : 'storage is off'}</span>
        </Link> : null}
        {seeContent ? <Link href="/admin/reviews" className="admin-card admin-card--link">
          <span className="eyebrow">Reviews</span>
          <strong className="admin-stat">{store ? reviewsWaiting : '–'}</strong>
          <span>{store ? `waiting to be read, ${reviews.filter((r) => r.status === 'shown').length} showing` : 'storage is off'}: invite past clients</span>
        </Link> : null}
        {seeContent && (profileChanges || photoReviews || postReviews) ? <Link href={postReviews && !profileChanges && !photoReviews ? '/admin/posts' : '/admin/alchemists'} className="admin-card admin-card--link">
          <span className="eyebrow">Waiting for you</span>
          <strong className="admin-stat">{profileChanges + photoReviews + postReviews}</strong>
          <span>{[profileChanges && `${profileChanges} older profile ${profileChanges === 1 ? 'change' : 'changes'}`, photoReviews && `${photoReviews} ${photoReviews === 1 ? 'photo' : 'photos'}`, postReviews && `${postReviews} ${postReviews === 1 ? 'post' : 'posts'}`].filter(Boolean).join(', ')}</span>
        </Link> : null}
      </div>

      {seeContent && founder ? <p><Link href={`/admin/alchemists/${encodeURIComponent(founder.id)}`} className="link-arrow">Edit your own profile ({founder.name})</Link></p> : null}

      {selfEdits.length ? (
        <section className="admin-card stack" aria-label="Recent changes by Alchemists">
          <h2 style={{ fontSize: '1.2rem' }}>Recent changes by Alchemists</h2>
          <p style={{ color: 'var(--muted)' }}>These went live when they were saved. The full list is in the <Link href="/admin/activity">activity log</Link>.</p>
          <ul className="stack" style={{ listStyle: 'none', padding: 0, gap: '0.4rem' }}>
            {selfEdits.map((x) => <li key={x.id}>{new Date(x.at).toLocaleDateString('en-AU')}: {x.summary}</li>)}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
