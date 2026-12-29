import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { currentTravel, travelNow, sayWhen, sayDate, isTravelDate, travelToForm, travelFromForm } from '../lib/travel.mjs';
import { clean } from '../lib/validation.mjs';
import { alchemistToForm, validateAlchemist } from '../lib/admin-content.mjs';
import { alchemists } from '../data/alchemists.mjs';
import { modalities } from '../data/modalities.mjs';
import { filterAlchemists } from '../lib/directory.mjs';
import { placeAndFormat } from '../lib/content.mjs';
import { validateEnquiry, enquiryMailto } from '../lib/enquiries.mjs';
import { alchemistEmail } from '../lib/notify.mjs';

const traveller = {
  ...alchemists.find((a) => a.id === 'alch-cassidy'),
  travel: [
    { place: 'Australia', from: '2027-01-12', note: 'Sydney first' },
    { place: 'Goa, India', from: '2026-12', to: '2027-01-11' },
    { place: 'Lisbon, Portugal', from: '2026-09', to: '2026-11' },
  ],
};
const ctx = { modalities, alchemists };

test('dates: a month or a real day, nothing else', () => {
  for (const ok of ['2027-01', '2027-01-31', '2028-02-29']) assert.equal(isTravelDate(ok), true, ok);
  for (const bad of ['2027-1', '2027-13', '2027-02-30', '2027-02-29', '27-01-01', 'soon', '', null]) assert.equal(isTravelDate(bad), false, String(bad));
  assert.equal(sayDate('2027-01'), 'January 2027');
  assert.equal(sayDate('2027-01-09'), '9 January 2027');
});

test('ended stops disappear, the current one is marked, soonest first', () => {
  const list = currentTravel(traveller, new Date('2026-12-21T10:00:00Z'));
  assert.deepEqual(list.map((s) => s.place), ['Goa, India', 'Australia']);
  assert.equal(list[0].now, true);
  assert.equal(list[1].now, false);
  assert.equal(travelNow(traveller, '2026-12-21').place, 'Goa, India');
  assert.equal(travelNow(traveller, '2027-01-11').place, 'Goa, India', 'the last day still counts');
  assert.equal(travelNow(traveller, '2027-01-12').place, 'Australia');
  assert.equal(travelNow({ ...traveller, travel: undefined }, '2026-12-21'), null);
  assert.equal(currentTravel({ travel: [{ place: 'Somewhere', from: '2027-01', to: '2026-12' }, { place: 'Broken', from: 'soon' }] }, '2026-12-21').length, 1, 'bad dates are skipped, never shown');
});

test('a month on its own lasts the whole month', () => {
  const a = { travel: [{ place: 'Bali', from: '2027-03', to: '2027-03' }] };
  assert.equal(travelNow(a, '2027-03-31').place, 'Bali');
  assert.equal(currentTravel(a, '2027-04-01').length, 0);
});

test('when a stop happens, said plainly', () => {
  assert.equal(sayWhen({ now: true, to: '2027-01-11' }), 'Now, until 11 January 2027');
  assert.equal(sayWhen({ now: true }), 'Now');
  assert.equal(sayWhen({ from: '2027-01' }), 'From January 2027');
  assert.equal(sayWhen({ from: '2027-03-01', to: '2027-03-20' }), '1 to 20 March 2027');
  assert.equal(sayWhen({ from: '2027-03', to: '2027-05' }), 'March to May 2027');
  assert.equal(sayWhen({ from: '2027-04', to: '2027-04' }), 'April 2027');
  assert.equal(sayWhen({ from: '2027-11-20', to: '2028-01-05' }), '20 November 2027 to 5 January 2028');
});

test('the admin form round trip keeps travel exactly, confirm marks included', () => {
  const withConfirm = { ...traveller, travel: [{ place: 'Goa, India', from: '2026-12', to: '2027-01', note: 'North Goa | by the sea', confirm: true }, { place: 'Australia', from: '2027-01' }] };
  const r = validateAlchemist(alchemistToForm(withConfirm), withConfirm, ctx);
  assert.deepEqual(r.errors, {});
  assert.deepEqual(r.record, withConfirm);
  assert.equal(travelToForm(withConfirm.travel), 'Goa, India | 2026-12 | 2027-01 | North Goa | by the sea (confirm)\nAustralia | 2027-01');
});

test('the admin form explains a stop it cannot read, and clearing it removes travel', () => {
  const form = alchemistToForm(traveller);
  assert.match(validateAlchemist({ ...form, travel: 'Goa' }, traveller, ctx).errors.travel, /place and a start date/);
  assert.match(validateAlchemist({ ...form, travel: 'Goa | next week' }, traveller, ctx).errors.travel, /2027-01/);
  assert.match(validateAlchemist({ ...form, travel: 'Goa | 2027-02 | 2027-01' }, traveller, ctx).errors.travel, /before the start/);
  const cleared = validateAlchemist({ ...form, travel: '' }, traveller, ctx);
  assert.deepEqual(cleared.errors, {});
  assert.equal('travel' in cleared.record, false);
  assert.equal(travelFromForm('a | 2027-01\n\n b | 2027-02-01 | | quiet', clean).stops.length, 2);
});

test('the directory finds a travelling Alchemist by where they are going, and cards say where they are now', () => {
  const list = [traveller];
  assert.equal(filterAlchemists(list, { location: 'goa' }).length, 1);
  assert.equal(filterAlchemists(list, { location: 'australia' }).length, 1);
  assert.equal(filterAlchemists(list, { location: 'lisbon' }).length, 0, 'a stop that has ended is not a place to find them');
  assert.match(placeAndFormat(traveller, new Date('2026-12-21')), /^Now in Goa, India · /);
  assert.match(placeAndFormat({ ...traveller, travel: [] }), /^Travelling · /);
});

test("Cassidy's travel: Goa until 27 January 2027, then Melbourne", () => {
  const cass = alchemists.find((a) => a.id === 'alch-cassidy');
  assert.equal(travelNow(cass, '2027-01-27').place, 'Goa, India');
  assert.equal(travelNow(cass, '2027-01-28').place, 'Melbourne, Australia');
  assert.equal(sayWhen(currentTravel(cass, '2026-12-21')[0]), 'Now, until 27 January 2027');
  const jan = currentTravel(cass, '2027-01-10');
  assert.deepEqual(jan.map((s) => s.now), [true, false], 'only one place is now, even when the next stop starts with the month');
  assert.equal(sayWhen(jan[1]), 'From January 2027');
});

const good = { name: 'Alex Rivers', email: 'alex@example.com', message: 'I would love to talk about feeling overwhelmed lately.', consent: true };

test('an enquiry can say where the Seeker is and how they would like to meet, and both are optional', () => {
  assert.equal('where' in validateEnquiry(good).data, false);
  const d = validateEnquiry({ ...good, where: ' Anjuna <b>Goa</b> ', meet: 'in-person' }).data;
  assert.equal(d.where, 'Anjuna bGoa/b');
  assert.equal(d.meet, 'in-person');
  assert.equal('meet' in validateEnquiry({ ...good, meet: 'toString' }).data, false, 'only the three real choices');
  assert.equal('meet' in validateEnquiry({ ...good, meet: 'teleport' }).data, false);
});

test('the Alchemist email includes where they are and how they would like to meet', () => {
  const mail = alchemistEmail({ id: 'e1', name: 'Alex', email: 'alex@example.com', message: 'Hello there', where: 'Goa', meet: 'either' }, traveller, {});
  assert.match(mail.text, /They are in Goa/);
  assert.match(mail.text, /would like to meet online or in person, whichever suits/);
  assert.doesNotMatch(alchemistEmail({ id: 'e1', name: 'Alex', email: 'a@b.co', message: 'Hi' }, traveller, {}).text, /They are in/);
});

test('while site enquiries are closed, the email fallback carries the whole message to the right address', () => {
  const link = enquiryMailto('hello@empatherapy.co', 'Cassidy', validateEnquiry({ ...good, where: 'Goa', meet: 'online' }).data);
  assert.ok(link.startsWith('mailto:hello@empatherapy.co?subject='));
  const body = decodeURIComponent(new URL(link).searchParams.get('body') ?? link.split('body=')[1]);
  assert.match(body, /^Hello Cassidy,/);
  assert.match(body, /feeling overwhelmed/);
  assert.match(body, /Where I am: Goa/);
  assert.match(body, /How I would like to meet: Online/);
  assert.match(decodeURIComponent(link), /Enquiry from Alex Rivers via Empatherapy/);
  assert.ok(!enquiryMailto('a@b.co?cc=x@y.z', 'C', validateEnquiry(good).data).includes('?cc='), 'the address cannot smuggle in extra fields');
});

/* ---------- sliding scale ---------- */
import { matchSeeker } from '../lib/matching/index.mjs';
import { priceFrom } from '../lib/content.mjs';

test('a sliding scale survives the admin round trip, and unticking it removes it', () => {
  const cass = alchemists.find((a) => a.id === 'alch-cassidy');
  assert.equal(cass.pricing.sliding_scale, true);
  const form = alchemistToForm(cass);
  assert.equal(form.pricing_sliding, 'on');
  assert.deepEqual(validateAlchemist(form, cass, ctx).record, cass);
  const off = validateAlchemist({ ...form, pricing_sliding: '' }, cass, ctx).record;
  assert.equal('sliding_scale' in off.pricing, false);
  assert.equal('sliding_note' in off.pricing, false);
});

test('cards say when prices are on a sliding scale', () => {
  const cass = alchemists.find((a) => a.id === 'alch-cassidy');
  assert.match(priceFrom(cass), /sliding scale$/);
  assert.doesNotMatch(priceFrom({ ...cass, pricing: { ...cass.pricing, sliding_scale: undefined } }), /sliding/);
});

test('discovery: a Seeker in Goa meeting in person, on a small budget, still finds a travelling Alchemist with a sliding scale', () => {
  const cass = { ...alchemists.find((a) => a.id === 'alch-cassidy'), travel: [{ place: 'Goa, India', from: '2026-01', to: '2099-12' }] };
  const input = { experience: 'I feel overwhelmed by my emotions and want to understand myself', practical: { format: 'in-person', location: 'Goa', budget: 20 } };
  const r = matchSeeker(input, { modalities, alchemists: [cass] });
  assert.equal(r.excluded.find((x) => x.id === cass.id), undefined, JSON.stringify(r.excluded));
  const hit = r.alchemists.find((x) => (x.alchemist ?? x).id === cass.id);
  if (hit) assert.doesNotMatch(JSON.stringify(hit), /Above your budget/);
  const far = matchSeeker(input, { modalities, alchemists: [{ ...cass, travel: [] }] });
  assert.ok(far.excluded.some((x) => x.id === cass.id), 'without the Goa stop, in person in Goa is not possible');
});

test("a by-donation lowest price reads as a donation, never as $0", () => {
  const cass = alchemists.find((a) => a.id === 'alch-cassidy');
  assert.equal(cass.pricing.from, 0);
  assert.equal(priceFrom(cass), 'from a donation · sliding scale');
  assert.ok(cass.pricing.sessions.some((s) => s.title === 'IntoTheLighthouse' && s.duration === '15 min' && s.price === 'By donation' && /not crisis care/i.test(s.description)));
});

test('a booking request carries the chosen session to the email and the fallback link', () => {
  const d = validateEnquiry({ ...good, session: 'IntoTheLighthouse' }).data;
  assert.equal(d.session, 'IntoTheLighthouse');
  assert.equal('session' in validateEnquiry(good).data, false);
  const link = decodeURIComponent(enquiryMailto('hello@empatherapy.co', 'Cassidy', d));
  assert.match(link, /Booking request: IntoTheLighthouse, from Alex Rivers/);
  assert.match(link, /I would like to book: IntoTheLighthouse/);
  const cass = alchemists.find((a) => a.id === 'alch-cassidy');
  assert.match(alchemistEmail({ id: 'e1', name: 'Alex', email: 'a@b.co', message: 'Hi', session: 'IntoTheLighthouse' }, cass, {}).text, /would love to connect, ideally for IntoTheLighthouse\./);
});

test('while the site stores nothing, booking is one press into the Seeker\'s own email, and Copy covers anyone without an email app', async () => {
  const { enquiryText, enquiryMailto } = await import('../lib/enquiries.mjs');
  const data = { name: 'Asha', email: 'asha@example.com', message: 'Could we meet next week?', session: 'Trial session', where: 'Goa', meet: 'in-person' };
  const text = enquiryText('Cassidy', data);
  assert.match(text, /^Subject: Booking request: Trial session, from Asha/);
  assert.match(text, /I would like to book: Trial session/);
  assert.match(decodeURIComponent(enquiryMailto('hello@empatherapy.co', 'Cassidy', data)), /Hello Cassidy,\n\nI would like to book: Trial session/);
  const form = readFileSync(new URL('../components/alchemists/EnquiryForm.jsx', import.meta.url), 'utf8');
  assert.match(form, /emailOnly = false/);
  assert.match(form, /Write it in my email/);
  assert.match(form, /Copy my message/);
  assert.match(form, /window\.location\.href = enquiryMailto/, 'opens inside the press');
  for (const p of ['app/book/page.jsx', 'app/alchemists/[slug]/page.jsx']) {
    assert.match(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), /emailOnly=\{enquiriesByEmail\(\)\}/, p);
  }
});

test('crisis signposting is worldwide wherever Seekers read it, not Australia-only', async () => {
  const { CRISIS_SHORT, CRISIS_EMAIL } = await import('../lib/crisis.mjs');
  for (const t of [CRISIS_SHORT, CRISIS_EMAIL]) { assert.match(t, /112/); assert.match(t, /000/); assert.match(t, /findahelpline\.com/); assert.match(t, /not crisis care/); }
  for (const p of ['app/about/page.jsx', 'app/alchemists/[slug]/page.jsx', 'app/knowledge/page.jsx', 'app/knowledge/[slug]/page.jsx', 'components/alchemists/EnquiryForm.jsx']) {
    const s = readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
    assert.match(s, /CRISIS_SHORT/, p);
    assert.doesNotMatch(s, /in Australia, call 000|emergency call 000, or Lifeline/, p);
  }
});

test('Cassidy\'s prices: money never stops anyone, no unconfirmed figures, and WhatsApp shows once she gives a number', async () => {
  const { alchemists } = await import('../data/alchemists.mjs');
  const { whatsappLink } = await import('../lib/contact.mjs');
  const c = alchemists.find((a) => a.slug === 'cassidy-dugan');
  assert.match(c.pricing.sliding_note, /^Money should never stop someone from receiving love and release/);
  assert.ok(c.pricing.sessions.every((s) => !s.confirm && !/\$\d/.test(s.price)), 'no unconfirmed fixed prices');
  assert.equal(whatsappLink(null), null);
  assert.equal(whatsappLink('+61 400 000 000'), 'https://wa.me/61400000000');
  assert.equal(whatsappLink('12'), null);
  for (const p of ['app/book/page.jsx', 'app/alchemists/[slug]/page.jsx']) assert.match(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), /<ContactLinks /, p);
});

test('crisis lines by country: searchable, every line has a number, and anywhere else goes to Find A Helpline', async () => {
  const { HELPLINES, findCountries, telOf, ELSEWHERE } = await import('../lib/helplines.mjs');
  assert.ok(HELPLINES.length >= 25);
  for (const h of HELPLINES) { assert.ok(h.emergency); assert.ok(h.lines.length); for (const l of h.lines) assert.match(l.number, /\d/); }
  assert.equal(findCountries('ind')[0].country, 'India');
  assert.equal(findCountries('Portugal')[0].lines[0].name, 'SOS Voz Amiga');
  assert.equal(telOf('13 11 14'), 'tel:131114');
  assert.equal(telOf('+254 722 178 177'), 'tel:+254722178177');
  assert.equal(ELSEWHERE.url, 'https://findahelpline.com');
  const lh = readFileSync(new URL('../app/lighthouse/page.jsx', import.meta.url), 'utf8');
  assert.match(lh, /<HelplineFinder \/>/);
  assert.match(lh, /email or WhatsApp/);
  assert.match(lh, /screening call with/);
  const about = readFileSync(new URL('../app/about/page.jsx', import.meta.url), 'utf8');
  assert.match(about, /You are a flower going through the seasons/);
  assert.match(about, /Love and connection over money/);
  assert.match(about, /the Alchemist’s gold/);
});

test('profile editing as rows: sessions with a price, sliding scale or donation, and travel, round trip to the checked text', async () => {
  const { sessionsFromText, sessionsToText, travelFromText, travelToText, fromOfSessions, priceText } = await import('../lib/pricing-rows.mjs');
  const text = 'IntoTheLighthouse | 15 min | By donation | A friendly ear\nTrial | 30 min | Sliding scale | First meeting\nOne-to-one | 60 min | $120 | Deep work (confirm)';
  const rows = sessionsFromText(text);
  assert.deepEqual(rows.map((r) => r.kind), ['donation', 'sliding', 'fixed']);
  assert.equal(rows[2].amount, '120');
  assert.equal(rows[2].confirm, true);
  assert.equal(sessionsToText(rows), text);
  assert.equal(sessionsToText([{ title: 'A | B', duration: '1 h', kind: 'fixed', amount: '90', description: 'x|y' }]), 'A / B | 1 h | $90 | x/y');
  assert.equal(priceText({ kind: 'fixed', amount: '$75' }), '$75');
  const travel = 'Goa, India | 2026-12 | 2027-01-27 | In person while I am here\nMelbourne, Australia | 2027-01';
  assert.equal(travelToText(travelFromText(travel)), travel);
  assert.equal(fromOfSessions([{ price: '$120' }, { price: 'By donation' }]), 0);
  assert.equal(fromOfSessions([{ price: '$120' }, { price: '$90' }, { price: 'Sliding scale' }]), 90);
});

test('sliding scale wording: the default leaves no note of their own, own words are kept, and Sessions from is worked out when empty', async () => {
  const { alchemists } = await import('../data/alchemists.mjs');
  const { alchemistToForm, validateAlchemist } = await import('../lib/admin-content.mjs');
  const real = alchemists.find((a) => a.slug === 'cassidy-dugan');
  const ctx = { alchemists, modalities: (await import('../data/modalities.mjs')).modalities };
  const form = alchemistToForm(real);
  assert.equal(form.pricing_sliding_wording, 'own');
  const def = validateAlchemist({ ...form, pricing_sliding_wording: 'default' }, real, ctx);
  assert.equal(def.record.pricing.sliding_scale, true);
  assert.equal(def.record.pricing.sliding_note, undefined);
  const auto = validateAlchemist({ ...form, pricing_from: '', pricing_sessions: 'Trial | 30 min | $80 | First\nLong | 60 min | $150 | More' }, real, ctx);
  assert.equal(auto.record.pricing.from, 80);
  const { DEFAULT_SLIDING_NOTE } = await import('../lib/pricing-rows.mjs');
  assert.match(DEFAULT_SLIDING_NOTE, /money should never stand between someone and care/);
  assert.match(readFileSync(new URL('../app/alchemists/[slug]/page.jsx', import.meta.url), 'utf8'), /DEFAULT_SLIDING_NOTE/);
});
