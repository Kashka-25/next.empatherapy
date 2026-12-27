import Link from 'next/link';
import { notFound } from 'next/navigation';
import Eyebrow from '@/components/ui/Eyebrow';
import ReviewForm from '@/components/alchemists/ReviewForm';
import { bySlug } from '@/lib/content.mjs';
import { publicContent } from '@/lib/content-store.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { linkOpen } from '@/lib/reviews.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Write a review', robots: { index: false, follow: false } };

/** Reached only through an Alchemist's private review link (?k=...). Anyone else sees a plain note, never a form. */
export default async function ReviewPage({ params, searchParams }) {
  const { alchemists } = await publicContent();
  const a = bySlug(alchemists, params.slug);
  if (!a || a.demo) notFound();
  const first = a.name.split(' ')[0];
  const key = typeof searchParams?.k === 'string' ? searchParams.k : '';
  const open = await linkOpen(getStore(), a, key);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '42rem' }}>
        <div className="stack" style={{ gap: '1.2rem' }}>
          <Eyebrow>A review for {a.name}</Eyebrow>
          {open ? (
            <>
              <h1>How was it to work with {first}?</h1>
              <p className="lede">Thank you for taking a moment. A sentence or two in your own words is plenty: how it felt, what the time was like, what you would tell a friend.</p>
              <ReviewForm alchemistId={a.id} firstName={first} token={key} profileHref={`/alchemists/${a.slug}`} />
            </>
          ) : (
            <>
              <h1>This review link is not open</h1>
              <p className="lede">Reviews for {first} are written through a link {first} sends to people they have worked with. This link may be an old one, or reviews may be paused for now. If {first} invited you, please ask them for a fresh link.</p>
              <Link href={`/alchemists/${a.slug}`} className="link-arrow" style={{ justifySelf: 'start' }}>See {first}&rsquo;s profile</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
