'use client';
import { useId, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import AlchemistAvatar from '@/components/alchemists/AlchemistAvatar';
import { Icon } from '@/components/art/Botanicals';
import { searchModalities } from '@/lib/modality-search.mjs';
import { PHOTO_QUALITY } from '@/lib/photos.mjs';
import PlacePicker from '@/components/alchemists/PlacePicker';
import SuggestModality from './SuggestModality';
import '@/styles/modality-lookup.css';

const MAX_SHOWN = 6;

/** One Alchemist in a result: their profile picture (or illustrated placeholder), name and what they offer. */
function Person({ a, where }) {
  return (
    <li>
      <Link href={`/alchemists/${a.slug}`} className="lookup-person">
        <span className="lookup-person__face" aria-hidden="true">
          {a.photo ? (
            <Image src={a.photo.src} alt="" width={a.photo.w} height={a.photo.h} sizes="64px" quality={PHOTO_QUALITY} style={a.photo.style ?? undefined} />
          ) : (
            <AlchemistAvatar alchemist={a} label={false} />
          )}
        </span>
        <span className="lookup-person__text">
          <strong>{a.name}</strong>
          {a.title ? <span>{a.title}</span> : null}
          {where ? <span className="lookup-person__where">{where}</span> : null}
          {a.demo ? <span className="tag tag--demo">Example profile</span> : null}
        </span>
      </Link>
    </li>
  );
}

/**
 * Look up a modality by typing, and see the Alchemists who offer it. Runs only in the visitor's browser:
 * what they type is never stored or sent anywhere. With `places` (shown from two Alchemists), a visitor can pick a
 * place: each practice then lists who meets in person there first, then who works online (Cassidy, 29 Dec 2026).
 */
export default function ModalityLookup({ entries, places = [] }) {
  const [q, setQ] = useState('');
  const [place, setPlace] = useState('');
  const placeLabel = places.find((p) => p.value === place)?.label;
  const people = (list) => {
    if (!place) return list.map((a) => ({ a, where: null }));
    const here = list.flatMap((a) => { const p = a.places?.find((x) => x.key === place); return p ? [{ a, where: `In person in ${placeLabel}${p.when ? `, ${p.when.charAt(0).toLowerCase()}${p.when.slice(1)}` : ''}` }] : []; });
    return [...here, ...list.filter((a) => a.online && !here.some((h) => h.a === a)).map((a) => ({ a, where: 'Online' }))];
  };
  const inputId = useId();
  const results = useMemo(() => searchModalities(entries, q), [entries, q]);
  const shown = results.slice(0, MAX_SHOWN);
  const typed = q.trim().length > 0;

  return (
    <div className="lookup">
      <form role="search" aria-label="Look up a modality" onSubmit={(e) => e.preventDefault()} className="lookup__form">
        <label htmlFor={inputId} className="filter-label">Look up a modality</label>
        <input
          id={inputId}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="For example: breathwork, Reiki, shadow work"
          autoComplete="off"
          enterKeyHint="search"
        />
        {places.length ? <PlacePicker options={places} value={place} onChange={setPlace} /> : null}
        {!typed ? (
          <div className="lookup__picks">
            <span className="lookup__picks-label">Or choose one</span>
            <div className="chips">
              {entries.map((e) => (
                <button key={e.slug} type="button" className="chip" onClick={() => setQ(e.name)}>{e.name}</button>
              ))}
            </div>
          </div>
        ) : null}
      </form>

      <p className="lookup__count" aria-live="polite">
        {typed ? (results.length ? (results.length === 1 ? '1 modality matches' : `${results.length} modalities match`) : '') : ''}
      </p>

      {typed && !results.length ? (
        <div className="empty">
          <h3>Nothing by that name yet</h3>
          <p>Try another word, or a feeling you&rsquo;d like support with, like stress or grief. If we&rsquo;re missing a practice, you can suggest it below.</p>
          <button type="button" className="btn btn--soft btn--sm" onClick={() => setQ('')}>Clear</button>
        </div>
      ) : null}

      {shown.length ? (
        <ul className="lookup__results">
          {shown.map((m) => (
            <li key={m.slug} className="lookup-result">
              <div className="lookup-result__head">
                <span className="modality-card__icon" aria-hidden="true"><Icon name={m.icon} /></span>
                <div>
                  <h3>{m.name}</h3>
                  <p>{m.short_description}</p>
                  <Link href={`/modalities/${m.slug}`} className="link-arrow">Read about {m.name}</Link>
                </div>
              </div>
              <div className="lookup-result__people">
                {(() => {
                  const found = people(m.alchemists);
                  return (
                    <>
                      <p className="eyebrow">{found.length ? `Alchemists who offer it${place ? ` in ${placeLabel} or online` : ''} (${found.length})` : 'Alchemists who offer it'}</p>
                      {found.length ? (
                        <ul className="lookup-people">{found.map(({ a, where }) => <Person key={a.id} a={a} where={where} />)}</ul>
                      ) : m.alchemists.length ? (
                        <p className="lookup-result__none">No one offers this in {placeLabel} or online yet.</p>
                      ) : (
                        <p className="lookup-result__none">No Alchemists offer this yet. <Link href="/become-an-alchemist">Become an Alchemist</Link></p>
                      )}
                    </>
                  );
                })()}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {results.length > MAX_SHOWN ? <p className="lookup__more">Showing {MAX_SHOWN} of {results.length}. Type a little more to narrow it down.</p> : null}

      <SuggestModality key={typed && !results.length ? 'open' : 'closed'} initialName={typed && !results.length ? q.trim() : ''} open={typed && !results.length} />
    </div>
  );
}
