'use client';
import { Children, useState } from 'react';
import PlacePicker from './PlacePicker';

/**
 * The homepage's row of Alchemist photos with the location filter above it (Cassidy, 29 Dec 2026). The server
 * draws each Alchemist (`children`, in the same order as `items`); this only chooses which show for a picked place:
 * those who meet in person there first, marked with where and when, then those who work online.
 * `items`: [{ id, places: [{key, when}], online }]. Without a place, the first `limit` show, as before.
 */
export default function PlaceRow({ items, options, show, className, limit = 3, children }) {
  const [place, setPlace] = useState('');
  const kids = Children.toArray(children);
  const label = options.find((o) => o.value === place)?.label;
  const rows = items.map((it, i) => ({ ...it, node: kids[i], here: place ? it.places.find((p) => p.key === place) : null }));
  // Everyone who meets in person at the picked place shows; online Alchemists fill the rest of the row.
  const here = rows.filter((r) => r.here);
  const shown = place ? [...here, ...rows.filter((r) => !r.here && r.online).slice(0, Math.max(0, limit - here.length))] : rows.slice(0, limit);
  return (
    <>
      {show ? <div className="place-row__picker"><PlacePicker options={options} value={place} onChange={setPlace} /></div> : null}
      {place && !shown.some((r) => r.here) ? <p className="place-none">No one meets in person in {label} just yet. These Alchemists work online.</p> : null}
      <ul className={className} data-count={shown.length}>
        {shown.map((r) => (
          <li key={r.id} className="alchemist-icon">
            {r.node}
            {place ? <span className="alchemist-icon__where">{r.here ? `In person in ${label}${r.here.when ? `, ${r.here.when.charAt(0).toLowerCase()}${r.here.when.slice(1)}` : ''}` : 'Online'}</span> : null}
          </li>
        ))}
      </ul>
    </>
  );
}
