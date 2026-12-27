/**
 * The facts the privacy notice states about WHO handles information and WHERE, kept in one place so they stay true as
 * Empatherapy grows. When a provider is added, replaced or moves, change it here, update the date, and the notice follows.
 * (A test checks that the page itself does not hard-code a provider or a country.)
 */
export const PRIVACY_UPDATED = '27 December 2026';
export const CONTACT_EMAIL = 'hello@empatherapy.co';

/** Companies that handle information for us, only to run Empatherapy. `where` is honest about location. */
export const SERVICE_PROVIDERS = [
  { purpose: 'Keeping applications, enquiries, reviews, accounts and photos in a private database', name: 'Supabase', where: 'Singapore' },
  { purpose: 'Delivering the emails we send (enquiries, confirmations, heads-ups)', name: 'Resend', where: 'Ireland' },
  { purpose: 'Running this website, which includes the connection details any website sees, such as a network address', name: 'Vercel', where: 'A worldwide network of servers, chosen by where you are' },
  { purpose: 'Showing the site’s fonts', name: 'Google Fonts', where: 'A worldwide network of servers' },
];
