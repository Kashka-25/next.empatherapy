/**
 * The modality look-up on /modalities: a visitor types a practice and sees it with the Alchemists who offer it.
 * Pure functions, so they run the same in the browser and in tests. Nothing typed is stored or sent anywhere.
 */
import { alchemistsFor } from './content.mjs';
import { publicPhotos, photoSrc, focusStyle } from './photos.mjs';
import { placeFacts } from './places.mjs';

const norm = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * What the look-up needs for each published modality, with only the public details of each Alchemist who offers it
 * (name, what they call their work, profile address, profile picture or illustrated placeholder, and where they meet
 * in person or whether they work online, for the location filter).
 */
export function lookupEntries(modalities, alchemists) {
  return modalities
    .filter((m) => m.publication_status === 'published')
    .map((m) => ({
      slug: m.slug,
      name: m.name,
      icon: m.icon,
      short_description: m.short_description,
      words: norm([m.name, m.slug.replace(/-/g, ' '), m.category, ...(m.commonly_explored_for ?? [])].join(' ')),
      alchemists: alchemistsFor(m, alchemists).map((a) => {
        const p = publicPhotos(a)[0];
        return {
          id: a.id,
          slug: a.slug,
          name: a.name,
          title: a.offering_name || a.title || '',
          demo: Boolean(a.demo),
          palette: a.palette,
          motif: a.motif,
          initials: a.initials,
          photo: p ? { src: photoSrc(p), w: p.w, h: p.h, style: focusStyle(p) ?? null } : null,
          ...placeFacts(a), // where they meet in person, and whether they work online, for the location filter
        };
      }),
    }));
}

/**
 * Modalities that match what was typed, best first: names that start with it, then names that contain it,
 * then (once three letters are typed) practices whose description or "explored for" list mentions every word typed.
 */
export function searchModalities(entries, query) {
  const q = norm(query);
  if (!q) return [];
  const terms = q.split(' ');
  const scored = [];
  for (const e of entries) {
    const name = norm(e.name);
    let score = 0;
    if (name === q) score = 4;
    else if (name.startsWith(q) || name.split(' ').some((w) => w.startsWith(q))) score = 3;
    else if (name.includes(q)) score = 2;
    else if (q.length >= 3 && terms.every((t) => e.words.includes(t) || norm(e.short_description).includes(t))) score = 1;
    if (score) scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.e.name.localeCompare(b.e.name)).map((s) => s.e);
}
