import Link from 'next/link';
import BreathMoment from '@/components/golden-pause/BreathMoment';
import '@/styles/calm.css';

export const metadata = {
  title: 'Take a breath',
  description: 'One gentle breath with Empatherapy. Just if you like.',
};

/** One breath on request (Cassidy, 21 Dec 2026): it no longer plays on the homepage, and it has no backdrop of its own. */
export default function PausePage() {
  return (
    <section className="calm-hero">
      <div className="container container--narrow calm-prose" style={{ textAlign: 'center', justifyItems: 'center' }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 3.4vw, 2.4rem)' }}>Take a breath.</h1>
        <BreathMoment after="Welcome back. You can always find a little light here." />
        <p className="calm-quiet"><Link href="/book" className="link-arrow">Book a session</Link>{' · '}<Link href="/" className="link-arrow">Back home</Link></p>
      </div>
    </section>
  );
}
