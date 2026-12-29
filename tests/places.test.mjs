import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeOf, inPersonPlaces, placeOptions, byPlace, showPlaceFilter, placeFacts } from '../lib/places.mjs';
import { lookupEntries } from '../lib/modality-search.mjs';
import { alchemists } from '../data/alchemists.mjs';
import { modalities } from '../data/modalities.mjs';

const cassidy = alchemists.find((a) => a.id === 'alch-cassidy');
const dec = new Date('2026-12-29T09:00:00Z');
const masseuse = { id: 'alch-goa', name: 'A Goa masseuse', delivery_formats: ['in-person'], location: { label: 'Anjuna, Goa', region: 'goa' }, travel: [] };
const onlineOnly = { id: 'alch-online', name: 'Online only', delivery_formats: ['online'], location: { label: 'Online, based in Melbourne', region: 'melbourne' }, travel: [] };

test('a written place becomes the town before the comma; Travelling and Online are not places', () => {
  assert.deepEqual(placeOf('Goa, India'), { key: 'goa', label: 'Goa' });
  assert.deepEqual(placeOf('Blue Mountains, NSW'), { key: 'blue-mountains', label: 'Blue Mountains' });
  assert.equal(placeOf('Travelling'), null);
  assert.equal(placeOf('Online'), null);
});

test("Cassidy meets in person in Goa now and in Melbourne from January, and her home base Travelling is not a choice", () => {
  const p = inPersonPlaces(cassidy, dec);
  assert.deepEqual(p.map((x) => x.key), ['goa', 'melbourne']);
  assert.match(p[0].when, /^Now, until 27 January 2027$/);
  assert.match(p[1].when, /January 2027/);
  // After she leaves Goa, Goa is no longer a place she can be found.
  assert.deepEqual(inPersonPlaces(cassidy, new Date('2027-02-10')).map((x) => x.key), ['melbourne']);
});

test('someone who works only online is never found in person anywhere', () => {
  assert.deepEqual(inPersonPlaces(onlineOnly, dec), []);
});

test('the choices come from the profiles, each place once, A to Z', () => {
  assert.deepEqual(placeOptions([cassidy, masseuse, onlineOnly], dec), [{ value: 'goa', label: 'Goa' }, { value: 'melbourne', label: 'Melbourne' }]);
});

test('picking a place shows who is there in person, then who works online; nobody shows twice', () => {
  const list = [cassidy, masseuse, onlineOnly];
  const goa = byPlace(list, 'goa', dec);
  assert.deepEqual(goa.here.map((x) => x.alchemist.id), ['alch-cassidy', 'alch-goa']);
  assert.deepEqual(goa.online.map((a) => a.id), ['alch-online']);
  const mel = byPlace(list, 'melbourne', dec);
  assert.deepEqual(mel.here.map((x) => x.alchemist.id), ['alch-cassidy']);
  assert.deepEqual(mel.online.map((a) => a.id), ['alch-online']); // the masseuse is in person only, in Goa
  assert.equal(byPlace(list, '', dec).here.length, 3);
});

test('the filter stays hidden with only one Alchemist, and appears from two', () => {
  assert.equal(showPlaceFilter([cassidy], dec), false);
  assert.equal(showPlaceFilter([cassidy, masseuse], dec), true);
  assert.equal(showPlaceFilter([onlineOnly, { ...onlineOnly, id: 'x' }], dec), false); // no in-person place to pick
});

test('the modality look-up hands the browser only the place facts it needs', () => {
  const entries = lookupEntries(modalities, [cassidy]);
  const person = entries.flatMap((e) => e.alchemists).find((a) => a.id === 'alch-cassidy');
  assert.ok(person);
  assert.deepEqual(Object.keys(placeFacts(cassidy, dec)), ['places', 'online']);
  assert.equal(person.online, true);
  assert.ok(person.places.every((p) => Object.keys(p).join() === 'key,when'));
});

test('the pages use the location filter where visitors browse Alchemists', () => {
  assert.match(readFileSync(new URL('../components/alchemists/Directory.jsx', import.meta.url), 'utf8'), /PlacePicker/);
  assert.match(readFileSync(new URL('../app/page.jsx', import.meta.url), 'utf8'), /PlaceRow/);
  assert.match(readFileSync(new URL('../app/modalities/page.jsx', import.meta.url), 'utf8'), /placeOptions/);
});
