'use client';
import { useEffect, useId, useState } from 'react';

const ERRORS = {
  too_many: 'Thank you for all your suggestions. Please try again a little later.',
  full: 'We have a lot of suggestions to read just now. Please try again in a few days.',
  not_open: 'Suggestions are not open yet. You can email hello@empatherapy.co instead.',
};

/**
 * "Suggest a modality": lets a visitor tell us about a practice the library is missing. Keeps only the practice's
 * name and an optional note (see lib/modality-suggestions.mjs and /privacy#suggestions).
 */
export default function SuggestModality({ initialName = '', open: startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  const [name, setName] = useState(initialName);
  const [note, setNote] = useState('');
  const [trap, setTrap] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const id = useId();

  useEffect(() => { if (state.status === 'idle') setName(initialName); }, [initialName]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(e) {
    e.preventDefault();
    if (name.trim().length < 2) { setState({ status: 'error', fields: { name: 'Tell us the name of the practice.' } }); return; }
    setState({ status: 'sending' });
    try {
      const res = await fetch('/api/modality-suggestions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, note, website_url: trap }) });
      if (res.ok) { setState({ status: 'sent', name: name.trim() }); return; }
      const body = await res.json().catch(() => ({}));
      setState({ status: 'error', message: ERRORS[body.error] ?? (body.errors ? null : 'That did not send. Please try again.'), fields: body.errors });
    } catch {
      setState({ status: 'error', message: 'That did not send. Please check your connection and try again.' });
    }
  }

  if (state.status === 'sent') {
    return (
      <div className="suggest suggest--done" role="status">
        <p className="hand">Thank you</p>
        <p>We&rsquo;ll look into <strong>{state.name}</strong>. Suggestions like yours help the library grow.</p>
        <button type="button" className="btn btn--soft btn--sm" onClick={() => { setState({ status: 'idle' }); setName(''); setNote(''); }}>Suggest another</button>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="suggest suggest--closed">
        <p><strong>Can&rsquo;t find a practice?</strong> Help us build the library.</p>
        <button type="button" className="btn btn--soft btn--sm" onClick={() => setOpen(true)} aria-expanded="false">Suggest a modality</button>
      </div>
    );
  }

  const busy = state.status === 'sending';
  return (
    <form className="suggest" onSubmit={send} noValidate>
      <h3>Suggest a modality</h3>
      <p className="suggest__hint">Tell us about a practice we&rsquo;re missing. We only keep what you write here, so please leave out names and contact details.</p>
      <div className="field">
        <label htmlFor={`${id}-name`}>Name of the practice</label>
        <input id={`${id}-name`} type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required aria-invalid={state.fields?.name ? 'true' : undefined} aria-describedby={state.fields?.name ? `${id}-name-err` : undefined} />
        {state.fields?.name ? <p className="error" id={`${id}-name-err`}>{state.fields.name}</p> : null}
      </div>
      <div className="field">
        <label htmlFor={`${id}-note`}>Anything we should know? <span className="suggest__optional">(optional)</span></label>
        <textarea id={`${id}-note`} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={600} placeholder="What it is, or why it helped you" />
        {state.fields?.note ? <p className="error">{state.fields.note}</p> : null}
      </div>
      <div className="suggest__trap" aria-hidden="true">
        <label htmlFor={`${id}-web`}>Leave this empty</label>
        <input id={`${id}-web`} type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </div>
      {state.message ? <p className="error" role="alert">{state.message}</p> : null}
      <div className="row">
        <button type="submit" className="btn btn--honey btn--sm" disabled={busy}>{busy ? 'Sending' : 'Send suggestion'}</button>
        <button type="button" className="btn btn--soft btn--sm" onClick={() => setOpen(false)} disabled={busy}>Not now</button>
      </div>
    </form>
  );
}
