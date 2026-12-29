import Link from 'next/link';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/ui/FadeIn';
import Eyebrow from '@/components/ui/Eyebrow';
import { Lighthouse } from '@/components/art/Botanicals';
import BreathMoment from '@/components/golden-pause/BreathMoment';
import OpeningFilm from '@/components/golden-pause/OpeningFilm';
import { DEFAULT_SLIDING_NOTE } from '@/lib/pricing-rows.mjs';
import { publicContent } from '@/lib/content-store.mjs';
import { currentTravel, sayWhen } from '@/lib/travel.mjs';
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
  { t: 'You are not broken', p: 'You do not need to be fixed to deserve support.' },
  { t: 'Emotions are messengers', p: 'Difficult experiences can open the door to awareness and growth.' },
  { t: 'You are your own greatest healer', p: 'Practitioners help you rediscover your own capabilities.' },
  { t: 'There are many pathways', p: 'No single practice or person is right for everyone.' },
];

const lower = (s) => s.replace(/^(Now|From)/, (w) => w.toLowerCase());

export default async function HomePage() {
  const { alchemists } = await publicContent();
  const founder = alchemists.find((a) => !a.demo && a.verification_status === 'founder') ?? alchemists.find((a) => !a.demo);
  const first = founder?.name.split(' ')[0];
  const travel = founder ? currentTravel(founder).slice(0, 2) : [];
  const sessions = (founder?.pricing.sessions ?? []).filter((s) => s.title !== 'IntoTheLighthouse');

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
          <div className="beliefs">
            {beliefs.map((b, i) => <FadeIn key={b.t} delay={i + 1}><div className="belief"><h3>{b.t}</h3><p>{b.p}</p></div></FadeIn>)}
          </div>
          <p style={{ marginTop: '2rem', textAlign: 'center', marginInline: 'auto' }}><Link href="/about" className="link-arrow">Read our philosophy</Link></p>
        </div>
      </section>

      {/* 2. Booking: Cassidy's own practice, in her words */}
      {founder ? (
        <section className="section section--lemon" id="book">
          <div className="container">
            <div className="section-head">
              <Eyebrow>Book a session</Eyebrow>
              <h2>Sessions with {first}, our founding practitioner</h2>
              <p>Choose a session and {first} will reply by email to find a time with you.{travel.length ? ` ${travel.map((s) => `${s.place}: ${lower(sayWhen(s))}`).join('. ')}.` : ''}</p>
            </div>
            <div className="session-boxes">
              {sessions.map((s) => (
                <div className="session-box" key={s.title}>
                  <h3>{s.title}</h3>
                  <span className="session-box__meta">{s.duration} · {s.price}</span>
                  <p>{s.description}</p>
                  <Link href={`/book?session=${encodeURIComponent(s.title)}`} className="link-arrow">Book this session</Link>
                </div>
              ))}
            </div>
            {founder.pricing.sliding_scale ? (
              <div className="note-box"><p><strong>{first}&rsquo;s sliding scale.</strong> {founder.pricing.sliding_note || DEFAULT_SLIDING_NOTE}</p></div>
            ) : null}
            <p style={{ marginTop: '1.4rem' }}><Link href={`/alchemists/${founder.slug}`} className="link-arrow">Meet {first}</Link></p>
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
