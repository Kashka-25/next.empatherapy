/**
 * An Alchemist's photos: up to ten, in order. The first is their profile picture; all of them form the
 * "Meet them" carousel on the profile. Pure functions over a list, so they are easy to test.
 *
 *   photos: [{ id, alt, caption, w, h, added_at }]
 *
 * Every photo needs descriptive alt text (so screen-reader users meet the person too). Fictional example
 * profiles can never carry photos, so a real face is never shown as a made-up person.
 */
export const MAX_PHOTOS = 10; // Cassidy, 22 Dec 2026: "a cap of 10 for profiles"
export const photoUrl = (id) => `/media/${id}`;
export const adminPhotoUrl = (id) => `/admin/media/${id}`;
/** A photo's address: an uploaded one comes from storage; one the team added as a site file keeps its own /alchemists/ path. */
const STATIC_SRC = /^\/alchemists\/[a-z0-9-]+\/[a-z0-9-]+\.(webp|jpg|jpeg|png)$/;
const isStatic = (p) => typeof p?.src === 'string' && STATIC_SRC.test(p.src);
export const photoSrc = (p) => (isStatic(p) ? p.src : photoUrl(p.id));
/**
 * A photo's address inside the admin and an Alchemist's own space. Uploaded photos come through /admin/media, which
 * also shows photos that are not public yet; a photo that is a site file has no stored copy there, so it keeps its own path.
 */
export const adminPhotoSrc = (p) => (isStatic(p) ? p.src : adminPhotoUrl(p.id));

/** Quality for the optimised copies of photos (also listed in next.config.js images.qualities). */
export const PHOTO_QUALITY = 75;

/**
 * How wide a carousel photo is drawn, for the image optimiser. The carousel sets each photo's height
 * (20rem on phones, 24rem wider) and lets the width follow the photo's shape, never wider than the screen.
 * Keep in step with the .carousel__slide img rules in app/globals.css.
 */
export function carouselSizes(p) {
  const ratio = p?.w > 0 && p?.h > 0 ? p.w / p.h : 0.75;
  const phone = Math.round(320 * ratio);
  const wide = Math.round(384 * ratio);
  return `(max-width: 600px) ${phone >= 360 ? '100vw' : `${phone}px`}, ${Math.min(wide, 960)}px`;
}

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001F\u007F<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
export const cleanAlt = (v) => clean(v, 200);
export const cleanCaption = (v) => clean(v, 140);

export function altError(alt) {
  return alt.length < 5 ? 'Please describe the photo in a few words (at least 5 characters), for people who cannot see it.' : null;
}

export const canHavePhotos = (alchemist) => alchemist?.demo !== true;
export const photosOf = (alchemist) => (Array.isArray(alchemist?.photos) ? alchemist.photos : []);

/**
 * A photo an Alchemist uploads themselves waits for review (`approved: false`) and is shown to nobody else until a
 * person has looked at it. Photos added by the team, and all photos from before this rule, have no flag and count as approved.
 */
export const isApproved = (p) => p.approved !== false;
export const publicPhotos = (alchemist) => photosOf(alchemist).filter(isApproved);
export const waitingPhotos = (alchemist) => photosOf(alchemist).filter((p) => !isApproved(p));

export function approvePhoto(photos = [], id) {
  if (!photos.some((p) => p.id === id)) return { ok: false, reason: 'not_found' };
  return { ok: true, photos: photos.map((p) => { if (p.id !== id) return p; const { approved, ...rest } = p; return rest; }) };
}

export function addPhoto(photos = [], entry) {
  if (photos.length >= MAX_PHOTOS) return { ok: false, reason: 'full' };
  return { ok: true, photos: [...photos, entry] };
}

/**
 * Where the photo is framed when it is cropped to a portrait shape: the point (as percentages from the left and the
 * top) that stays in view. Without one, photos sit slightly above the middle so faces are kept.
 */
export const DEFAULT_FOCUS = { x: 50, y: 30 };
const pct = (v) => {
  if (v === '' || v === null || v === undefined || (typeof v === 'string' && !v.trim())) return null; // Number('') is 0, which would silently move the photo
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : null;
};
/** @returns {{x:number,y:number}|null} null when either value is not a number */
export function cleanFocus(x, y) {
  const fx = pct(x), fy = pct(y);
  return fx === null || fy === null ? null : { x: fx, y: fy };
}
/** A style for an <img> that shows this photo's chosen part; nothing when none was chosen. */
export const focusStyle = (photo) => (photo?.focus && cleanFocus(photo.focus.x, photo.focus.y) ? { objectPosition: `${photo.focus.x}% ${photo.focus.y}%` } : undefined);

export function updatePhoto(photos = [], id, { alt, caption, focus }) {
  if (!photos.some((p) => p.id === id)) return { ok: false, reason: 'not_found' };
  return { ok: true, photos: photos.map((p) => (p.id === id ? { ...p, ...(alt !== undefined ? { alt } : {}), ...(caption !== undefined ? { caption } : {}), ...(focus ? { focus } : {}) } : p)) };
}

export function makePrimary(photos = [], id) {
  const p = photos.find((x) => x.id === id);
  if (!p) return { ok: false, reason: 'not_found' };
  return { ok: true, photos: [p, ...photos.filter((x) => x.id !== id)] };
}

export function movePhoto(photos = [], id, direction) {
  const i = photos.findIndex((x) => x.id === id);
  if (i < 0) return { ok: false, reason: 'not_found' };
  const j = i + (direction === 'left' ? -1 : 1);
  if (j < 0 || j >= photos.length) return { ok: true, photos };
  const next = [...photos];
  [next[i], next[j]] = [next[j], next[i]];
  return { ok: true, photos: next };
}

export function removePhoto(photos = [], id) {
  if (!photos.some((p) => p.id === id)) return { ok: false, reason: 'not_found' };
  return { ok: true, photos: photos.filter((p) => p.id !== id) };
}

/** Is this image part of a profile the public can see? */
export const isPublicPhoto = (publicAlchemists, id) => publicAlchemists.some((a) => publicPhotos(a).some((p) => p.id === id));
