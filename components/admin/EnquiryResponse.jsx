/** The answer an Alchemist sent with the Accept or Decline link in their email, if any (lib/enquiry-response.mjs). */
export default function EnquiryResponse({ enquiry, own = false }) {
  const r = enquiry?.response;
  if (!r) return null;
  const who = own ? 'You' : enquiry.alchemist_name ?? 'The Alchemist';
  const told = r.notified ? (r.notified.client ? ' The client was emailed.' : ' The email to the client did not go out.') : '';
  return (
    <p className="demo-note" role="status">
      <strong>{who} {r.choice === 'accept' ? 'accepted' : 'declined'} from the email link</strong> on {new Date(r.at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}.{told}
      {r.message ? <><br />Message to the client: <span style={{ whiteSpace: 'pre-wrap' }}>{r.message}</span></> : null}
    </p>
  );
}
