import { enquiriesByEmail } from '@/lib/enquiry-route.mjs';
import Link from 'next/link';
import EnquiryForm from '@/components/alchemists/EnquiryForm';
import ContactLinks from '@/components/alchemists/ContactLinks';
import { publicContent } from '@/lib/content-store.mjs';
import { currentTravel, sayWhen } from '@/lib/travel.mjs';
import '@/styles/calm.css';

export const dynamic = 'force-dynamic'; // the chosen session comes from the address

export const metadata = {
  title: 'Book a session',
  description: 'Book a session with Empatherapy: IntoTheLighthouse by donation, or a longer session on a sliding scale. Online anywhere, in person as we travel.',
};

const lower = (s) => s.replace(/^(Now|From)/, (w) => w.toLowerCase());

/** One calm page for booking (Cassidy, 21 Dec 2026): a single column, the form open, nothing else competing. */
export default async function BookPage({ searchParams }) {
  const { alchemists } = await publicContent();
  const a = alchemists.find((x) => !x.demo && x.verification_status === 'founder') ?? alchemists.find((x) => !x.demo);
  const wanted = typeof searchParams?.session === 'string' ? searchParams.session.slice(0, 80) : '';

  if (!a) {
    return (
      <section className="warm-hero"><div className="container container--narrow calm-prose">
        <h1>Book a session</h1>
        <p>Bookings are not open yet. Please write to <a className="link-arrow" href="mailto:hello@empatherapy.co">hello@empatherapy.co</a>.</p>
      </div></section>
    );
  }

  const first = a.name.split(' ')[0];
  const travel = currentTravel(a);

  return (
    <section className="warm-hero">
      <div className="container container--narrow calm-prose">
        <p className="eyebrow">Book a session</p>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)' }}>Let&rsquo;s find a time.</h1>
        <p>Choose a session and say a little about what is on your mind. {first} will reply by email to find a time with you.</p>
        <p className="calm-quiet">
          {`Online anywhere${a.delivery_formats.includes('in-person') ? ', or in person' : ''}.`}
          {travel.length ? ` ${travel.map((s) => `${s.place}: ${lower(sayWhen(s))}`).join('. ')}.` : ''}
          {a.pricing.sliding_scale ? ' Money should never stop you: prices follow a sliding scale, and quick sessions are by donation.' : ''}
          {' '}<Link href={`/alchemists/${a.slug}`} className="link-arrow">Meet {first} first</Link>
        </p>
        <div style={{ marginTop: '1rem' }}>
          <EnquiryForm emailOnly={enquiriesByEmail()} alchemistId={a.id} firstName={first} fallbackEmail={a.enquiry_email} formats={a.delivery_formats}
            sessions={a.pricing.sessions} initialSession={wanted} startOpen heading="Your booking request" />
        </div>
        <ContactLinks firstName={first} email={a.enquiry_email} whatsapp={a.whatsapp} style={{ marginTop: '1.2rem' }} />
      </div>
    </section>
  );
}
