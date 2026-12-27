'use client';

/** The name of the event a Way to Work Together sends to the enquiry form on the same page. */
export const CHOOSE_SESSION = 'empatherapy:choose-session';

/**
 * "Ways to work together" on a profile. When the Alchemist takes enquiries, each way is a link: pressing it opens the
 * enquiry form beside it with that way already chosen and named in the form's heading (Cassidy, 27 Dec 2026).
 * Works for every Alchemist's own sessions, whatever they call them. Without JavaScript the link still jumps to the form.
 */
export default function WaysToWork({ sessions = [], linked = false }) {
  const choose = (title) => (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent(CHOOSE_SESSION, { detail: title }));
  };
  return (
    <div className="price-list">
      {sessions.map((s) => {
        const inner = (
          <>
            <div>
              <strong>{s.title}</strong>
              <small>{s.duration} · {s.description}</small>
              {linked ? <span className="price-row__cta" aria-hidden="true">Book this</span> : null}
            </div>
            <span className="price">{s.price}</span>
          </>
        );
        return linked ? (
          <a className="price-row price-row--link" key={s.title} href="#reach-out" onClick={choose(s.title)} aria-label={`Book ${s.title}, ${s.duration}, ${s.price}`}>{inner}</a>
        ) : (
          <div className="price-row" key={s.title}>{inner}</div>
        );
      })}
    </div>
  );
}
