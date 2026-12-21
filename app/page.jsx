import Link from 'next/link';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/ui/FadeIn';
import Eyebrow from '@/components/ui/Eyebrow';
import { Lighthouse, HoneyDrip, Sprig } from '@/components/art/Botanicals';
import GoldenPause from '@/components/golden-pause/GoldenPause';
import { publicContent } from '@/lib/content-store.mjs';
import { currentTravel, sayWhen } from '@/lib/travel.mjs';

export const revalidate = 3600;

export const metadata = { title: { absolute: 'Empatherapy | Where love is the strongest medicine' } };

/*
 * The homepage, simplified (Cassidy, 21 Dec 2026): the philosophy of Empatherapy and why it is worth choosing come
 * first, booking a session second, then IntoTheLighthouse. Everything else (discovery, the modality library, the
 * knowledge feed) is still on the site, one click away, but no longer competes for attention here.
 */

const beliefs = [
  { t: 'Love is the strongest medicine', p: 'Sometimes all we need is a compassionate, trained ear: someone who listens without judging, and without making us wait.' },
  { t: 'You are not broken', p: 'You do not need to be fixed to deserve support. Emotions are messengers, not enemies.' },
  { t: 'We are reflections of each other', p: 'We are all extensions of each other in some essence. The world can be seen through the lens of “what is this reflecting about me?”' },
  { t: 'You are never alone', p: 'We share tools that help you feel more capable in this world, as your most authentic self, when you ask for them.' },
];

const why = [
  { t: 'Trained, and not clinical', p: 'Qualified in holistic counselling and complementary therapies, shadow work, psychedelic integration, Mental Health First Aid and yoga. Warm conversation, not a waiting room.' },
  { t: 'Here when you need it', p: 'No long waiting lists. Reach out, and we will find a time with you.' },
  { t: 'Pay what it was worth', p: 'Prices follow a sliding scale, and IntoTheLighthouse is by donation, so cost is never the reason you go without.' },
  { t: 'Wherever you are', p: 'Online anywhere in the world, and in person wherever we are travelling.' },
];

const slug = (title) => encodeURIComponent(title);

export default async function HomePage() {
  const { alchemists } = await publicContent();
  const founder = alchemists.find((a) => !a.demo && a.verification_status === 'founder') ?? alchemists.find((a) => !a.demo);
  const sessions = founder?.pricing.sessions ?? [];
  const here = founder ? currentTravel(founder).slice(0, 2) : [];
  const first = founder?.name.split(' ')[0];

  return (
    <>
      <section className="hero hero--film" aria-labelledby="hero-title">
        <GoldenPause skipTo="hero-copy" />
        <div className="container">
          <div className="hero__copy" id="hero-copy" tabIndex={-1}>
            <span className="hand">welcome, come on in</span>
            <h1 id="hero-title">Where love is the <em>strongest medicine.</em></h1>
            <p className="lede">A compassionate, trained ear that isn&rsquo;t clinical, with no long wait. Online anywhere, and in person as we travel.</p>
            <div className="row">
              <Button href="/book" size="lg">Book a session</Button>
              <Button href="#why" variant="outline" size="lg">Why Empatherapy</Button>
            </div>
          </div>
        </div>
      </section>

      {/* 1. The philosophy, and why Empatherapy is worth choosing */}
      <section className="section" id="why">
        <div className="container">
          <div className="section-head section-head--center">
            <Sprig size={34} color="var(--botanical)" />
            <Eyebrow>Our philosophy</Eyebrow>
            <h2>We don&rsquo;t believe people need to be fixed</h2>
            <p>We navigate the depths of the ocean to bring treasure back for those seeking, so you don&rsquo;t have to do the long swim alone.</p>
          </div>
          <div className="beliefs">
            {beliefs.map((b) => <div className="belief" key={b.t}><h3>{b.t}</h3><p>{b.p}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section section--lemon">
        <div className="container">
          <div className="section-head section-head--center">
            <Eyebrow>Why choose Empatherapy</Eyebrow>
            <h2>Care that meets you where you are</h2>
          </div>
          <div className="beliefs">
            {why.map((b, i) => <FadeIn key={b.t} delay={i + 1}><div className="belief"><h3>{b.t}</h3><p>{b.p}</p></div></FadeIn>)}
          </div>
          <p style={{ marginTop: '2rem', textAlign: 'center', marginInline: 'auto' }}><Link href="/about" className="link-arrow">Read more about how we work</Link></p>
        </div>
      </section>

      {/* 2. Booking a session */}
      {founder ? (
        <section className="section section--linen" id="book">
          <div className="container">
            <div className="section-head">
              <Eyebrow>Book a session</Eyebrow>
              <h2>Choose what feels right</h2>
              <p>Pick a session, send a short message, and {first} will reply by email to find a time with you.{here.length ? ` ${here.map((s) => `${s.place}: ${sayWhen(s).replace(/^(Now|From)/, (w) => w.toLowerCase())}`).join('. ')}.` : ''}</p>
            </div>
            <div className="price-list">
              {sessions.map((s) => (
                <div className="price-row" key={s.title}>
                  <div><strong>{s.title}</strong><small>{s.duration} · {s.description}</small></div>
                  <div className="stack" style={{ justifyItems: 'end', gap: '0.4rem' }}>
                    <span className="price">{s.price}</span>
                    <Button href={`/book?session=${slug(s.title)}`} size="sm">Book</Button>
                  </div>
                </div>
              ))}
            </div>
            {founder.pricing.sliding_scale ? <p style={{ marginTop: '1rem' }}><strong>Sliding scale.</strong> {founder.pricing.sliding_note}</p> : null}
            <p style={{ marginTop: '1.2rem' }}><Link href={`/alchemists/${founder.slug}`} className="link-arrow">Meet {first}</Link></p>
          </div>
        </section>
      ) : null}

      {/* 3. IntoTheLighthouse */}
      <HoneyDrip fill="var(--linen)" className="drip" />
      <section className="band-night section" style={{ marginTop: '-1px' }}>
        <div className="glow" style={{ width: 520, height: 520, right: -120, top: -80 }} />
        <div className="container lighthouse-split" style={{ position: 'relative' }}>
          <div className="stack">
            <Eyebrow>IntoTheLighthouse</Eyebrow>
            <h2>Fifteen minutes with someone who cares. By donation.</h2>
            <p className="lede" style={{ color: 'rgba(238,243,238,.85)' }}>Sometimes you don&rsquo;t need a full session. You need a kind, trained ear, now. Give what you feel the time was worth. As the movement grows, other practitioners will be able to offer it too.</p>
            <div className="row">
              <Button href={`/book?session=${slug('IntoTheLighthouse')}`} variant="lantern">Book IntoTheLighthouse</Button>
              <Link href="/lighthouse" className="link-arrow" style={{ color: 'var(--lantern)' }}>How it works</Link>
            </div>
          </div>
          <div className="lighthouse-split__art"><Lighthouse size={190} /></div>
        </div>
      </section>

      {/* Join the movement */}
      <section className="section section--sage">
        <div className="container container--narrow" style={{ textAlign: 'center' }}>
          <div className="stack" style={{ justifyItems: 'center' }}>
            <span className="hand">turning shadows into beacons</span>
            <h2>A practitioner who wants to join the movement?</h2>
            <p className="lede">If you would like to offer IntoTheLighthouse or your own sessions through Empatherapy, we would love to hear your story.</p>
            <Button href="/become-an-alchemist" variant="outline">Join Empatherapy</Button>
          </div>
        </div>
      </section>
    </>
  );
}
