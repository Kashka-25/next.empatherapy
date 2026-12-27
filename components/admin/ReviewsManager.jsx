import CopyText from '@/components/admin/CopyText';
import PendingButton from '@/components/admin/PendingButton';
import { setReviewsOnAction, renewReviewLinkAction, moderateReviewAction, deleteReviewAction } from '@/app/admin/review-actions';
import { REVIEW_STATUS_LABEL, HIDE_REASONS, reviewLink } from '@/lib/reviews.mjs';

/** The words a practitioner can send a past client, with their link. Theirs to change before sending. */
export function inviteMessage(firstName, link) {
  return `Hi, thank you again for our time together. If you would like to, I would be grateful for a few words about your experience on my Empatherapy profile:\n\n${link}\n\nYou can choose to show your first name, your initials or no name at all. No pressure at all, and thank you.\n\n${firstName}`;
}

const when = (iso) => new Date(iso).toLocaleDateString('en-AU', { dateStyle: 'medium' });

/**
 * One Alchemist's reviews: the on/off switch, their private link and invite words, and every review with Show and
 * Hide. Used in the team's Reviews page and in an Alchemist's own space. `canDelete` only for owners.
 */
export default function ReviewsManager({ alchemist, settings, reviews, base, canDelete = false, own = false }) {
  const first = alchemist.name.split(' ')[0];
  const link = settings.token ? reviewLink(base, alchemist.slug, settings.token) : '';
  const waiting = reviews.filter((r) => r.status === 'waiting');
  const rest = reviews.filter((r) => r.status !== 'waiting');
  const whatsapp = link ? `https://wa.me/?text=${encodeURIComponent(inviteMessage(first, link))}` : '';

  return (
    <section className="admin-card stack" aria-labelledby={`rev-${alchemist.id}`} style={{ gap: '1rem' }}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2 id={`rev-${alchemist.id}`} style={{ fontSize: '1.4rem' }}>{own ? 'Your reviews' : alchemist.name}</h2>
        <span className="tag">{settings.on ? 'Reviews on' : 'Reviews off'}{waiting.length ? ` · ${waiting.length} waiting` : ''}</span>
      </div>

      <form action={setReviewsOnAction} className="row">
        <input type="hidden" name="alchemist_id" value={alchemist.id} />
        <input type="hidden" name="on" value={settings.on ? 'no' : 'yes'} />
        <PendingButton className={settings.on ? 'btn btn--soft btn--sm' : 'btn btn--honey btn--sm'} pendingText="Saving…">{settings.on ? 'Turn reviews off' : 'Turn reviews on'}</PendingButton>
        <span style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{settings.on ? `Reviews you show appear on ${own ? 'your' : `${first}'s`} profile, and the link below works.` : `Nothing shows on ${own ? 'your' : 'the'} profile and the link does not work. Leave reviews off if you are registered with AHPRA (for example as a psychologist): its rules do not allow testimonials.`}</span>
      </form>

      {settings.on && link ? (
        <div className="stack" style={{ gap: '0.6rem' }}>
          <h3 style={{ fontSize: '1.1rem' }}>Invite a past client</h3>
          <p style={{ fontSize: '0.95rem' }}>Send this private link to people {own ? 'you have' : `${first} has`} worked with. Only people with the link can write a review. Please invite clients whether or not you expect a glowing review, and offer nothing in return.</p>
          <p style={{ wordBreak: 'break-all', fontFamily: 'monospace', fontSize: '0.88rem', background: 'var(--parchment, #faf6ee)', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius)' }}>{link}</p>
          <div className="row">
            <CopyText text={link} label="Copy the link" />
            <CopyText text={inviteMessage(first, link)} label="Copy a message with the link" />
            <a className="btn btn--soft btn--sm" href={whatsapp} target="_blank" rel="noopener noreferrer">Open in WhatsApp</a>
          </div>
          <details>
            <summary style={{ cursor: 'pointer', fontSize: '0.92rem' }}>See the message</summary>
            <p style={{ whiteSpace: 'pre-line', fontSize: '0.92rem', marginTop: '0.5rem' }}>{inviteMessage(first, link)}</p>
          </details>
          <form action={renewReviewLinkAction}>
            <input type="hidden" name="alchemist_id" value={alchemist.id} />
            <PendingButton className="btn btn--soft btn--sm" pendingText="Making a new link…">Make a new link (the old one stops working)</PendingButton>
          </form>
        </div>
      ) : null}

      <div className="stack" style={{ gap: '0.8rem' }}>
        <h3 style={{ fontSize: '1.1rem' }}>{waiting.length ? `Waiting to be read (${waiting.length})` : 'Nothing waiting to be read'}</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>Please show reviews whether they are glowing or not. Hold one back only for one of the reasons in the list, and never change the words: hiding honest, less glowing reviews can mislead visitors and break consumer law.</p>
        {[...waiting, ...rest].map((r) => <ReviewRow key={r.id} r={r} canDelete={canDelete} />)}
        {!reviews.length ? <p style={{ color: 'var(--muted)' }}>No reviews yet.</p> : null}
      </div>
    </section>
  );
}

function ReviewRow({ r, canDelete }) {
  return (
    <article className="stack" style={{ gap: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '0.8rem' }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span><strong>{r.name}</strong> <span style={{ color: 'var(--muted)' }}>(shows as &ldquo;{r.display}&rdquo;) · {when(r.created_at)}</span></span>
        <span className={r.status === 'shown' ? 'tag tag--sage' : 'tag'}>{REVIEW_STATUS_LABEL[r.status]}{r.status === 'hidden' && r.hidden_reason ? `: ${HIDE_REASONS[r.hidden_reason]?.toLowerCase()}` : ''}</span>
      </div>
      <blockquote style={{ margin: 0, whiteSpace: 'pre-line' }}>{r.text}</blockquote>
      {r.support_flag ? <p className="demo-note" style={{ fontSize: '0.9rem' }}>Some words in this review may mean the person is having a hard time. You may want to reach out to them gently.</p> : null}
      {r.health_flag ? <p className="demo-note" style={{ fontSize: '0.9rem' }}>This review may describe health results (for example a cure). On a wellness site that can read as a health claim. You could ask the person whether they would rewrite it, or hide it for that reason.</p> : null}
      <div className="row">
        {r.status !== 'shown' ? (
          <form action={moderateReviewAction}>
            <input type="hidden" name="id" value={r.id} /><input type="hidden" name="action" value="show" />
            <PendingButton className="btn btn--honey btn--sm" pendingText="Showing…">Show on the profile</PendingButton>
          </form>
        ) : null}
        {r.status !== 'hidden' ? (
          <form action={moderateReviewAction} className="row">
            <input type="hidden" name="id" value={r.id} /><input type="hidden" name="action" value="hide" />
            <label className="sr-only" htmlFor={`reason-${r.id}`}>Why hide it?</label>
            <select id={`reason-${r.id}`} name="reason" defaultValue="" required>
              <option value="" disabled>Why hide it?</option>
              {Object.entries(HIDE_REASONS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
            <PendingButton className="btn btn--soft btn--sm" pendingText="Hiding…">Hide</PendingButton>
          </form>
        ) : null}
        {canDelete ? (
          <form action={deleteReviewAction}>
            <input type="hidden" name="id" value={r.id} />
            <PendingButton className="btn btn--soft btn--sm" pendingText="Deleting…">Delete for good</PendingButton>
          </form>
        ) : null}
      </div>
    </article>
  );
}
