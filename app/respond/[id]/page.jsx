import Eyebrow from '@/components/ui/Eyebrow';
import { getStore } from '@/lib/store/index.mjs';
import { tokenMatches, MAX_PERSONAL_MESSAGE } from '@/lib/enquiry-response.mjs';
import { respondToEnquiryAction } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Answer an enquiry', robots: { index: false, follow: false } };

const PROBLEM = {
  already: 'This enquiry already has an answer, so nothing more was sent.',
  bad_choice: 'Please choose Accept or Decline.',
  bad_link: 'This link does not work. Please use the link in your email.',
  not_found: 'This enquiry no longer exists. Enquiries are deleted six months after they were last touched.',
  closed: 'Answers cannot be sent right now. Please reply by email instead.',
};

/**
 * Opened from the Accept or Decline link in an Alchemist's enquiry email. Opening it changes nothing: the Alchemist
 * checks the choice, may add a personal message, and presses Send. See lib/enquiry-response.mjs.
 */
export default async function RespondPage({ params, searchParams }) {
  const { id } = await params;
  const q = (await searchParams) ?? {};
  const store = getStore();
  const enquiry = store ? await store.get('enquiries', String(id)) : null;
  const valid = enquiry && tokenMatches(enquiry, q.t);
  const first = valid ? String(enquiry.name).split(' ')[0] : '';
  const chosen = q.a === 'decline' ? 'decline' : q.a === 'accept' ? 'accept' : '';

  let body;
  if (!valid) {
    body = <><h1>This link does not work</h1><p className="lede">{q.e === 'closed' ? PROBLEM.closed : PROBLEM.bad_link} You can always answer by replying to the enquiry email.</p></>;
  } else if (enquiry.response) {
    const accepted = enquiry.response.choice === 'accept';
    body = (
      <>
        <h1>{q.done ? 'Thank you, it is sent' : 'You have already answered'}</h1>
        <p className="lede">{accepted ? `You accepted. We let ${first} know you would be glad to work with them and will be in touch, so please write to them by email to find a time.` : `You declined. We let ${first} know you are unavailable for this request, and pointed them to the other Alchemists.`}</p>
        {enquiry.response.message ? <><p><strong>Your message to {first}:</strong></p><p style={{ whiteSpace: 'pre-wrap' }}>{enquiry.response.message}</p></> : null}
        {q.e === 'already' ? <p className="demo-note" role="status">{PROBLEM.already}</p> : null}
      </>
    );
  } else {
    body = (
      <>
        <h1>Your answer to {first}</h1>
        <p className="lede">{first} reached out to you through Empatherapy{enquiry.session ? ` about "${enquiry.session}"` : ''}. Choose your answer and press Send. We tell {first} and let the Empatherapy team know.</p>
        {q.e && PROBLEM[q.e] ? <p className="error" role="alert">{PROBLEM[q.e]}</p> : null}
        <form action={respondToEnquiryAction} className="stack admin-card" style={{ gap: '1.2rem' }}>
          <input type="hidden" name="id" value={enquiry.id} />
          <input type="hidden" name="t" value={q.t} />
          <fieldset className="field">
            <legend>Your answer</legend>
            <label className="check"><input type="radio" name="choice" value="accept" defaultChecked={chosen === 'accept'} required /><span><strong>Accept.</strong> {first} hears you would be glad to work with them and will be in touch by email. Their reply reaches you.</span></label>
            <label className="check"><input type="radio" name="choice" value="decline" defaultChecked={chosen === 'decline'} required /><span><strong>Decline.</strong> {first} hears you are unavailable for this request, with a link to the other Alchemists.</span></label>
          </fieldset>
          <div className="field">
            <label htmlFor="message">A personal message to {first} (optional)</label>
            <span className="hint">Sent with your answer, in your own words. For example a kind note, or a time you are free.</span>
            <textarea id="message" name="message" maxLength={MAX_PERSONAL_MESSAGE} rows={5} />
          </div>
          <div><button type="submit" className="btn btn--honey btn--lg">Send my answer</button></div>
          <p className="small" style={{ color: 'var(--muted)' }}>You can answer once. To say more later, reply to the enquiry email.</p>
        </form>
      </>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '42rem' }}>
        <div className="stack" style={{ gap: '1.2rem' }}>
          <Eyebrow>An enquiry through Empatherapy</Eyebrow>
          {body}
        </div>
      </div>
    </section>
  );
}
