import Link from 'next/link';
import { notFound } from 'next/navigation';
import Eyebrow from '@/components/ui/Eyebrow';
import ReviewForm from '@/components/alchemists/ReviewForm';
import { bySlug } from '@/lib/content.mjs';
import { publicContent } from '@/lib/content-store.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { canBeReviewed } from '@/lib/reviews.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Write a review', robots: { index: false, follow: false } };

/** Anyone can write a review for any real, public Alchemist. It waits to be read before it shows. */
export default async function ReviewPage({ params }) {
  const { alchemists } = await publicContent();
  const a = bySlug(alchemists, params.slug);
  if (!a || a.demo) notFound();
  const first = a.name.split(' ')[0];
  const open = Boolean(getStore()) && canBeReviewed(a);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '42rem' }}>
        <div className="stack" style={{ gap: '1.2rem' }}>
          <Eyebrow>A review for {a.name}</Eyebrow>
          {open ? (
            <>
              <h1>How was it to work with {first}?</h1>
              <p className="lede">Thank you for taking a moment. A sentence or two in your own words is plenty: how it felt, what the time was like, what you would tell a friend.</p>
              <ReviewForm alchemistId={a.id} firstName={first} profileHref={`/alchemists/${a.slug}`} />
            </>
          ) : (
            <>
              <h1>Reviews are not open here yet</h1>
              <p className="lede">{first}&rsquo;s profile is not taking reviews right now. Please try again later.</p>
              <Link href={`/alchemists/${a.slug}`} className="link-arrow" style={{ justifySelf: 'start' }}>See {first}&rsquo;s profile</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
