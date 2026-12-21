import Button from '@/components/ui/Button';
import Eyebrow from '@/components/ui/Eyebrow';
import { Lighthouse } from '@/components/art/Botanicals';

export const metadata = {
  title: 'IntoTheLighthouse',
  description: 'Fifteen minutes with a compassionate, trained ear, by donation. Not clinical, and without a long wait.',
};

/*
 * IntoTheLighthouse (Cassidy, 21 Dec 2026): the 15-minute, by-donation experience. Cassidy offers it first; other
 * practitioners who wish to join the movement may offer it too, once they have been reviewed.
 * Never market it as crisis care, and keep the signposting worldwide, not Australia-only.
 */
const is = [
  'Fifteen minutes with a compassionate, trained ear',
  'Warm and human, not clinical',
  'Here when you need it, without a long wait',
  'Online anywhere, or in person where the practitioner is',
];
const isNot = ['Crisis intervention or an emergency service', 'A replacement for professional mental health care', 'Therapy, diagnosis or treatment'];
const steps = [
  { t: 'Send a request', p: 'Say you would like IntoTheLighthouse, and a few words about what is on your mind.' },
  { t: 'Find a time', p: 'You get a reply by email with a time that suits you both.' },
  { t: 'Fifteen minutes', p: 'Someone listens, with care. If you ask, they share a practical tool to take with you.' },
  { t: 'Give what it was worth', p: 'Pay by donation, whatever you feel the time was worth. Money is received as a gift.' },
];

export default function LighthousePage() {
  return (
    <div className="theme-lighthouse">
      <section className="lh-hero">
        <div className="glow" style={{ width: 560, height: 560, right: -80, top: -60 }} />
        <div className="container hero__grid" style={{ position: 'relative' }}>
          <div className="hero__copy">
            <span className="hand">a little light</span>
            <Eyebrow>IntoTheLighthouse</Eyebrow>
            <h1>Sometimes all we need is someone who cares.</h1>
            <p className="lede" style={{ color: 'rgba(233,239,234,.85)' }}>Fifteen minutes with a compassionate, trained ear. Not clinical, without a long wait, and by donation: you give what you feel the time was worth.</p>
            <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.4rem', color: 'var(--lantern)' }}>You are never alone.</p>
            <div className="row">
              <Button href="/book?session=IntoTheLighthouse" variant="lantern" size="lg">Book IntoTheLighthouse</Button>
              <a href="#join" className="btn btn--outline btn--lg" style={{ borderColor: 'var(--lantern)', color: 'var(--lantern)' }}>Offer it with us</a>
            </div>
          </div>
          <div className="hero__art" style={{ display: 'grid', placeItems: 'center' }}><Lighthouse size={230} /></div>
        </div>
      </section>

      <section className="lh-section">
        <div className="container">
          <div className="section-head"><Eyebrow>How it works</Eyebrow><h2>Four simple steps</h2></div>
          <div className="grid-cards">
            {steps.map((s, i) => <div className="lh-card" key={s.t}><h3>{i + 1}. {s.t}</h3><p>{s.p}</p></div>)}
          </div>
        </div>
      </section>

      <section className="lh-section lh-section--alt">
        <div className="container">
          <div className="grid-cards">
            <div className="lh-card"><h3>What it is</h3><ul className="lh-list">{is.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="lh-card"><h3>What it is not</h3><ul className="lh-list lh-list--no">{isNot.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
        </div>
      </section>

      <section id="join" className="lh-section">
        <div className="container container--narrow">
          <div className="stack">
            <Eyebrow>A growing movement</Eyebrow>
            <h2>Practitioners are welcome to join</h2>
            <p>IntoTheLighthouse begins with Empatherapy&rsquo;s founder. As it grows, other trained practitioners who share the belief that love is the strongest medicine can offer it too. Everyone who joins is reviewed before they appear.</p>
            <div className="row"><Button href="/become-an-alchemist" variant="lantern">Apply to join</Button></div>
          </div>
        </div>
      </section>

      <section id="safety" className="lh-section lh-section--alt">
        <div className="container container--narrow">
          <div className="lh-signpost" role="note">
            <h3>If you need help right now</h3>
            <p>IntoTheLighthouse is not an emergency service. If you are in danger, call your local emergency number: <strong>000</strong> in Australia, <strong>112</strong> in India and across Europe. In Australia you can also call <strong>Lifeline on 13 11 14</strong>, any time. Elsewhere, please contact your local crisis line.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
