'use client';
import { useId } from 'react';

/**
 * The location filter's choices, as a row of chips: "Anywhere" (everyone, online included) and each place where an
 * Alchemist meets people in person. The choice stays in the browser and is never stored or sent.
 */
export default function PlacePicker({ options, value, onChange, label = 'Where would you like to meet?' }) {
  const id = useId();
  return (
    <div className="place-picker" role="group" aria-labelledby={id}>
      <span id={id} className="filter-label">{label}</span>
      <div className="chips">
        <button type="button" className="chip" aria-pressed={!value} onClick={() => onChange('')}>Anywhere or online</button>
        {options.map((o) => (
          <button key={o.value} type="button" className="chip" aria-pressed={value === o.value} onClick={() => onChange(value === o.value ? '' : o.value)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}
