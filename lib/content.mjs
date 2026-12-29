/**
 * Pure helpers for Alchemists and modalities. Every function takes the lists it needs, so the same code
 * works on the built-in sample content and on content edited in the admin (see content-store.mjs).
 */
import { curatedOrder, offeredSlugs } from './directory.mjs';
import { travelNow } from './travel.mjs';

export { curatedOrder, offeredSlugs };

export const BASIS_LABEL = {
  formal: 'Formal training',
  study: 'Personal study',
  experience: 'Practised experience',
  interest: 'Developing interest',
  confirm: 'A practice I draw on',
};

export const bySlug = (list, slug) => list.find((x) => x.slug === slug) ?? null;

/** Modalities an Alchemist offers, with the basis behind each. Interests and unpublished modalities are left out. */
export function modalitiesOf(alchemist, modalityList) {
  return alchemist.modalities
    .filter((m) => m.basis !== 'interest')
    .map((m) => ({ ...m, modality: bySlug(modalityList, m.slug) }))
    .filter((m) => m.modality);
}

/** How many main practices an Alchemist can pick to show beside their photo (Cassidy, 29 Dec 2026: "upto 3"). */
export const MAX_MAIN_MODALITIES = 3;

/**
 * The practices shown beside an Alchemist's photo: the ones they chose as their main practices, in their order, when
 * they chose any (only practices they still offer count); otherwise the first three they offer.
 */
export function mainModalitiesOf(alchemist, modalityList) {
  const offered = modalitiesOf(alchemist, modalityList);
  const chosen = (alchemist.main_modalities ?? []).map((slug) => offered.find((m) => m.slug === slug)).filter(Boolean);
  return (chosen.length ? chosen : offered).slice(0, MAX_MAIN_MODALITIES);
}

/**
 * The practices beside an Alchemist's photo on the homepage (Cassidy, 29 Dec 2026): their first two main practices
 * shown, and a "+ more" list that starts with the third main practice, then every other practice they offer.
 */
export function photoPractices(alchemist, modalityList) {
  const main = mainModalitiesOf(alchemist, modalityList);
  const rest = modalitiesOf(alchemist, modalityList).filter((m) => !main.some((x) => x.slug === m.slug));
  return { shown: main.slice(0, 2), more: [...main.slice(2), ...rest] };
}

/** Alchemists who offer a modality. Where formal training is required, only formally trained ones are listed. */
export function alchemistsFor(modality, alchemistList) {
  return curatedOrder(
    alchemistList.filter((a) => a.publication_status === 'published' && a.modalities.some((m) => m.slug === modality.slug && m.basis !== 'interest' && (!modality.requires_formal_training || m.basis === 'formal')))
  );
}

/** The lowest price in words: "$110 AUD", or "a donation" when the lowest is 0 (a by-donation session). */
export const lowestPrice = (a) => (a.pricing.from === 0 ? 'a donation' : `$${a.pricing.from} ${a.pricing.currency}`);
export const priceFrom = (a) => `from ${lowestPrice(a)}${a.pricing.sliding_scale ? ' · sliding scale' : ''}`;
export const placeAndFormat = (a, today = new Date()) => {
  const f = a.delivery_formats;
  const fmt = f.includes('online') && f.includes('in-person') ? 'Online and in person' : f.includes('online') ? 'Online' : 'In person';
  const now = travelNow(a, today);
  return `${now ? `Now in ${now.place}` : a.location.label} · ${fmt}`;
};
