import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryDriver } from '../lib/store/index.mjs';
import { submitEnquiry } from '../lib/enquiries.mjs';
import { alchemistEmail } from '../lib/notify.mjs';
import { recordResponse, tokenMatches, clientResponseEmail, alchemistCopyEmail, teamResponseEmail, respondLink } from '../lib/enquiry-response.mjs';

const live = { id: 'alch-sam', name: 'Sam Example', demo: false, publication_status: 'published', verification_status: 'verified', enquiry_email: 'sam@alchemist.test' };
const good = { name: 'Alex Seeker', email: 'alex@seeker.test', message: 'I have been feeling disconnected and would love to hear how you work with breath.', consent: true };
const env = { SITE_URL: 'https://empatherapy.co', ADMIN_NOTIFY_EMAIL: 'team@empatherapy.test' };

async function fresh() {
  const store = createMemoryDriver();
  const r = await submitEnquiry(store, live, good);
  return { store, enquiry: r.record };
}

test('each enquiry gets its own link token, and the Alchemist email carries Accept and Decline links', async () => {
  const { enquiry } = await fresh();
  assert.match(enquiry.respond_token, /^[a-f0-9]{48}$/);
  const text = alchemistEmail(enquiry, live, env).text;
  assert.ok(text.includes(respondLink(enquiry, 'accept', env)) && text.includes(respondLink(enquiry, 'decline', env)));
  assert.ok(text.trim().split('\n').some((l) => l.startsWith('If this does not feel like a good fit please respond to Empatherapy')));
  assert.ok(!alchemistEmail({ ...enquiry, respond_token: undefined }, live, env).text.includes('/respond/'), 'older enquiries without a token get no links');
});

test('only the right token works, and only once', async () => {
  const { store, enquiry } = await fresh();
  assert.equal(tokenMatches(enquiry, 'f'.repeat(48)), false);
  assert.equal(tokenMatches(enquiry, undefined), false);
  assert.equal((await recordResponse(store, enquiry.id, { token: 'f'.repeat(48), choice: 'accept' })).reason, 'bad_link');
  assert.equal((await recordResponse(store, enquiry.id, { token: enquiry.respond_token, choice: 'maybe' })).reason, 'bad_choice');
  assert.equal((await recordResponse(store, 'nope', { token: enquiry.respond_token, choice: 'accept' })).reason, 'not_found');
  const ok = await recordResponse(store, enquiry.id, { token: enquiry.respond_token, choice: 'accept', message: '  Lovely to hear from you.\r\nI am free on Thursdays.  ' });
  assert.equal(ok.ok, true);
  assert.equal(ok.record.status, 'replied');
  assert.ok(ok.record.replied_at);
  assert.equal(ok.record.response.message, 'Lovely to hear from you.\nI am free on Thursdays.');
  assert.equal((await recordResponse(store, enquiry.id, { token: enquiry.respond_token, choice: 'decline' })).reason, 'already', 'the client is never told twice');
});

test('declining marks the enquiry not a fit', async () => {
  const { store, enquiry } = await fresh();
  const r = await recordResponse(store, enquiry.id, { token: enquiry.respond_token, choice: 'decline' });
  assert.equal(r.record.status, 'not_a_fit');
  assert.equal(r.record.response.message, undefined);
});

test('what the client and the team are told', () => {
  const base = { id: 'enq-1', ...good, alchemist_name: live.name };
  const yes = clientResponseEmail({ ...base, response: { choice: 'accept', message: 'Free on Thursdays.' } }, live, env);
  assert.equal(yes.to, 'alex@seeker.test'); assert.equal(yes.replyTo, 'sam@alchemist.test');
  assert.ok(yes.text.includes('would be glad to work with you') && yes.text.includes('Free on Thursdays.') && yes.text.includes('13 11 14'));
  const no = clientResponseEmail({ ...base, response: { choice: 'decline' } }, live, env);
  assert.equal(no.replyTo, undefined, 'a decline does not give out the Alchemist\'s address');
  assert.ok(no.text.includes('unavailable for this request') && no.text.includes('https://empatherapy.co/alchemists') && !no.text.includes('added a note'));
  const team = teamResponseEmail({ ...base, response: { choice: 'decline' } }, live, env);
  assert.equal(team.to, 'team@empatherapy.test');
  assert.ok(team.text.includes('declined') && team.text.includes('/admin/enquiries/enq-1'));
  assert.ok(!team.text.includes('alex@seeker.test') && !team.text.includes(good.message), 'no client details in the team email');
});

test('the Alchemist email reads as sentences, with Accept and Decline buttons, and never lets a message become markup', async () => {
  const { enquiry } = await fresh();
  const mail = alchemistEmail({ ...enquiry, message: 'Hi <script>alert(1)</script> & thanks', where: 'Goa', meet: 'online' }, live, env);
  assert.ok(!/^(Where they are|How they would like to meet|Their message):/m.test(mail.text), 'no labelled lines');
  assert.match(mail.text, /They are in Goa, and they would like to meet online\./);
  assert.ok(mail.html.includes('&lt;script&gt;') && !mail.html.includes('<script>'));
  assert.ok(mail.html.includes(`href="${respondLink(enquiry, 'accept', env).replace(/&/g, '&amp;')}"`) && mail.html.includes('>Decline</a>'));
  assert.ok(mail.html.includes('If this does not feel like a good fit please respond to Empatherapy'));
});

test('declining comes with a kind note ready to send, which the email mentions', async () => {
  const { declineNote } = await import('../lib/enquiry-response.mjs');
  const { enquiry } = await fresh();
  assert.match(declineNote('Alex'), /^Dear Alex, thank you so much for reaching out/);
  assert.match(alchemistEmail(enquiry, live, env).text, /If you wish to decline, simply tap Decline: a kind note to Alex is already written for you/);
});

test('the Alchemist gets a copy of what they sent', () => {
  const base = { id: 'enq-1', ...good, alchemist_name: live.name };
  const yes = alchemistCopyEmail({ ...base, response: { choice: 'accept', message: 'Free on Thursdays.' } }, live);
  assert.equal(yes.to, 'sam@alchemist.test'); assert.equal(yes.replyTo, 'alex@seeker.test');
  assert.ok(yes.text.includes('You accepted Alex Seeker') && yes.text.includes('Free on Thursdays.'));
  const no = alchemistCopyEmail({ ...base, response: { choice: 'decline', message: 'Dear Alex, thank you.' } }, live);
  assert.equal(no.replyTo, undefined);
  assert.ok(no.text.includes('You declined Alex Seeker') && no.text.includes('Dear Alex, thank you.'));
});
