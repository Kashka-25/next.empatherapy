/**
 * Travel: where a travelling Alchemist will be, so Seekers can see when meeting in person is possible near them.
 *
 * A profile may carry `travel`, a list of stops:
 *   { place: 'Goa, India', from: '2026-12' | '2026-12-01', to?: '2027-01' | '2027-01-10', note?: string, confirm?: true }
 * A month on its own means the whole month: from the 1st, or to the last day. A stop with no `to` is open ended.
 * Stops that have ended are never shown. Dates are compared as calendar days (UTC), never times.
 * Pure functions, so the profile, the cards, the directory and the admin form all agree.
 */

const DATE = /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const isTravelDate = (s) => typeof s === 'string' && DATE.test(s) && (s.length === 7 || realDay(s));
const realDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d; };
const startOf = (s) => (s.length === 7 ? `${s}-01` : s);
const endOf = (s) => {
  if (s.length === 10) return s;
  const [y, m] = s.split('-').map(Number);
  return `${s}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`;
};
export const dayOf = (date = new Date()) => (typeof date === 'string' ? date.slice(0, 10) : date.toISOString().slice(0, 10));

/** A date as people say it: "January 2027" or "10 January 2027". */
export function sayDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return d ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`;
}

/** Stops that have not ended yet, soonest first, with the one happening today marked `now`. */
export function currentTravel(alchemist, today = new Date()) {
  const day = dayOf(today);
  return (alchemist?.travel ?? [])
    .filter((s) => s && s.place && isTravelDate(s.from) && (!s.to || isTravelDate(s.to)) && (!s.to || endOf(s.to) >= day))
    .sort((a, b) => startOf(a.from).localeCompare(startOf(b.from)))
    // Only one place is "now": the earliest stop already under way. A later stop that overlaps it
    // (a whole month that starts before the move) is still shown as coming up.
    .reduce((out, s) => {
      const now = startOf(s.from) <= day && !out.some((x) => x.now);
      out.push({ ...s, now });
      return out;
    }, []);
}

/** Where they are today, if they are on a stop. */
export const travelNow = (alchemist, today) => currentTravel(alchemist, today).find((s) => s.now) ?? null;

/** "Until 10 January 2027", "From March 2027", "1 to 20 March 2027", "March to May 2027". */
export function sayWhen(stop) {
  if (stop.now) return stop.to ? `Now, until ${sayDate(stop.to)}` : 'Now';
  if (!stop.to) return `From ${sayDate(stop.from)}`;
  const [fy, fm, fd] = stop.from.split('-').map(Number);
  const [ty, tm, td] = stop.to.split('-').map(Number);
  if (fy === ty && fm === tm && fd && td) return `${fd} to ${sayDate(stop.to)}`;
  if (fy === ty && !fd && !td) return fm === tm ? sayDate(stop.to) : `${MONTHS[fm - 1]} to ${sayDate(stop.to)}`;
  return `${sayDate(stop.from)} to ${sayDate(stop.to)}`;
}

/* ---------- the admin form: one stop per line as "Place | from | to | note", "(confirm)" at the end ---------- */
export function travelToForm(travel = []) {
  return travel.map((s) => [s.place, s.from, s.to ?? '', s.note ?? ''].join(' | ').replace(/( \| )+$/, '') + (s.confirm ? ' (confirm)' : '')).join('\n');
}

/** @returns {{stops: object[], error?: string}} */
export function travelFromForm(text, clean) {
  const stops = [];
  for (const raw of String(text ?? '').split(/\r?\n/).map((l) => clean(l, 400)).filter(Boolean).slice(0, 12)) {
    const m = /\s*\(confirm\)\s*$/i.exec(raw);
    const line = m ? raw.slice(0, m.index).trim() : raw;
    const [place, from, to, ...note] = line.split('|').map((x) => x.trim());
    if (!place || !from) return { stops, error: 'Each stop needs a place and a start date, written as "Place | from | to | note".' };
    if (!isTravelDate(from) || (to && !isTravelDate(to))) return { stops, error: `"${place}": write dates as 2027-01 (a whole month) or 2027-01-10.` };
    if (to && endOf(to) < startOf(from)) return { stops, error: `"${place}": the end date is before the start date.` };
    const stop = { place: place.slice(0, 80), from };
    if (to) stop.to = to;
    const n = note.join(' | ').slice(0, 200);
    if (n) stop.note = n;
    if (m) stop.confirm = true;
    stops.push(stop);
  }
  return { stops };
}
