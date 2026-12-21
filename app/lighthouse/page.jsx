import Link from 'next/link';
import Button from '@/components/ui/Button';
import '@/styles/calm.css';

export const metadata = {
  title: 'IntoTheLighthouse',
  description: 'Fifteen minutes with a compassionate, trained ear, by donation. Not clinical, and without a long wait.',
};

/*
 * IntoTheLighthouse (Cassidy, 21 Dec 2026): the 15-minute, by-donation experience. Cassidy offers it first; other
 * practitioners who wish to join the movement may offer it too, once they have been reviewed.
 * Calm layout: one column, plain text. Never market it as crisis care; keep the signposting worldwide.
 */
const steps = [
  'Send a request, with a few words about what is on your mind.',
  'You get a reply by email with a time that suits you both.',
  'Fifteen minutes: someone listens, with care, and shares a practical tool if you ask.',
  'Give what you feel the time was worth. Money is received as a gift.',
];

export default function LighthousePage() {
  return (
    <>
      <section className="calm-hero">
        <div className="container container--narrow calm-prose">
          <p className="eyebrow">IntoTheLighthouse</p>
          <h1 style={{ fontSize: 'clamp(2rem, 4.4vw, 3rem)' }}>Sometimes all we need is someone who cares.</h1>
          <p>Fifteen minutes with a compassionate, trained ear. Not clinical, without a long wait, and by donation.</p>
          <div><Button href="/book?session=IntoTheLighthouse" size="lg">Book IntoTheLighthouse</Button></div>
        </div>
      </section>

      <section className="calm-section calm-section--soft">
        <div className="container container--narrow calm-prose">
          <h2>How it works</h2>
          <ol style={{ display: 'grid', gap: '0.7rem', paddingLeft: '1.3rem', fontSize: '1.08rem', lineHeight: 1.7 }}>
            {steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <p className="calm-quiet">It is not therapy, diagnosis or treatment, and it is not a crisis or emergency service.</p>
        </div>
      </section>

      <section className="calm-section" id="join">
        <div className="container container--narrow calm-prose">
          <h2>A growing movement</h2>
          <p>IntoTheLighthouse begins with Empatherapy&rsquo;s founder. As it grows, other trained practitioners who believe love is the strongest medicine can offer it too. Everyone who joins is reviewed before they appear.</p>
          <p className="calm-quiet"><Link href="/become-an-alchemist" className="link-arrow">Apply to join</Link></p>
        </div>
      </section>

      <section className="calm-section calm-section--soft" id="safety">
        <div className="container container--narrow calm-prose">
          <h2 style={{ fontSize: '1.4rem' }}>If you need help right now</h2>
          <p className="calm-quiet">If you are in danger, call your local emergency number: 000 in Australia, 112 in India and across Europe. In Australia you can also call Lifeline on 13 11 14, any time. Elsewhere, please contact your local crisis line.</p>
        </div>
      </section>
    </>
  );
}
