// Sends ONE test email through the real mail provider, to prove email works. Run:  npm run check:mail
//
// It reads the same settings the site uses (EMPATHERAPY_MAIL=resend, RESEND_API_KEY, MAIL_FROM) and sends a short test
// message to ADMIN_NOTIFY_EMAIL. It never prints the key. Set the settings in your own terminal for this one session;
// do not put them in a file in the repository.
import { sendMail } from '../lib/mailer.mjs';

const env = process.env;
const say = (ok, msg) => console.log(`${ok ? 'OK  ' : 'FAIL'}  ${msg}`);
let bad = false;
const need = (ok, msg) => { if (!ok) { bad = true; say(false, msg); } };

need(env.EMPATHERAPY_MAIL === 'resend', 'EMPATHERAPY_MAIL is not "resend".');
need(Boolean(env.RESEND_API_KEY) && env.RESEND_API_KEY.length >= 20, 'RESEND_API_KEY is missing or looks too short (a real one starts "re_").');
need(/^(?:[^<>@]+<)?[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}>?$/.test(env.MAIL_FROM || ''), 'MAIL_FROM should look like: Empatherapy <hello@empatherapy.co>');
need(/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(env.ADMIN_NOTIFY_EMAIL || ''), 'ADMIN_NOTIFY_EMAIL should be the address to send the test to.');
if (bad) { console.log('\nThese settings are not ready, so no email was sent. Fix the lines marked FAIL and run this again.'); process.exit(1); }

const r = await sendMail({
  to: env.ADMIN_NOTIFY_EMAIL,
  subject: 'Empatherapy test email',
  text: 'This is a test from the Empatherapy site. If you can read it, email is connected.\n\nNothing else is needed. You can delete this message.',
}, env);

const HINT = {
  provider_401: 'The key was refused. Make a new key in Resend and copy it again.',
  provider_403: 'Resend refused it: usually the sending domain is not verified yet, or the key is limited to a different domain.',
  provider_422: 'Resend did not accept the "from" address. It must be an address on the domain you verified, such as hello@empatherapy.co.',
  provider_429: 'Too many sends just now. Wait a minute and try again.',
  send_failed: 'Could not reach Resend (a network problem).',
  not_configured: 'The key or the "from" address was not set.',
};
if (r.ok) {
  say(true, 'Resend accepted the test email.');
  console.log('\nNow check the inbox of the address you sent it to (and its spam folder). If it arrives, email works.');
} else {
  say(false, `${r.error}: ${HINT[r.error] ?? 'Resend refused it for a reason I do not recognise.'}`);
  process.exit(1);
}
