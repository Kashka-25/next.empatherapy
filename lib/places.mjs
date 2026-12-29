/**
 * The location filter (Cassidy, 29 Dec 2026: "a location filter for when i have more alchemists that are location
 * based like masseuse in goa"). A visitor picks a place and sees who offers in-person sessions there, with the
 * Alchemists who work online shown beside them, because online sessions reach every place.
 *
 * The places come from the profiles themselves, never from a fixed list: an Alchemist's home base (its region,
 * when they work in person) and the stops in "Where you will be" that have not ended yet. Pure functions, so the
 * directory, the homepage, the modality look-up and the tests all agree. Runs in the visitor's browser; the place
 * a visitor picks is never stored or sent anywhere.
 */
import { currentTravel, sayWhen } from './travel.mjs';

const slug = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const titleCase = (s) => s.split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

/** Home bases that are not one place, so they never become a choice in the filter. */
const NOT_A_PLACE = new Set(['', 'travelling', 'traveling', 'online', 'anywhere', 'worldwide', 'various']);

/** The place a visitor would pick for a written place: the town before the first comma ("Goa, India" is Goa). */
export function placeOf(text) {
  const first = String(text ?? '').split(',')[0].trim();
  const key = slug(first);
  return NOT_A_PLACE.has(key) ? null : { key, label: titleCase(key) };
}

export const worksInPerson = (a) => (a?.delivery_formats ?? []).includes('in-person');
export const worksOnline = (a) => (a?.delivery_formats ?? []).includes('online');

/**
 * Where an Alchemist offers in-person sessions: their home base first, then where they will be, each place once.
 * A travel stop carries `when` ("Now, until 27 January 2027", "From January 2027").
 */
export function inPersonPlaces(a, today = new Date()) {
  if (!worksInPerson(a)) return [];
  const out = [];
  const add = (p, when = null) => { if (p && !out.some((x) => x.key === p.key)) out.push({ ...p, when }); };
  const region = slug(a.location?.region || '');
  add(NOT_A_PLACE.has(region) ? null : { key: region, label: titleCase(region) });
  for (const stop of currentTravel(a, today)) add(placeOf(stop.place), sayWhen(stop));
  return out;
}

/** Every place someone can be met in person, A to Z, for the filter's choices. */
export function placeOptions(list, today = new Date()) {
  const seen = new Map();
  for (const a of list) for (const p of inPersonPlaces(a, today)) if (!seen.has(p.key)) seen.set(p.key, { value: p.key, label: p.label });
  return [...seen.values()].sort((x, y) => x.label.localeCompare(y.label));
}

/**
 * Who to show for a chosen place: those who meet in person there (with when, for a travel stop), then those who
 * work online. Someone who does both and is there appears once, in the first group. No place chosen: everyone.
 */
export function byPlace(list, key, today = new Date()) {
  if (!key) return { here: list.map((a) => ({ alchemist: a, place: null })), online: [] };
  const here = [];
  const online = [];
  for (const a of list) {
    const place = inPersonPlaces(a, today).find((p) => p.key === key);
    if (place) here.push({ alchemist: a, place });
    else if (worksOnline(a)) online.push(a);
  }
  return { here, online };
}

/**
 * The filter stays out of sight until it can make a difference: two or more Alchemists, and at least one place
 * where someone meets in person. With only Cassidy, every choice would show the same one person.
 */
export const showPlaceFilter = (list, today = new Date()) => list.length >= 2 && placeOptions(list, today).length > 0;

/** The small part of a profile the browser needs to filter by place (for lists that hand over only public details). */
export const placeFacts = (a, today = new Date()) => ({ places: inPersonPlaces(a, today).map((p) => ({ key: p.key, when: p.when })), online: worksOnline(a) });
