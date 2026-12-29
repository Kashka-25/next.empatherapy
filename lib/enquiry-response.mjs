/**
 * An Alchemist's one-tap answer to an enquiry, from the email they receive (Cassidy, 29 Dec 2026: "an auto response
 * option for the alchemist to decline or approve that gets sent to Empatherapy and the client, along with the option to
 * compose their own personal message").
 *
 * Each enquiry carries a random respond_token. The email links to /respond/<id>?t=<token>&a=accept|decline. Opening the
 * link only shows the choice (mail scanners open links); nothing happens until the Alchemist presses Send. One answer
 * per enquiry, so a client is never told twice. Accepting marks the enquiry "Replied", declining "Not a fit".
 *
 *   Client      accepted: the Alchemist would be glad to help and will be in touch; replying reaches the Alchemist.
 *               declined: the Alchemist is unavailable for this request, with a link to find another Alchemist.
 *               Either way, with the Alchemist's own message when they write one.
 *   Alchemist   a copy of what they sent (after an acceptance, replying reaches the client).
 *   Empatherapy a short heads-up (who answered what), with a link to the enquiry in the admin.
 */
import { clean } from './validation.mjs';
import { CRISIS_EMAIL } from './crisis.mjs';
import { siteUrl } from './site.mjs';
import { renderText, renderHtml } from './email-layout.mjs';

export const RESPONSE_CHOICES = ['accept', 'decline'];
export const MAX_PERSONAL_MESSAGE = 1000;

/**
 * The note ready in the box when an Alchemist declines, so declining takes one tap; they can change every word
 * (Cassidy, 29 Dec 2026: "if they wish to decline they can just click decline and they can make edits to the
 * prescripted email if so chosen"). Accepting starts with an empty box.
 */
export const declineNote = (clientFirst) =>
  `Dear ${clientFirst || 'friend'}, thank you so much for reaching out and for trusting me with what you shared. I am not able to take this on right now, but I truly hope you find the right person to walk alongside you. Please be gentle with yourself.`;
// Web Crypto, not node:crypto: lib/enquiries.mjs (which makes the token) is also bundled for the browser.
export const newRespondToken = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('');
const TOKEN = /^[a-f0-9]{48}$/;

/** True only when the token matches the one stored on the enquiry. */
export function tokenMatches(enquiry, token) {
  if (!enquiry?.respond_token || typeof token !== 'string' || !TOKEN.test(token) || !TOKEN.test(enquiry.respond_token)) return false;
  let diff = 0; // compare every character, so the time taken says nothing about how much matched
  for (let i = 0; i < token.length; i += 1) diff |= token.charCodeAt(i) ^ enquiry.respond_token.charCodeAt(i);
  return diff === 0;
}

export const respondLink = (enquiry, choice, env = process.env) =>
  `${siteUrl(env)}/respond/${encodeURIComponent(enquiry.id)}?t=${enquiry.respond_token}&a=${choice}`;

/** The Accept and Decline addresses for the Alchemist's email, or null when the enquiry has no token (made before this existed). */
export const respondChoices = (enquiry, env = process.env) =>
  enquiry?.respond_token ? { accept: respondLink(enquiry, 'accept', env), decline: respondLink(enquiry, 'decline', env) } : null;

/**
 * Records the answer. Returns the updated record, or why not.
 * @returns {{ok:true,record:object}|{ok:false,reason:'not_found'|'bad_link'|'bad_choice'|'already'}}
 */
export async function recordResponse(store, id, { token, choice, message }, now = new Date()) {
  const rec = await store.get('enquiries', String(id));
  if (!rec) return { ok: false, reason: 'not_found' };
  if (!tokenMatches(rec, token)) return { ok: false, reason: 'bad_link' };
  if (!RESPONSE_CHOICES.includes(choice)) return { ok: false, reason: 'bad_choice' };
  if (rec.response) return { ok: false, reason: 'already' };
  const text = String(message ?? '').replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, MAX_PERSONAL_MESSAGE);
  const response = { choice, at: now.toISOString(), ...(text ? { message: text } : {}) };
  const next = { ...rec, response, status: choice === 'accept' ? 'replied' : 'not_a_fit' };
  if (choice === 'accept' && !rec.replied_at) next.replied_at = now.toISOString();
  return { ok: true, record: await store.put('enquiries', next) };
}

/** What the client receives, as branded HTML with a plain-text twin. Replying to an acceptance reaches the Alchemist. */
export function clientResponseEmail(enquiry, alchemist, env = process.env) {
  const { choice, message } = enquiry.response;
  const aFirst = alchemist.name.split(' ')[0];
  const blocks = [{ p: `Hello ${String(enquiry.name).split(' ')[0]},` }];
  if (choice === 'accept') {
    blocks.push({ p: `Lovely news: ${alchemist.name} has read your message through Empatherapy and would be glad to work with you. They will be in touch by email to find a time together.` });
  } else {
    blocks.push({ p: `Thank you for reaching out through Empatherapy. ${alchemist.name} is unavailable for this request.` });
  }
  if (message) blocks.push({ p: `${aFirst} added a note for you:` }, { quote: message });
  if (choice === 'accept') {
    if (alchemist.enquiry_email) blocks.push({ p: `You can reply to this email to write to ${aFirst} directly.` });
  } else {
    blocks.push({ link: { before: 'You are warmly welcome to meet the other Alchemists and reach out to someone else:', label: 'meet our Alchemists', href: `${siteUrl(env)}/alchemists` } });
  }
  blocks.push({ p: CRISIS_EMAIL }, { sign: ['Warmly,', 'Empatherapy'] });
  return {
    to: enquiry.email,
    ...(choice === 'accept' && alchemist.enquiry_email ? { replyTo: alchemist.enquiry_email } : {}),
    subject: choice === 'accept' ? `${alchemist.name} would be glad to hear from you` : `About your message to ${alchemist.name}`,
    text: renderText(blocks),
    html: renderHtml(blocks),
  };
}

/**
 * A copy for the Alchemist of what they sent (Cassidy, 29 Dec 2026: "Send them a copy"). After an acceptance,
 * replying to it reaches the client.
 */
export function alchemistCopyEmail(enquiry, alchemist) {
  const { choice, message } = enquiry.response;
  const client = String(enquiry.name);
  const cFirst = client.split(' ')[0];
  const blocks = [{ p: `Hello ${alchemist.name.split(' ')[0]},` }];
  if (choice === 'accept') {
    blocks.push({ p: `Thank you for answering. You accepted ${client}'s enquiry through Empatherapy, and we have let ${cFirst} know you would be glad to work together and will be in touch. When you are ready, you can reply to this email to write to ${cFirst} at ${enquiry.email} and find a time together.` });
  } else {
    blocks.push({ p: `Thank you for answering. You declined ${client}'s enquiry through Empatherapy, and we have kindly let ${cFirst} know you are unavailable for this request, with a link to the other Alchemists.` });
  }
  if (message) blocks.push({ p: `Here is the note you sent to ${cFirst}:` }, { quote: message });
  blocks.push({ p: 'This email is your copy. Nothing more needs doing here.' }, { sign: ['Warmly,', 'Empatherapy'] });
  return {
    to: alchemist.enquiry_email,
    ...(choice === 'accept' ? { replyTo: enquiry.email } : {}),
    subject: `Your answer to ${cFirst} was sent`,
    text: renderText(blocks),
    html: renderHtml(blocks),
  };
}

/** What Empatherapy's team receives: who answered what, without the client's details. */
export function teamResponseEmail(enquiry, alchemist, env = process.env) {
  const verb = enquiry.response.choice === 'accept' ? 'accepted' : 'declined';
  return {
    to: env.ADMIN_NOTIFY_EMAIL,
    subject: `${alchemist.name} ${verb} an enquiry`,
    text: `${alchemist.name} ${verb} an enquiry through the link in their email${enquiry.response.message ? ', with a personal message' : ''}. The client has been told.

Open it in the admin: ${siteUrl(env)}/admin/enquiries/${enquiry.id}`,
  };
}
