'use client';
import { useState } from 'react';
import Link from 'next/link';
import { validateReview, displayName, SHOWN_AS, MAX_REVIEW } from '@/lib/review-rules.mjs';
import { detectCrisis } from '@/lib/matching/index.mjs';
import { SUPPORT_MESSAGE } from '@/lib/matching/vocabulary.mjs';

const blank = { website_url: '', name: '', text: '', shown_as: 'first', past_client: false, consent: false };

/**
 * A past client writes a review through the Alchemist's private link. The name is for the Alchemist only; the
 * reviewer chooses what shows. It is sent only after both boxes are ticked, and waits to be read before it shows.
 */
export default function ReviewForm({ alchemistId, firstName, token, profileHref }) {
  const [v, setV] = useState(blank);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null); // null | { support }
  const [problem, setProblem] = useState('');
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const err = (k) => (errors[k] ? <span className="error" id={`rev-${k}-err`} role="alert">{errors[k]}</span> : null);
  const aria = (k) => ({ 'aria-invalid': errors[k] ? 'true' : undefined, 'aria-describedby': errors[k] ? `rev-${k}-err` : undefined });
  const hardTime = detectCrisis(v.text);

  const submit = async (e) => {
    e.preventDefault();
    setProblem('');
    const r = validateReview(v);
    setErrors(r.errors);
    if (!r.valid) { document.getElementById(`rev-${Object.keys(r.errors)[0]}`)?.focus(); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...r.data, past_client: true, consent: true, alchemist_id: alchemistId, k: token, website_url: v.website_url }) });
      if (res.status === 201) { const body = await res.json().catch(() => ({})); setDone({ support: Boolean(body.support) || hardTime }); }
      else if (res.status === 400) { const body = await res.json().catch(() => ({})); setErrors(body.errors || {}); setProblem('Some answers need another look.'); }
      else if (res.status === 429) setProblem('A few reviews have been sent from here already. Please try again later.');
      else if (res.status === 404) setProblem(`This review link is no longer open. Please ask ${firstName} for a fresh one.`);
      else if (res.status === 503) setProblem('Reviews are not open on the site yet, so nothing was sent.');
      else setProblem('Something went wrong on our side. Please try again in a moment.');
    } catch {
      setProblem('We could not reach the server. Please check your connection and try again.');
    } finally { setBusy(false); }
  };

  if (done) {
    return (
      <div className="stack" role="status" style={{ gap: '0.8rem' }}>
        <h2 style={{ fontSize: '1.6rem' }}>Thank you</h2>
        <p>Your review is with {firstName}. It will appear on {firstName}&rsquo;s profile once it has been read, usually within a few days.</p>
        {done.support ? <p className="demo-note">{SUPPORT_MESSAGE}</p> : null}
        <Link href={profileHref} className="link-arrow" style={{ justifySelf: 'start' }}>Back to {firstName}&rsquo;s profile</Link>
      </div>
    );
  }

  const preview = displayName(v.name, v.shown_as);

  return (
    <form onSubmit={submit} noValidate className="stack" style={{ gap: '1rem' }} aria-label={`Review for ${firstName}`}>
      {problem ? <p className="error" role="alert">{problem}</p> : null}
      <div className="field">
        <label htmlFor="rev-text">Your review</label>
        <span className="hint">Please share your experience of the sessions rather than health results, and leave out anything private about you or anyone else.</span>
        <textarea id="rev-text" value={v.text} onChange={set('text')} maxLength={MAX_REVIEW} style={{ minHeight: '9rem' }} {...aria('text')} />
        {err('text')}
      </div>
      {hardTime ? <p className="demo-note" role="status">{SUPPORT_MESSAGE}</p> : null}
      <div className="field">
        <label htmlFor="rev-name">Your name</label>
        <span className="hint">So {firstName} knows who it is from. It is never shown on the site.</span>
        <input id="rev-name" type="text" autoComplete="name" value={v.name} onChange={set('name')} maxLength={80} {...aria('name')} />
        {err('name')}
      </div>
      <fieldset className="field" id="rev-shown_as">
        <legend>How should your name show?</legend>
        <div className="stack" style={{ gap: '0.4rem' }}>
          {Object.entries(SHOWN_AS).map(([value, label]) => (
            <label key={value} className="check" htmlFor={`rev-shown-${value}`}>
              <input id={`rev-shown-${value}`} type="radio" name="rev-shown" value={value} checked={v.shown_as === value} onChange={set('shown_as')} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <span className="hint" aria-live="polite">Your review will be signed: <strong>{preview}</strong></span>
        {err('shown_as')}
      </fieldset>
      {/* spam trap: people never see or fill this */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="rev-website">Leave this empty</label>
        <input id="rev-website" type="text" tabIndex={-1} autoComplete="off" value={v.website_url} onChange={set('website_url')} />
      </div>
      <div className="field">
        <label className="check" htmlFor="rev-past_client">
          <input id="rev-past_client" type="checkbox" checked={v.past_client} onChange={set('past_client')} {...aria('past_client')} />
          <span>I worked with {firstName} myself, and this is my own honest experience. I am not family, staff or paid for this review.</span>
        </label>
        {err('past_client')}
      </div>
      <div className="field">
        <label className="check" htmlFor="rev-consent">
          <input id="rev-consent" type="checkbox" checked={v.consent} onChange={set('consent')} {...aria('consent')} />
          <span>I agree to my review being shown on {firstName}&rsquo;s Empatherapy profile, signed as I chose above. I can ask for it to be taken down at any time. <a href="/privacy#reviews" target="_blank" rel="noopener">Privacy notice</a>.</span>
        </label>
        {err('consent')}
      </div>
      <button type="submit" className="btn btn--honey btn--lg" disabled={busy} style={{ justifySelf: 'start' }}>{busy ? 'Sending' : 'Send my review'}</button>
    </form>
  );
}
