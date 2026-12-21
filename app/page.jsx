import Link from 'next/link';
import Button from '@/components/ui/Button';
import { publicContent } from '@/lib/content-store.mjs';
import { currentTravel, sayWhen } from '@/lib/travel.mjs';
import '@/styles/calm.css';

export const revalidate = 3600;

export const metadata = { title: { absolute: 'Empatherapy | Where love is the strongest medicine' } };

/*
 * The homepage, calm and simple (Cassidy, 21 Dec 2026). Four parts, in her order of importance: who we are and the
 * one button, the philosophy, booking a session, and IntoTheLighthouse. The Golden Pause film no longer plays here:
 * its last frame is the picture, and the breath itself now comes after someone books (and at /pause, on request).
 */

const lower = (s) => s.replace(/^(Now|From)/, (w) => w.toLowerCase());

export default async function HomePage() {
  const { alchemists } = await publicContent();
  const founder = alchemists.find((a) => !a.demo && a.verification_status === 'founder') ?? alchemists.find((a) => !a.demo);
  const first = founder?.name.split(' ')[0];
  const travel = founder ? currentTravel(founder).slice(0, 2) : [];

  return (
    <>
      <section className="calm-hero" aria-labelledby="hero-title">
        <div className="container calm-hero__grid">
          <div className="calm-hero__copy">
            <h1 id="hero-title">Where love is the strongest medicine.</h1>
            <p className="lede">A compassionate, trained ear that isn&rsquo;t clinical, without a long wait. Online anywhere, and in person as we travel.</p>
            <Button href="/book" size="lg">Book a session</Button>
          </div>
          {/* The Empatherapy teacup on the page's own colour, with no backdrop behind it. */}
          <img className="calm-hero__img calm-hero__img--cup" src="/golden-pause/teacup.svg" alt="A cup of chamomile tea with lemon and honey" width={930} height={890} />
        </div>
      </section>

      <section className="calm-section" id="why">
        <div className="container container--narrow calm-prose">
          <p className="eyebrow">Our philosophy</p>
          <h2>We don&rsquo;t believe people need to be fixed.</h2>
          <p>We believe love is the strongest medicine. Sometimes all we need is a compassionate, trained ear that isn&rsquo;t clinical and doesn&rsquo;t make us wait.</p>
          <p>We are all reflections of each other, and emotions are messengers, not enemies. We navigate the depths of the ocean to bring treasure back for those seeking, so you don&rsquo;t have to do the long swim alone.</p>
          <p>Prices follow a sliding scale, and IntoTheLighthouse is by donation, so cost is never the reason you go without.</p>
          <p className="calm-quiet"><Link href="/about" className="link-arrow">More about how we work</Link></p>
        </div>
      </section>

      {founder ? (
        <section className="calm-section calm-section--soft" id="book">
          <div className="container container--narrow calm-prose">
            <p className="eyebrow">Book a session</p>
            <h2>Choose what feels right.</h2>
            <p className="calm-quiet">Send a short request and {first} will reply by email to find a time with you.{travel.length ? ` ${travel.map((s) => `${s.place}: ${lower(sayWhen(s))}`).join('. ')}.` : ''}</p>
            <ul className="calm-list">
              {founder.pricing.sessions.map((s) => (
                <li key={s.title}>
                  <strong>{s.title}</strong>
                  <span className="calm-list__end"><span>{s.price}</span><Link href={`/book?session=${encodeURIComponent(s.title)}`} className="link-arrow">Book</Link></span>
                  <small>{s.duration} · {s.description}</small>
                </li>
              ))}
            </ul>
            <p className="calm-quiet"><Link href={`/alchemists/${founder.slug}`} className="link-arrow">Meet {first}</Link></p>
          </div>
        </section>
      ) : null}

      <section className="calm-section" id="lighthouse">
        <div className="container container--narrow calm-prose">
          <p className="eyebrow">IntoTheLighthouse</p>
          <h2>Fifteen minutes with someone who cares.</h2>
          <p>Sometimes you don&rsquo;t need a full session, just a kind, trained ear. It&rsquo;s by donation: give what you feel the time was worth. As the movement grows, other practitioners will offer it too.</p>
          <p className="calm-quiet">
            <Link href={`/book?session=${encodeURIComponent('IntoTheLighthouse')}`} className="link-arrow">Book IntoTheLighthouse</Link>
            {' · '}<Link href="/lighthouse" className="link-arrow">How it works</Link>
            {' · '}<Link href="/become-an-alchemist" className="link-arrow">Practitioners, join us</Link>
          </p>
        </div>
      </section>
    </>
  );
}
