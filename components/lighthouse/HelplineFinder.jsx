'use client';
import { useMemo, useState } from 'react';
import { HELPLINES, CHECKED, ELSEWHERE, findCountries, telOf } from '@/lib/helplines.mjs';

/**
 * "Find a helpline in your country" (Cassidy, 22 Dec 2026): opens to a search box and a country list. Choosing a
 * country shows its emergency number and crisis lines, each one a tap to call. Nothing is stored or sent anywhere.
 */
export default function HelplineFinder() {
  const [q, setQ] = useState('');
  const [country, setCountry] = useState('');
  const matches = useMemo(() => findCountries(q), [q]);
  const chosen = HELPLINES.find((h) => h.country === country) ?? (q.trim() && matches.length === 1 ? matches[0] : null);

  return (
    <details className="helplines">
      <summary>Find a crisis line in your country</summary>
      <div className="helplines__body">
        <div className="helplines__controls">
          <label className="sr-only" htmlFor="hl-search">Search for your country</label>
          <input id="hl-search" type="search" placeholder="Search your country" value={q} autoComplete="off"
            onChange={(e) => { setQ(e.target.value); setCountry(''); }} />
          <label className="sr-only" htmlFor="hl-country">Choose your country</label>
          <select id="hl-country" value={chosen?.country ?? ''} onChange={(e) => setCountry(e.target.value)}>
            <option value="">{matches.length ? 'Choose your country' : 'No match: see below'}</option>
            {matches.map((h) => <option key={h.country} value={h.country}>{h.country}</option>)}
          </select>
        </div>
        <div aria-live="polite">
          {chosen ? (
            <div className="helplines__result">
              <h4>{chosen.country}</h4>
              <p>In danger right now: call <a href={telOf(chosen.emergency.split(/[ ,]/)[0])}><strong>{chosen.emergency}</strong></a>.</p>
              <ul>
                {chosen.lines.map((l) => (
                  <li key={l.number}><strong>{l.name}:</strong> <a href={telOf(l.number)}>{l.number}</a>{l.hours ? ` (${l.hours})` : ''}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <p className="helplines__note">Not listed? <a href={ELSEWHERE.url} rel="noopener noreferrer" target="_blank">{ELSEWHERE.name}</a> has free helplines for most countries. Numbers checked on {CHECKED}.</p>
      </div>
    </details>
  );
}
