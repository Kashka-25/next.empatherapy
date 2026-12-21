import Link from 'next/link';
import Eyebrow from '@/components/ui/Eyebrow';
import EnquiryForm from '@/components/alchemists/EnquiryForm';
import { publicContent } from '@/lib/content-store.mjs';
import { currentTravel, sayWhen } from '@/lib/travel.mjs';

export const dynamic = 'force-dynamic'; // the chosen session comes from the address

export const metadata = {
  title: 'Book a session',
  description: 'Book a session with Empatherapy: IntoTheLighthouse by donation, or a longer session on a sliding scale. Online anywhere, in person as we travel.',
};

/** One simple page for booking (Cassidy, 21 Dec 2026: booking is the second most important thing, after the philosophy). */
export default async function BookPage({ searchParams }) {
  const { alchemists } = await publicContent();
  const a = alchemists.find((x) => !x.demo && x.verification_status === 'founder') ?? alchemists.find((x) => !x.demo);
  const wanted = typeof searchParams?.session === 'string' ? searchParams.session.slice(0, 80) : '';

  if (!a) {
    return (
      <section className="section"><div className="container container--narrow stack">
        <h1>Book a session</h1>
        <p>Bookings are not open yet. Please write to <a className="link-arrow" href="mailto:hello@empatherapy.co">hello@empatherapy.co</a>.</p>
      </div></section>
    );
  }

  const first = a.name.split(' ')[0];
  const travel = currentTravel(a);

  return (
    <section className="section">
      <div className="container profile-layout">
        <div className="profile-main stack" style={{ gap: '1.4rem' }}>
          <div className="stack">
            <Eyebrow>Book a session</Eyebrow>
            <h1>Let&rsquo;s find a time</h1>
            <p className="lede">Choose a session, tell {first} a little about what is on your mind, and {first} will reply by email to find a time with you.</p>
          </div>
          <div className="price-list">
            {a.pricing.sessions.map((s) => (
              <div className="price-row" key={s.title}>
                <div><strong>{s.title}</strong><small>{s.duration} · {s.description}</small></div>
                <span className="price">{s.price}</span>
              </div>
            ))}
          </div>
          {a.pricing.sliding_scale ? <p><strong>Sliding scale.</strong> {a.pricing.sliding_note}</p> : null}
          <dl className="stack" style={{ gap: '0.6rem' }}>
            <div><dt className="eyebrow">How</dt><dd>{a.delivery_formats.map((f) => (f === 'online' ? 'online, wherever you are' : 'in person')).join(', or ').replace(/^./, (c) => c.toUpperCase())}</dd></div>
            {travel.length ? (
              <div><dt className="eyebrow">Where {first} will be</dt><dd>{travel.map((s) => `${s.place} (${sayWhen(s).replace(/^(Now|From)/, (w) => w.toLowerCase())})`).join(', then ')}</dd></div>
            ) : null}
          </dl>
          <p><Link href={`/alchemists/${a.slug}`} className="link-arrow">Meet {first} first</Link></p>
        </div>
        <aside className="profile-aside" aria-label="Booking request">
          <div className="aside-card">
            <EnquiryForm alchemistId={a.id} firstName={first} fallbackEmail={a.enquiry_email} formats={a.delivery_formats}
              sessions={a.pricing.sessions} initialSession={wanted} startOpen heading="Your booking request" />
          </div>
        </aside>
      </div>
    </section>
  );
}
