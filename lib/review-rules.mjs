/**
 * The parts of reviews that the browser also uses (the form checks answers before sending). No storage, no Node
 * modules, so it can be bundled for the browser. The store side is lib/reviews.mjs, which re-exports all of this.
 */
import { clean } from './validation.mjs';

export const REVIEW_STATUSES = ['waiting', 'shown', 'hidden'];
export const REVIEW_STATUS_LABEL = { waiting: 'Waiting to be read', shown: 'Showing on the profile', hidden: 'Hidden' };
export const MIN_CHARS = 30; // a sentence or two
export const MAX_REVIEW = 1200;
export const MAX_WAITING = 50; // per Alchemist, so a leaked link cannot flood the list
export const HIDDEN_DAYS = 90;

/** How the reviewer's name shows. They choose. */
export const SHOWN_AS = {
  first: 'My first name',
  initials: 'My initials',
  none: 'No name ("A past client")',
};

/** The only reasons a review may be held back. Shown to the person checking it and recorded with the review. */
export const HIDE_REASONS = {
  not_genuine: 'It does not seem to be from a real client',
  private_details: 'It shares private details about someone',
  unkind: 'It is abusive or unkind to someone',
  health_claim: 'It claims health results (for example, a cure)',
  asked: 'The person who wrote it asked for it to come down',
};

/** Words that can make a review read as a health claim. A flag for the person checking it, never a block. */
const HEALTH_WORDS = /\b(cure[sd]?|curing|healed my|fixed my|diagnos\w*|medication|meds\b|prescri\w*|no longer (?:have|need)|depression is gone|anxiety is gone|got rid of my)\b/i;
export const mentionsHealthResults = (text) => HEALTH_WORDS.test(String(text ?? ''));

/** "Sam" / "S. R." / "A past client", worked out from the private name and the reviewer's choice. */
export function displayName(name, shownAs) {
  const parts = clean(name, 80).split(/\s+/).filter(Boolean);
  if (shownAs === 'first' && parts.length) return parts[0].slice(0, 40);
  if (shownAs === 'initials' && parts.length) return parts.slice(0, 3).map((p) => `${[...p][0].toUpperCase()}.`).join(' ');
  return 'A past client';
}

export function validateReview(raw = {}) {
  const data = { name: clean(raw.name, 80), text: clean(raw.text, MAX_REVIEW), shown_as: Object.hasOwn(SHOWN_AS, raw.shown_as) ? raw.shown_as : '' };
  const errors = {};
  if (data.name.length < 2) errors.name = 'Please add your name. It is only for the person you worked with, and never shown.';
  if (data.text.length < MIN_CHARS) errors.text = 'A few more words please: a sentence or two about what it was like to work together.';
  else if (/https?:\/\/|www\./i.test(data.text)) errors.text = 'Please leave links out of your review.';
  if (!data.shown_as) errors.shown_as = 'Please choose how your name shows.';
  if (raw.past_client !== true) errors.past_client = 'Please tick this to say you worked with them yourself.';
  if (raw.consent !== true) errors.consent = 'Please tick this so your review can be shown.';
  return { valid: Object.keys(errors).length === 0, errors, data };
}
