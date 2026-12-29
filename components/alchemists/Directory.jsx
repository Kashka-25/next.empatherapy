'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import AlchemistCard from './AlchemistCard';
import PlacePicker from './PlacePicker';
import { filterAlchemists, curatedOrder } from '@/lib/directory.mjs';
import { byPlace, placeOptions, showPlaceFilter } from '@/lib/places.mjs';

const FORMATS = [{ v: '', l: 'Any format' }, { v: 'online', l: 'Online' }, { v: 'in-person', l: 'In person' }, { v: 'hybrid', l: 'Both online and in person' }];
const PRICES = [{ v: '', l: 'Any price' }, { v: '90', l: 'Up to $90' }, { v: '150', l: 'Up to $150' }, { v: '200', l: 'Up to $200' }];
const EMPTY = { query: '', modality: '', format: '', location: '', maxPrice: '' };

/**
 * The Alchemists, with search and filters once there are enough people for them to help. The location filter
 * (Cassidy, 29 Dec 2026) lists the places where Alchemists meet in person, taken from their profiles, and appears
 * from two Alchemists; picking a place shows who is there, then who works online, so online sessions never vanish.
 */
export default function Directory({ alchemists, modalities, showFilters = true }) {
  const [f, setF] = useState(EMPTY);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const places = useMemo(() => placeOptions(alchemists), [alchemists]);
  const showPlaces = showPlaceFilter(alchemists);
  // Every filter but the place narrows the list; the place then splits it into "there in person" and "online".
  const matched = useMemo(() => curatedOrder(filterAlchemists(alchemists, { ...f, location: '' }, modalities)), [alchemists, modalities, f]);
  const { here, online } = useMemo(() => byPlace(matched, f.location), [matched, f.location]);
  const placeLabel = places.find((p) => p.value === f.location)?.label;
  const count = here.length + online.length;
  const active = Object.values(f).some(Boolean);
  const clear = () => setF(EMPTY);
  const cards = (items) => <div className="grid-cards">{items.map(({ alchemist: a, place }) => <AlchemistCard key={a.id} alchemist={a} modalities={modalities} place={place} />)}</div>;

  return (
    <div>
      {showFilters ? <form className="filters" role="search" aria-label="Search Alchemists" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="q" className="filter-label">Search by name, practice or what you are curious about</label>
          <input id="q" type="search" value={f.query} onChange={set('query')} placeholder="For example: breath, grief, rest, nature" />
        </div>
        {showPlaces ? <PlacePicker options={places} value={f.location} onChange={(v) => setF((s) => ({ ...s, location: v }))} /> : null}
        <div className="filters__row">
          <div><label htmlFor="mod" className="filter-label">Practice</label>
            <select id="mod" value={f.modality} onChange={set('modality')}>
              <option value="">All practices</option>
              {modalities.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
            </select></div>
          <div><label htmlFor="fmt" className="filter-label">Format</label>
            <select id="fmt" value={f.format} onChange={set('format')}>{FORMATS.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select></div>
          <div><label htmlFor="price" className="filter-label">Price from</label>
            <select id="price" value={f.maxPrice} onChange={set('maxPrice')}>{PRICES.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select></div>
        </div>
      </form> : showPlaces ? (
        <div className="filters filters--places"><PlacePicker options={places} value={f.location} onChange={(v) => setF((s) => ({ ...s, location: v }))} /></div>
      ) : null}

      {showFilters || showPlaces ? (
        <div className="results-bar" aria-live="polite">
          <span>{count === 1 ? '1 Alchemist' : `${count} Alchemists`}{active ? ' match' : ''}</span>
          {active ? <button type="button" className="btn btn--soft btn--sm" onClick={clear}>Clear filters</button> : null}
        </div>
      ) : null}

      {count ? (
        f.location ? (
          <>
            {here.length ? <><h2 className="place-group">In person in {placeLabel}</h2>{cards(here)}</> : <p className="place-none">No one meets in person in {placeLabel} just yet.</p>}
            {online.length ? <><h2 className="place-group">Online, wherever you are</h2>{cards(online.map((a) => ({ alchemist: a, place: null })))}</> : null}
          </>
        ) : cards(here)
      ) : (
        <div className="empty">
          <h3>No Alchemists match just yet</h3>
          <p>Try fewer filters, or tell us what you&rsquo;re hoping to find and we&rsquo;ll suggest some paths.</p>
          <div className="row">
            <button type="button" className="btn btn--soft" onClick={clear}>Clear filters</button>
            <Link className="btn btn--honey" href="/discover">Begin your discovery</Link>
          </div>
        </div>
      )}
    </div>
  );
}
