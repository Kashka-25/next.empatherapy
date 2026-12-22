import { whatsappLink } from '@/lib/contact.mjs';

/** "Or reach out directly": email, and WhatsApp when the practitioner has given a number (Cassidy, 22 Dec 2026). */
export default function ContactLinks({ firstName, email, whatsapp, style }) {
  const wa = whatsappLink(whatsapp);
  if (!email && !wa) return null;
  return (
    <p className="contact-links" style={{ fontSize: '0.95rem', ...style }}>
      Or reach out to {firstName} directly{wa ? ' on WhatsApp or by email' : ' by email'}:{' '}
      {wa ? <><a className="link-arrow" href={wa} rel="noopener noreferrer" target="_blank">WhatsApp</a>{email ? ' · ' : ''}</> : null}
      {email ? <a className="link-arrow" href={`mailto:${email}`}>{email}</a> : null}
    </p>
  );
}
