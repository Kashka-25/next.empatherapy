import Button from '@/components/ui/Button';
import Eyebrow from '@/components/ui/Eyebrow';
import { Lighthouse } from '@/components/art/Botanicals';
import HelplineFinder from '@/components/lighthouse/HelplineFinder';
import AlchemistPortrait from '@/components/alchemists/AlchemistPortrait';
import { publicContent } from '@/lib/content-store.mjs';
import { currentTravel } from '@/lib/travel.mjs';
import { whatsappLink } from '@/lib/contact.mjs';

export const metadata = {
  title: 'IntoTheLighthouse',
  description: 'Fifteen minutes with a compassionate, trained ear, by donation. Not clinical, and without a long wait.',
};

/*
 * IntoTheLighthouse (Cassidy, 21 Dec 2026): the 15-minute, by-donation experience, in its own evening colour so it
 * reads as a practice of its own. Cassidy offers it first; other practitioners who wish to join the movement may offer
 * it too, once reviewed. Only IntoTheLighthouse content here. Never crisis care; signposting is worldwide.
 * 22 Dec 2026 (Cassidy): visitors choose who to reach out to from the practitioners who offer it (Cassidy first);
 * Alchemists who want to join start with a screening call with Cassidy, and she decides; a crisis line finder by country.
 */
export const revalidate = 3600;
const LH = 'IntoTheLighthouse';
const steps = [
  { t: 'Send a request', p: 'Say you would like IntoTheLighthouse, with a few words about what is on your mind.' },
  { t: 'Find a time', p: 'You get a reply by email or WhatsApp with a time that suits you both.' },
  { t: 'Fifteen minutes', p: 'Someone listens with care, and shares a practical tool if you ask for one.' },
  { t: 'Give what it was worth', p: 'Pay by donation, whatever you feel the time was worth. It is received as a gift.' },
];
const is = ['A compassionate, trained ear', 'Warm and human, not clinical', 'Here when you need it, without a long wait', 'Online, or in person where the practitioner is'];
const isNot = ['Crisis intervention or an emergency service', 'A replacement for professional mental health care', 'Therapy, diagnosis or treatment'];

export default async function LighthousePage() {
  const { alchemists } = await publicContent();
  const offering = alchemists.filter((a) => !a.demo && a.pricing.sessions.some((s) => s.title === LH));
  const host = offering.find((a) => a.verification_status === 'founder') ?? offering[0];
  const hostFirst = host?.name.split(' ')[0];
  const joinMail = host?.enquiry_email ? `mailto:${host.enquiry_email}?subject=${encodeURIComponent('Joining IntoTheLighthouse')}&body=${encodeURIComponent(`Hello ${hostFirst},\n\nI would love to offer IntoTheLighthouse. A little about me and my practice:\n\n\nWhen suits you for a call:\n\n`)}` : null;
  const joinWa = whatsappLink(host?.whatsapp);
  return (
    <div className="theme-lighthouse">
      <section className="lh-hero">
        <div className="glow" style={{ width: 560, height: 560, right: -80, top: -60 }} />
        <div className="container hero__grid" style={{ position: 'relative' }}>
          <div className="hero__copy">
            <Eyebrow>IntoTheLighthouse</Eyebrow>
            <h1>Sometimes all we need is someone who cares.</h1>
            <p className="lh-beacon">IntoTheLighthouse is the beacon of safe ground when someone is facing a turbulent sea.</p>
            <p className="lede" style={{ color: 'rgba(233,239,234,.85)' }}>Fifteen minutes with a compassionate, trained ear. Not clinical, without a long wait, and by donation.</p>
            <div className="row">
              <Button href="/book?session=IntoTheLighthouse" variant="lantern" size="lg">Book IntoTheLighthouse</Button>
            </div>
          </div>
          <div className="hero__art" style={{ display: 'grid', placeItems: 'center' }}><Lighthouse size={220} /></div>
        </div>
      </section>

      <section className="lh-section">
        <div className="container">
          <div className="section-head"><Eyebrow>How it works</Eyebrow><h2>Four simple steps</h2></div>
          <ol className="lh-steps" role="list">
            {steps.map((s, i) => (
              <li className="lh-card lh-step" key={s.t}>
                <span className="lh-step__num" aria-hidden="true">{i + 1}</span>
                <div className="lh-step__body">
                  <h3><span className="sr-only">Step {i + 1}: </span>{s.t}</h3>
                  <p>{s.p}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {offering.length ? (
        <section id="practitioners" className="lh-section lh-section--alt">
          <div className="container">
            <div className="section-head"><Eyebrow>Choose who you talk to</Eyebrow><h2>Practitioners offering IntoTheLighthouse</h2></div>
            <div className="lh-people">
              {offering.map((a) => {
                const first = a.name.split(' ')[0];
                const here = currentTravel(a).find((t) => t.now);
                const wa = whatsappLink(a.whatsapp);
                return (
                  <div className="lh-card lh-person" key={a.id}>
                    {/* Cassidy, 29 Dec 2026: the same round profile photo as in Book a session on the homepage. */}
                    <a href={`/alchemists/${a.slug}`} className="lh-person__photo" tabIndex={-1} aria-hidden="true">
                      <AlchemistPortrait alchemist={a} label={false} sizes="(max-width: 600px) 9rem, 11rem" />
                    </a>
                    <h3>{a.name}</h3>
                    <p style={{ fontSize: '0.95rem', opacity: 0.85 }}>{here ? `Now in ${here.place}. ` : ''}Online anywhere{a.delivery_formats.includes('in-person') ? ', and in person where they are' : ''}.</p>
                    {a.short_bio ? <p>{a.short_bio}</p> : null}
                    <div className="row">
                      <Button href={`/book?session=${encodeURIComponent(LH)}`} variant="lantern" size="sm">Reach out to {first}</Button>
                      {wa ? <a className="btn btn--soft btn--sm" href={wa} rel="noopener noreferrer" target="_blank">WhatsApp</a> : null}
                      <Button href={`/alchemists/${a.slug}`} variant="soft" size="sm">About {first}</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section className="lh-section">
        <div className="container">
          <div className="grid-cards">
            <div className="lh-card"><h3>What it is</h3><ul className="lh-list">{is.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="lh-card"><h3>What it is not</h3><ul className="lh-list lh-list--no">{isNot.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
        </div>
      </section>

      <section id="join" className="lh-section lh-section--alt">
        <div className="container container--narrow">
          <div className="stack">
            <Eyebrow>A growing movement</Eyebrow>
            <h2>Alchemists, join IntoTheLighthouse</h2>
            {host ? (
              <p>If you are a trained practitioner who shares this vision, we would love to hear from you. Joining starts with a screening call with {hostFirst}, who decides who becomes part of IntoTheLighthouse. Reach out to arrange your call.</p>
            ) : (
              <p>Trained practitioners who share the vision can offer IntoTheLighthouse too. Everyone who joins is reviewed before they appear.</p>
            )}
            <div className="row">
              {joinMail ? <a className="btn btn--lantern" href={joinMail}>Email {hostFirst} to join</a> : null}
              {joinWa ? <a className="btn btn--soft" href={joinWa} rel="noopener noreferrer" target="_blank">WhatsApp {hostFirst}</a> : null}
              {!joinMail && !joinWa ? <Button href="/become-an-alchemist" variant="lantern">Apply to join</Button> : null}
            </div>
          </div>
        </div>
      </section>

      <section id="safety" className="lh-section lh-section--alt">
        <div className="container container--narrow">
          <div className="lh-signpost" role="note">
            <h3>If you need help right now</h3>
            <p>IntoTheLighthouse is not an emergency service. If you are in danger, call your local emergency number: <strong>000</strong> in Australia, <strong>112</strong> in India and across Europe. In Australia you can also call <strong>Lifeline on 13 11 14</strong>, any time. Elsewhere, please contact your local crisis line.</p>
            <HelplineFinder />
          </div>
        </div>
      </section>
    </div>
  );
}
