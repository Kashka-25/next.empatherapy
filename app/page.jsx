import { Fragment } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/ui/FadeIn';
import Eyebrow from '@/components/ui/Eyebrow';
import { Lighthouse } from '@/components/art/Botanicals';
import BreathMoment from '@/components/golden-pause/BreathMoment';
import OpeningFilm from '@/components/golden-pause/OpeningFilm';
import { publicContent } from '@/lib/content-store.mjs';
import AlchemistPortrait from '@/components/alchemists/AlchemistPortrait';
import PlaceRow from '@/components/alchemists/PlaceRow';
import { placeFacts, placeOptions, showPlaceFilter } from '@/lib/places.mjs';
import { photoPractices } from '@/lib/content.mjs';
import '@/styles/calm.css';

export const revalidate = 3600;

export const metadata = { title: { absolute: 'Empatherapy | Discover new pathways to yourself' } };

/*
 * The homepage (Cassidy, 21 Dec 2026). In her order of importance: Empatherapy's philosophy, then booking, then
 * IntoTheLighthouse. Each part keeps to its own content: Empatherapy's philosophy here, Cassidy's personal practice only
 * in her sessions (and on her profile), and IntoTheLighthouse in its own colour. Warm tones separate the sections.
 * The site opens on the honey film, full screen, then fades into this page (OpeningFilm). The hero square then plays
 * one breath (the golden orb) and ends on the teacup, with no backdrop.
 */

const beliefs = [
  { t: 'You are not broken', p: 'You do not need to be fixed to deserve support.', icon: 'bloom' },
  { t: 'Emotions are messengers', p: 'Difficult experiences can open the door to awareness and growth.', icon: 'feather' },
  { t: 'You are your own greatest healer', p: 'Practitioners help you rediscover your own capabilities.', icon: 'heart' },
  { t: 'There are many pathways', p: 'No single practice or person is right for everyone.', icon: 'paths' },
];

/** Small line drawings for the four belief cards (Cassidy, 29 Dec 2026: more stylish, on brand, to break up the page). */
function BeliefIcon({ name }) {
  const shapes = {
    bloom: (
      <>
        <path d="M12 21v-9" />
        <path d="M12 18.5c-2.8 0-4.6-1.6-5.2-3.9 2.8 0 4.6 1.5 5.2 3.9ZM12 16.5c2.4 0 4-1.4 4.5-3.4-2.4 0-4 1.3-4.5 3.4Z" />
        <path d="M7.5 4.5c0 4 1.9 7 4.5 7s4.5-3 4.5-7L14.2 6.4 12 3 9.8 6.4Z" />
      </>
    ),
    feather: (
      <>
        <path d="M19.5 4.5C12 4.5 7.5 9.5 7.5 16.5" />
        <path d="M7.5 16.5c6.5 0 12-4.5 12-12" />
        <path d="M10.5 12.5h4.6M12.6 9h3.6" />
        <path d="M7.5 16.5 5 20" />
      </>
    ),
    heart: (
      <>
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
        <path d="M8.2 10.2a1.9 1.9 0 0 1 1.9-1.9" />
      </>
    ),
    paths: (
      <>
        <path d="M12 21v-6M12 15c0-4-5-5.5-5-10M12 15c0-4 5-5.5 5-10M12 15V5" />
        <circle cx="7" cy="4" r="1.1" /><circle cx="12" cy="4" r="1.1" /><circle cx="17" cy="4" r="1.1" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {shapes[name]}
    </svg>
  );
}

/** How many Alchemist photos the Book a session row shows (Cassidy, 29 Dec 2026: her, with space for two more). */
const BOOK_ROW = 3;

/** Two main practices as tags, then "+ more" opening a small list of the rest (no script needed: a details element). */
function PracticeTags({ practices: { shown, more }, name }) {
  if (!shown.length) return null;
  return (
    <div className="alchemist-icon__mods">
      {shown.map((m) => <span key={m.slug} className="tag tag--sage">{m.modality.name}</span>)}
      {more.length ? (
        <details className="mods-more">
          <summary className="tag tag--honey" aria-label={`${more.length} more practices ${name} offers`}>+ {more.length} more</summary>
          <div className="mods-more__panel">
            <p className="eyebrow">More of {name}&rsquo;s practices</p>
            <ul className="mods-more__list">
              {more.map((m) => <li key={m.slug}><Link href={`/modalities/${m.slug}`} className="tag tag--sage">{m.modality.name}</Link></li>)}
            </ul>
          </div>
        </details>
      ) : null}
    </div>
  );
}

export default async function HomePage() {
  const { alchemists, modalities } = await publicContent();
  const founder = alchemists.find((a) => !a.demo && a.verification_status === 'founder') ?? alchemists.find((a) => !a.demo);
  const real = alchemists.filter((a) => !a.demo);
  const ordered = founder ? [founder, ...real.filter((a) => a !== founder)] : real;
  const bookable = ordered.slice(0, BOOK_ROW);

  return (
    <>
      <OpeningFilm />
      <section className="warm-hero" aria-labelledby="hero-title">
        <div className="container calm-hero__grid">
          <div className="calm-hero__copy">
            {/* Cassidy, 23 Dec 2026: a little quote in the handwritten font on the opening page. */}
            <p className="hand hero-quote">You, my love, are exactly where you need to be, exactly as you need to be.</p>
            <h1 id="hero-title">Discover new pathways to yourself.</h1>
            <p className="lede">Gentle, human support from practitioners who listen without judging. Not clinical, and never rushed. Online anywhere, and in person where our practitioners are.</p>
            <div className="row">
              <Button href="/alchemists" size="lg">Meet our Alchemists</Button>
              <Button href="/lighthouse" variant="outline" size="lg">IntoTheLighthouse</Button>
            </div>
          </div>
          <BreathMoment quiet waitForOpening className="bm--hero" />
        </div>
      </section>

      {/* 1. Empatherapy's philosophy */}
      <section className="section section--linen" id="why">
        <div className="container">
          <div className="section-head section-head--center">
            <Eyebrow>Our philosophy</Eyebrow>
            <h2>We don&rsquo;t believe people need to be fixed</h2>
            <p>We believe they deserve to be seen, understood and supported to find their own way forward.</p>
          </div>
          <div className="belief-cards">
            {beliefs.map((b, i) => (
              <FadeIn key={b.t} delay={i + 1} className="belief-cards__item">
                <div className={`belief-card belief-card--${i + 1}`}>
                  <span className="belief-card__icon"><BeliefIcon name={b.icon} /></span>
                  <h3>{b.t}</h3>
                  <p>{b.p}</p>
                </div>
              </FadeIn>
            ))}
          </div>
          <p style={{ marginTop: '2rem', textAlign: 'center', marginInline: 'auto' }}><Link href="/about" className="link-arrow">Read our philosophy</Link></p>
        </div>
      </section>

      {/* 2. Booking: one round photo for each Alchemist (Cassidy, 29 Dec 2026: "make the book a session on the home page
          ... the image icon of the Alchemists"). The founder comes first; the row holds three, so two more appear beside
          her as they join. A tap opens that Alchemist's ways to work together, where each session has its booking link. */}
      {bookable.length ? (
        <section className="section section--lemon" id="book">
          <div className="container">
            <div className="section-head section-head--center">
              <Eyebrow>Book a session</Eyebrow>
              {/* Cassidy, 29 Dec 2026: this is a directory for booking with any Alchemist, never one person's name in the heading. */}
              <h2>Find the Alchemist for you</h2>
              <p>Each Alchemist offers their own ways to work together. Tap a photo to see theirs and book a session.</p>
            </div>
            {/* Cassidy, 29 Dec 2026: a location filter (shown from two Alchemists) for those who meet in person. */}
            <PlaceRow className="alchemist-icons" limit={BOOK_ROW} items={ordered.map((a) => ({ id: a.id ?? a.slug, ...placeFacts(a) }))} options={placeOptions(real)} show={showPlaceFilter(real)}>
              {ordered.map((a) => (
                <Fragment key={a.id ?? a.slug}>
                  {/* Cassidy, 29 Dec 2026: the photo shows their name, main offering, one-liner and main practices. Two main
                      practices show; "+ more" opens a little list with the third and the rest of what they offer. */}
                  <Link href={`/alchemists/${a.slug}#ways-to-work`} className="alchemist-icon__link">
                    <span className="alchemist-icon__photo"><AlchemistPortrait alchemist={a} label={false} sizes="(max-width: 600px) 9rem, 11rem" /></span>
                    <span className="alchemist-icon__name">{a.name}</span>
                    {a.offering_name || a.title ? <span className="alchemist-icon__role">{a.offering_name || a.title}</span> : null}
                    {a.tagline ? <span className="hand alchemist-icon__line">{a.tagline}</span> : null}
                  </Link>
                  <PracticeTags practices={photoPractices(a, modalities)} name={a.name.split(' ')[0]} />
                  <Link href={`/alchemists/${a.slug}#ways-to-work`} className="link-arrow alchemist-icon__cta" aria-label={`Book with ${a.name}`}>Book with {a.name.split(' ')[0]}</Link>
                </Fragment>
              ))}
            </PlaceRow>
            {real.length > BOOK_ROW ? (
              <p style={{ marginTop: '1.6rem', textAlign: 'center' }}><Link href="/alchemists" className="link-arrow">Meet all our Alchemists</Link></p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 3. IntoTheLighthouse, in its own colour */}
      <section className="band-night section" id="lighthouse">
        <div className="glow" style={{ width: 520, height: 520, right: -120, top: -80 }} />
        <div className="container lighthouse-split" style={{ position: 'relative' }}>
          <div className="stack">
            <Eyebrow>IntoTheLighthouse</Eyebrow>
            <h2>Fifteen minutes with someone who cares.</h2>
            <p className="lh-beacon">IntoTheLighthouse is the beacon of safe ground when someone is facing a turbulent sea.</p>
            <p className="lede" style={{ color: 'rgba(238,243,238,.85)' }}>A 15-minute conversation with a compassionate, trained ear, by donation: give what you feel the time was worth. It is a growing movement, and practitioners who share the vision can offer it too.</p>
            <div className="row">
              <Button href={`/book?session=${encodeURIComponent('IntoTheLighthouse')}`} variant="lantern">Book IntoTheLighthouse</Button>
              <Button href="/lighthouse" variant="outline">How it works</Button>
            </div>
          </div>
          <div className="lighthouse-split__art"><Lighthouse size={190} /></div>
        </div>
      </section>

      {/* Join */}
      <section className="section section--linen">
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <div className="stack" style={{ justifyItems: 'center' }}>
            <h2>A practitioner who would like to join?</h2>
            <p className="lede">If you would like to offer your sessions, or IntoTheLighthouse, through Empatherapy, we would love to hear your story.</p>
            <Button href="/become-an-alchemist" variant="outline">Join Empatherapy</Button>
          </div>
        </div>
      </section>
    </>
  );
}
