'use client';
import { useEffect, useRef, useState } from 'react';
import { CHOOSE_SESSION } from '@/components/alchemists/WaysToWork';
import '@/styles/calm.css';
import BreathMoment from '@/components/golden-pause/BreathMoment';
import { validateEnquiry, enquiryMailto, enquiryText, MEET_OPTIONS } from '@/lib/enquiries.mjs';
import { detectCrisis } from '@/lib/matching/index.mjs';
import { SUPPORT_MESSAGE } from '@/lib/matching/vocabulary.mjs';
import { CRISIS_SHORT } from '@/lib/crisis.mjs';

const blank = { website_url: '', name: '', email: '', message: '', session: '', where: '', meet: '', referral_code: '', consent: false };

/**
 * "Reach out": a Seeker asks to be put in touch with an Alchemist. Says plainly who reads the message and how long it
 * is kept, and only sends after the consent box is ticked. If the words suggest someone is struggling, support
 * information appears straight away (and again after sending), and the message is never held back.
 * emailOnly (while the site stores nothing): one press opens the Seeker's own email with the request written out,
 * addressed to the practitioner. Nothing is sent or kept by the site, so there is no consent box or referral code,
 * and "Copy my message" covers anyone without an email app.
 */
export default function EnquiryForm({ alchemistId, firstName, fallbackEmail, formats = [], sessions = [], initialSession = '', startOpen = false, heading, emailOnly = false }) {
  const both = formats.includes('online') && formats.includes('in-person');
  const [open, setOpen] = useState(startOpen);
  const [v, setV] = useState({ ...blank, session: sessions.some((s) => s.title === initialSession) ? initialSession : '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null); // null | { kind: 'sent' | 'preview', support }
  const [busy, setBusy] = useState(false);
  const [breath, setBreath] = useState(false); // one breath with us, after the request goes
  const [ready, setReady] = useState(null); // the checked answers, kept only in this page so the email fallback can use them
  const [problem, setProblem] = useState('');
  const [ref, setRef] = useState(null); // null | { state: 'checking' | 'yes' | 'no' | 'limited', percent, referrer }
  const [copied, setCopied] = useState(false);
  const direct = emailOnly && Boolean(fallbackEmail);
  const headingRef = useRef(null);
  const [focusHeading, setFocusHeading] = useState(false);

  // A Way to Work Together on the same page was pressed: open the form with that way chosen, then bring it into view.
  useEffect(() => {
    const onChoose = (e) => {
      const title = e.detail;
      if (!sessions.some((s) => s.title === title)) return;
      setDone(null);
      setOpen(true);
      setV((s) => ({ ...s, session: title }));
      setFocusHeading(true);
    };
    window.addEventListener(CHOOSE_SESSION, onChoose);
    return () => window.removeEventListener(CHOOSE_SESSION, onChoose);
  }, [sessions]);
  useEffect(() => {
    if (!focusHeading || !open) return;
    const h = headingRef.current;
    if (h) {
      h.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      h.focus({ preventScroll: true });
    }
    setFocusHeading(false);
  }, [focusHeading, open]);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const hardTime = detectCrisis(v.message);
  const err = (k) => (errors[k] ? <span className="error" id={`enq-${k}-err`} role="alert">{errors[k]}</span> : null);
  const aria = (k) => ({ 'aria-invalid': errors[k] ? 'true' : undefined, 'aria-describedby': errors[k] ? `enq-${k}-err` : undefined });

  // Does the code give a discount here? Asked before sending so nobody is surprised.
  const checkRef = async () => {
    const code = v.referral_code.trim();
    if (!code) { setRef(null); return; }
    setRef({ state: 'checking' });
    try {
      const res = await fetch(`/api/referrals/check?code=${encodeURIComponent(code)}&to=${encodeURIComponent(alchemistId)}`);
      if (res.status === 429) return setRef({ state: 'limited' });
      const body = await res.json().catch(() => ({}));
      setRef(body.applies ? { state: 'yes', percent: body.percent, referrer: body.referrer } : { state: 'no' });
    } catch { setRef({ state: 'no' }); }
  };

  const copyMessage = async () => {
    if (!ready) return;
    const text = `To: ${fallbackEmail}\n\n${enquiryText(firstName, ready)}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setProblem('');
    if (direct) {
      const r = validateEnquiry({ ...v, consent: true });
      setErrors(r.errors);
      if (!r.valid) { document.getElementById(`enq-${Object.keys(r.errors)[0]}`)?.focus(); return; }
      setReady(r.data);
      setDone({ kind: 'emailed', support: hardTime });
      setBreath(true);
      window.location.href = enquiryMailto(fallbackEmail, firstName, r.data); // inside the press, so the email app may open
      return;
    }
    const r = validateEnquiry(v);
    setErrors(r.errors);
    if (!r.valid) { document.getElementById(`enq-${Object.keys(r.errors)[0]}`)?.focus(); return; }
    setReady(r.data);
    setBusy(true);
    try {
      const res = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...r.data, consent: true, alchemist_id: alchemistId, website_url: v.website_url, ...(v.referral_code.trim() ? { referral_code: v.referral_code.trim() } : {}) }) });
      if (res.status === 201) { const body = await res.json().catch(() => ({})); setBreath(true); setDone({ kind: 'sent', support: Boolean(body.support) || hardTime, referral: body.referral, percent: body.percent, referrer: body.referrer }); }
      else if (res.status === 503) setDone({ kind: 'preview', support: hardTime });
      else if (res.status === 429) setProblem('You have sent a few messages already. Please try again later.');
      else if (res.status === 404) setProblem(`${firstName} is not taking enquiries through the site right now.`);
      else if (res.status === 400) { const body = await res.json().catch(() => ({})); setErrors(body.errors || {}); setProblem('Some answers need another look.'); }
      else setProblem('Something went wrong on our side. Please try again in a moment.');
    } catch {
      setProblem('We could not reach the server. Please check your connection and try again.');
    } finally { setBusy(false); }
  };

  if (done) {
    return (
      <div className="stack" role="status" style={{ gap: '0.8rem' }}>
        {done.kind === 'emailed' ? (
          <>
            <h3>Your request is ready in your email</h3>
            <p>Your email should have opened with your message to {firstName} written out. Press Send there, and {firstName} will reply to you by email.</p>
            <div className="row">
              <a className="btn btn--soft btn--sm" href={enquiryMailto(fallbackEmail, firstName, ready)}>Open my email again</a>
              <button type="button" className="btn btn--soft btn--sm" onClick={copyMessage}>{copied ? 'Copied' : 'Copy my message'}</button>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>If nothing opened, copy your message and send it to {firstName} at <a className="link-arrow" href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>.</p>
          </>
        ) : done.kind === 'sent' ? (
          <>
            <h3>Your request is on its way</h3>
            <p>{firstName} will reply to you by email. It can take a few days. A confirmation is on its way to your inbox too.</p>
            {done.referral === 'applied' ? <p><strong>Your code worked.</strong> {firstName} has agreed to take {done.percent}% off your first session, as a thank you from {done.referrer}&rsquo;s circle. They will confirm it with you.</p> : null}
            {done.referral === 'not_applied' ? <p>That referral code did not apply here, so no discount was noted. Your message was still sent.</p> : null}
          </>
        ) : (
          <>
            <h3>Your message is ready</h3>
            {fallbackEmail && ready ? (
              <>
                <p>Messages through the site are not open yet, so nothing has been sent or saved here. Send it to {firstName} from your own email instead: it opens with your words already in it.</p>
                <a className="btn btn--honey" style={{ justifySelf: 'start' }} href={enquiryMailto(fallbackEmail, firstName, ready)} onClick={() => setBreath(true)}>Open it in my email</a>
                <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>Or write to {firstName} at <a className="link-arrow" href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>.</p>
              </>
            ) : (
              <p><strong>This form is a preview, so nothing has been sent or saved.</strong> Enquiries open when Empatherapy launches.</p>
            )}
          </>
        )}
        {done.support ? <p className="demo-note">{SUPPORT_MESSAGE}</p> : null}
        {breath ? (
          <div className="calm-breath">
            <p className="calm-breath__intro">While your message travels, take one breath with us.</p>
            <BreathMoment after={`You are not alone. ${firstName} will be in touch soon.`} />
          </div>
        ) : null}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="stack" style={{ gap: '0.6rem' }}>
        <button type="button" className="btn btn--honey btn--lg" onClick={() => setOpen(true)} aria-expanded="false">Book a session with {firstName}</button>
        <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>Choose a session and send a short message. {firstName} will reply by email to find a time that suits you.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="stack" style={{ gap: '1rem' }} aria-label={`Message ${firstName}`}>
      <h3 ref={headingRef} tabIndex={-1} className="enquiry-heading" style={{ fontSize: '1.2rem' }}>{v.session ? `${v.session} with ${firstName}` : heading ?? `Book a session with ${firstName}`}</h3>
      {problem ? <p className="error" role="alert">{problem}</p> : null}
      {sessions.length ? (
        <fieldset className="field">
          <legend>Which session would you like?</legend>
          <div className="stack" style={{ gap: '0.4rem' }}>
            {sessions.map((s, i) => (
              <label key={s.title} className="check" htmlFor={`enq-session-${i}`}>
                <input id={`enq-session-${i}`} type="radio" name="enq-session" value={s.title} checked={v.session === s.title} onChange={set('session')} />
                <span><strong>{s.title}</strong> · {s.duration} · {s.price}</span>
              </label>
            ))}
            <label className="check" htmlFor="enq-session-unsure">
              <input id="enq-session-unsure" type="radio" name="enq-session" value="" checked={v.session === ''} onChange={set('session')} />
              <span>Not sure yet, I would like to talk first</span>
            </label>
          </div>
        </fieldset>
      ) : null}
      <div className="field">
        <label htmlFor="enq-name">Your name</label>
        <input id="enq-name" type="text" autoComplete="name" value={v.name} onChange={set('name')} maxLength={80} {...aria('name')} />
        {err('name')}
      </div>
      <div className="field">
        <label htmlFor="enq-email">Your email</label>
        <span className="hint">Only {firstName} and the Empatherapy team will see it.</span>
        <input id="enq-email" type="email" autoComplete="email" value={v.email} onChange={set('email')} maxLength={200} {...aria('email')} />
        {err('email')}
      </div>
      <div className="field">
        <label htmlFor="enq-message">Your message</label>
        <span className="hint">What is on your mind, what you are hoping for, and when suits you. A few sentences is plenty.</span>
        <textarea id="enq-message" value={v.message} onChange={set('message')} maxLength={1500} style={{ minHeight: '8rem' }} {...aria('message')} />
        {err('message')}
      </div>
      <div className="field">
        <label htmlFor="enq-where">Where are you? (optional)</label>
        <span className="hint">A town or country is plenty. It helps {firstName} say whether meeting in person is possible.</span>
        <input id="enq-where" type="text" autoComplete="off" value={v.where} onChange={set('where')} maxLength={120} />
      </div>
      {both ? (
        <fieldset className="field">
          <legend>How would you like to meet? (optional)</legend>
          <div className="row">
            {Object.entries(MEET_OPTIONS).map(([value, label]) => (
              <label key={value} className="check" htmlFor={`enq-meet-${value}`}>
                <input id={`enq-meet-${value}`} type="radio" name="enq-meet" value={value} checked={v.meet === value} onChange={set('meet')} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      {direct ? null : (<div className="field">
        <label htmlFor="enq-ref">Referral code (optional)</label>
        <span className="hint">If someone who knows {firstName} gave you a code, it may give you a discount on your first session.</span>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <input id="enq-ref" type="text" autoComplete="off" value={v.referral_code} onChange={(e) => { set('referral_code')(e); setRef(null); }} maxLength={14} style={{ maxWidth: '12rem', textTransform: 'uppercase' }} />
          <button type="button" className="btn btn--soft btn--sm" onClick={checkRef} disabled={!v.referral_code.trim() || ref?.state === 'checking'}>Check code</button>
        </div>
        <span role="status">
          {ref?.state === 'yes' ? <span style={{ color: 'var(--botanical-deep)' }}>Your code works: {ref.percent}% off your first session with {firstName}, from {ref.referrer}&rsquo;s circle.</span> : null}
          {ref?.state === 'no' ? <span style={{ color: 'var(--muted)' }}>That code does not give a discount here. You can still send your message.</span> : null}
          {ref?.state === 'limited' ? <span style={{ color: 'var(--muted)' }}>Please try again a little later.</span> : null}
        </span>
      </div>)}
      {hardTime ? <p className="demo-note" role="status">{SUPPORT_MESSAGE}</p> : null}
      {/* spam trap: people never see or fill this */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="enq-website">Leave this empty</label>
        <input id="enq-website" type="text" tabIndex={-1} autoComplete="off" value={v.website_url} onChange={set('website_url')} />
      </div>
      {direct ? (
        <p className="hint">Pressing the button opens your own email with your message written out to {firstName}. Nothing is sent until you press Send there, and this site keeps nothing. <a href="/privacy" target="_blank" rel="noopener">Privacy notice</a>.</p>
      ) : (<div className="field">
        <label className="check" htmlFor="enq-consent">
          <input id="enq-consent" type="checkbox" checked={v.consent} onChange={(e) => setV((s) => ({ ...s, consent: e.target.checked }))} {...aria('consent')} />
          <span>I am happy for Empatherapy to pass this message to {firstName}. Empatherapy&rsquo;s small team can also read it, only to keep things safe, and it is deleted after six months. <a href="/privacy" target="_blank" rel="noopener">Privacy notice</a>.</span>
        </label>
        {err('consent')}
      </div>)}
      <div className="row">
        <button type="submit" className="btn btn--honey" disabled={busy}>{busy ? 'Sending…' : direct ? 'Write it in my email' : 'Send message'}</button>
        <button type="button" className="btn btn--soft" onClick={() => setOpen(false)}>Cancel</button>
      </div>
      <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>{CRISIS_SHORT}</p>
    </form>
  );
}
