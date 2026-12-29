'use client';
import { useState } from 'react';
import { PRICE_KINDS, DEFAULT_SLIDING_NOTE, sessionsFromText, sessionsToText, travelFromText, travelToText } from '@/lib/pricing-rows.mjs';

const blankSession = { title: '', duration: '', kind: 'fixed', amount: '', description: '', confirm: false };
const blankStop = { place: '', from: '', to: '', note: '', confirm: false };

/** Sessions as rows: a name, a length, and a price, a sliding scale or "By donation". Posts as pricing_sessions. */
export function SessionRows({ value, error, portal = false }) {
  const [rows, setRows] = useState(() => { const r = sessionsFromText(value); return r.length ? r : [{ ...blankSession }]; });
  const set = (i, k) => (e) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } : r)));
  return (
    <fieldset className="field rows-editor" aria-describedby={error ? 'pricing_sessions-err' : undefined}>
      <legend>Sessions and prices</legend>
      <span className="hint">Each session can have its own price, follow your sliding scale, or be by donation. Prices are in AUD.</span>
      <input type="hidden" name="pricing_sessions" value={sessionsToText(rows)} />
      {rows.map((r, i) => (
        <div className="row-card" key={i}>
          <div className="filters__row">
            <label className="field"><span>Session name</span><input value={r.title} onChange={set(i, 'title')} maxLength={80} placeholder="For example One-to-one session" /></label>
            <label className="field"><span>Length</span><input value={r.duration} onChange={set(i, 'duration')} maxLength={30} placeholder="60 min" /></label>
          </div>
          <fieldset className="field">
            <legend className="sr-only">How {r.title || 'this session'} is paid for</legend>
            <div className="chips">
              {Object.entries(PRICE_KINDS).map(([k, l]) => (
                <label key={k} className="check chip-choice"><input type="radio" name={`kind-${i}`} value={k} checked={r.kind === k} onChange={set(i, 'kind')} /><span>{l}</span></label>
              ))}
            </div>
          </fieldset>
          {r.kind === 'fixed' ? (
            <label className="field" style={{ maxWidth: '12rem' }}><span>Price (AUD)</span><input inputMode="numeric" value={r.amount} onChange={set(i, 'amount')} maxLength={6} placeholder="120" /></label>
          ) : null}
          <label className="field"><span>What happens in it</span><textarea value={r.description} onChange={set(i, 'description')} maxLength={240} rows={2} /></label>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            {portal ? <span /> : <label className="check"><input type="checkbox" checked={r.confirm} onChange={set(i, 'confirm')} /><span>Price still to be checked</span></label>}
            <button type="button" className="btn btn--soft btn--sm" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} disabled={rows.length === 1}>Remove</button>
          </div>
        </div>
      ))}
      {rows.length < 8 ? <button type="button" className="btn btn--outline btn--sm" style={{ justifySelf: 'start' }} onClick={() => setRows((rs) => [...rs, { ...blankSession }])}>Add a session</button> : null}
      {error ? <span className="error" id="pricing_sessions-err" role="alert">{error}</span> : null}
    </fieldset>
  );
}

/** The sliding scale: on or off, and either the default wording or the Alchemist's own. */
export function SlidingScale({ on, note, error }) {
  const [enabled, setEnabled] = useState(Boolean(on));
  const [wording, setWording] = useState(note ? 'own' : 'default');
  return (
    <fieldset className="field rows-editor">
      <legend>Sliding scale</legend>
      <label className="check"><input type="checkbox" name="pricing_sliding" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /><span>Offer a sliding scale, so people can pay what fits their means</span></label>
      {enabled ? (
        <>
          <input type="hidden" name="pricing_sliding_wording" value={wording} />
          <div className="chips">
            <label className="check chip-choice"><input type="radio" name="sliding-wording" checked={wording === 'default'} onChange={() => setWording('default')} /><span>Use the default wording</span></label>
            <label className="check chip-choice"><input type="radio" name="sliding-wording" checked={wording === 'own'} onChange={() => setWording('own')} /><span>In my own words</span></label>
          </div>
          {wording === 'default' ? (
            <p className="hint">Shown on the profile: &ldquo;{DEFAULT_SLIDING_NOTE} If cost is in the way, say so when you reach out.&rdquo;</p>
          ) : (
            <label className="field"><span>Your sliding scale note</span><textarea name="pricing_sliding_note" defaultValue={note ?? ''} maxLength={600} rows={3} placeholder="For example how to choose a price, or that people where living costs are lower pay less." /></label>
          )}
        </>
      ) : null}
      {error ? <span className="error" role="alert">{error}</span> : null}
    </fieldset>
  );
}

/** Where a travelling Alchemist will be, as rows. Posts as travel. */
export function TravelRows({ value, error, portal = false }) {
  const [rows, setRows] = useState(() => travelFromText(value));
  const set = (i, k) => (e) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } : r)));
  return (
    <fieldset className="field rows-editor" aria-describedby={error ? 'travel-err' : undefined}>
      <legend>Where you will be (optional, for travelling Alchemists)</legend>
      <span className="hint">Dates as 2027-01 for a whole month, or 2027-01-27 for a day. Leave the end empty if you are not sure. Stops that have ended disappear by themselves. If you work in person, each place shows in the location filter, by the town before the comma.</span>
      <input type="hidden" name="travel" value={travelToText(rows)} />
      {rows.map((r, i) => (
        <div className="row-card" key={i}>
          <div className="filters__row">
            <label className="field"><span>Place</span><input value={r.place} onChange={set(i, 'place')} maxLength={80} placeholder="Goa, India" /></label>
            <label className="field"><span>From</span><input value={r.from} onChange={set(i, 'from')} maxLength={10} placeholder="2027-01" /></label>
            <label className="field"><span>Until (optional)</span><input value={r.to} onChange={set(i, 'to')} maxLength={10} placeholder="2027-01-27" /></label>
          </div>
          <label className="field"><span>Note (optional)</span><input value={r.note} onChange={set(i, 'note')} maxLength={200} placeholder="In person while I am here" /></label>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            {portal ? <span /> : <label className="check"><input type="checkbox" checked={r.confirm} onChange={set(i, 'confirm')} /><span>Still to be checked</span></label>}
            <button type="button" className="btn btn--soft btn--sm" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>Remove</button>
          </div>
        </div>
      ))}
      {rows.length < 12 ? <button type="button" className="btn btn--outline btn--sm" style={{ justifySelf: 'start' }} onClick={() => setRows((rs) => [...rs, { ...blankStop }])}>Add a place</button> : null}
      {error ? <span className="error" id="travel-err" role="alert">{error}</span> : null}
    </fieldset>
  );
}
