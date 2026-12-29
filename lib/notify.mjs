/**
 * The emails an enquiry sets off, and who is told what.
 *
 *   Alchemist  the full message, the Seeker's name and email, and a plain "reply to them directly".
 *   Founder    a heads-up that an Alchemist was reached, with a link. NOT the message: it stays in the admin.
 *   Seeker     a confirmation that their message was passed on, with what happens to it and crisis signposting.
 *
 * Every send is best effort. The result says what went out so the enquiry can record it.
 */
import { sendMail } from './mailer.mjs';
import { siteUrl } from './site.mjs';
import { MEET_OPTIONS } from './enquiries.mjs';

import { CRISIS_EMAIL } from './crisis.mjs';

const CRISIS_LINE = CRISIS_EMAIL;

export function alchemistEmail(enquiry, alchemist, env = process.env, { portal: hasPortalLogin = false } = {}) {
  const portal = hasPortalLogin ? `\n\nYou can also see this enquiry, and tell us how it goes, in your space: ${siteUrl(env)}/admin/portal/enquiries/${enquiry.id}` : '';
  return {
    to: alchemist.enquiry_email,
    replyTo: enquiry.email,
    subject: 'Someone would like to reach you through Empatherapy',
    text: `Hello ${alchemist.name.split(' ')[0]},

${enquiry.name} found your profile on Empatherapy and would like to get in touch.
${enquiry.session ? `\nSession they would like to book: ${enquiry.session}` : ''}${enquiry.where ? `\nWhere they are: ${enquiry.where}` : ''}${enquiry.meet ? `\nHow they would like to meet: ${MEET_OPTIONS[enquiry.meet]}` : ''}

Their message:
"""
${enquiry.message}
"""

${enquiry.referral ? `They came with ${enquiry.referral.referrer_name}'s referral code. As you have agreed with ${enquiry.referral.referrer_name}, please take ${enquiry.referral.percent}% off their first session.\n\n` : ''}To reply, simply reply to this email (it goes to ${enquiry.name}, at ${enquiry.email}). Please answer in your own words and in your own time.${enquiry.support_flag ? '\n\nA note from us: their message includes words that may mean they are having a hard time. Please be gentle, and share their local emergency number or a crisis line (Lifeline 13 11 14 in Australia) if they seem unsafe.' : ''}

Empatherapy's team can also see enquiries, only to keep things safe and to understand how introductions go. If this does not feel like a good fit, you do not have to reply.${portal}

Warmly,
Empatherapy`,
  };
}

export function founderEmail(enquiry, alchemist, env = process.env) {
  return {
    to: env.ADMIN_NOTIFY_EMAIL,
    subject: `New enquiry for ${alchemist.name}`,
    text: `Someone has reached out to ${alchemist.name} through Empatherapy.

Open it in the admin: ${siteUrl(env)}/admin/enquiries/${enquiry.id}${enquiry.support_flag ? '\n\nThe message includes words that may mean the person is having a hard time. Worth a look soon.' : ''}

(The message itself is not in this email, to keep personal details out of your inbox.)`,
  };
}

export function seekerEmail(enquiry, alchemist) {
  return {
    to: enquiry.email,
    subject: `We passed your message to ${alchemist.name}`,
    text: `Hello ${enquiry.name.split(' ')[0]},

Thank you for reaching out. We have passed your message to ${alchemist.name}, who will reply to you directly by email. Replies can take a few days.

${enquiry.referral ? `You used ${enquiry.referral.referrer_name}'s referral code, so ${alchemist.name} has agreed to take ${enquiry.referral.percent}% off your first session. They will confirm it with you.\n\n` : ''}What happens to your message: it is shared with ${alchemist.name} and can be seen by Empatherapy's small team, only to keep things safe. We keep it for six months, then delete it. You can ask us to delete it sooner by emailing hello@empatherapy.co.

${CRISIS_LINE}

Warmly,
Empatherapy`,
  };
}

/** Sends all three. Returns { alchemist, founder, seeker } as booleans (true only if it really went out). */
export async function notifyEnquiry(enquiry, alchemist, env = process.env, fetchImpl = globalThis.fetch, opts = {}) {
  const out = { alchemist: false, founder: false, seeker: false };
  if (alchemist.enquiry_email) out.alchemist = (await sendMail(alchemistEmail(enquiry, alchemist, env, opts), env, fetchImpl)).ok;
  if (env.ADMIN_NOTIFY_EMAIL) out.founder = (await sendMail(founderEmail(enquiry, alchemist, env), env, fetchImpl)).ok;
  out.seeker = (await sendMail(seekerEmail(enquiry, alchemist), env, fetchImpl)).ok;
  return out;
}

/* ---------- reviews ---------- */

/**
 * A heads-up that a review is waiting to be read. Never the review itself or who wrote it: that stays in the admin.
 * The Alchemist's link goes to their space if they have one, otherwise (the founder) to the admin.
 */
export function reviewWaitingEmail(review, alchemist, env = process.env, { portal = false } = {}) {
  const where = portal ? `${siteUrl(env)}/admin/portal/reviews` : `${siteUrl(env)}/admin/reviews`;
  return {
    to: alchemist.enquiry_email,
    subject: 'Someone has written you a review on Empatherapy',
    text: `Hello ${alchemist.name.split(' ')[0]},

Someone has written a review for your Empatherapy profile. It is waiting for you to read it, and it only shows once you choose Show.

Read it here: ${where}

Please show reviews whether they are glowing or not. Hide one only for a reason listed next to it, such as private details or a health claim.${review.support_flag ? '\n\nA note from us: the review includes words that may mean the person is having a hard time. You may want to reach out to them gently.' : ''}

Warmly,
Empatherapy`,
  };
}

export function founderReviewEmail(review, alchemist, env = process.env) {
  return {
    to: env.ADMIN_NOTIFY_EMAIL,
    subject: `New review for ${alchemist.name}`,
    text: `A review for ${alchemist.name} is waiting to be read.

Open it in the admin: ${siteUrl(env)}/admin/reviews

(The review itself is not in this email.)`,
  };
}

/** Best effort. Returns { alchemist, founder } as booleans. The founder is not told twice when the review is for their own inbox. */
export async function notifyReview(review, alchemist, env = process.env, fetchImpl = globalThis.fetch, opts = {}) {
  const out = { alchemist: false, founder: false };
  if (alchemist.enquiry_email) out.alchemist = (await sendMail(reviewWaitingEmail(review, alchemist, env, opts), env, fetchImpl)).ok;
  if (env.ADMIN_NOTIFY_EMAIL && env.ADMIN_NOTIFY_EMAIL.toLowerCase() !== String(alchemist.enquiry_email ?? '').toLowerCase()) out.founder = (await sendMail(founderReviewEmail(review, alchemist, env), env, fetchImpl)).ok;
  return out;
}

/** The team hears about a suggested practice. The note is the visitor's own words about a practice, with nothing about them. */
export function founderSuggestionEmail(suggestion, env = process.env) {
  return {
    to: env.ADMIN_NOTIFY_EMAIL,
    subject: `Practice suggested: ${suggestion.name}`,
    text: `A visitor suggested a practice for the modality library.

Practice: ${suggestion.name}
${suggestion.note ? `Their note: ${suggestion.note}\n` : ''}
See all suggestions: ${siteUrl(env)}/admin/suggestions`,
  };
}

/** Best effort. Returns true when the email went. */
export async function notifySuggestion(suggestion, env = process.env, fetchImpl = globalThis.fetch) {
  if (!env.ADMIN_NOTIFY_EMAIL) return false;
  return (await sendMail(founderSuggestionEmail(suggestion, env), env, fetchImpl)).ok;
}
