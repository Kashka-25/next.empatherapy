'use client';
import { useEffect, useState } from 'react';
import '@/styles/calm.css';

/**
 * One breath, with no background of its own (Cassidy, 21 Dec 2026: the film's garden backdrop "looks separate from
 * the website"). The golden orb (transparent) grows as you breathe in, rests, and settles as you breathe out, right on
 * the page's own colour; then it gives way to the teacup symbol. Skip at any time. Reduced motion shows the teacup.
 * Purely visual: nothing is stored or measured.
 */
const PLAN = [
  { phase: 'prepare', ms: 1500, line: 'Let your shoulders soften.' },
  { phase: 'in', ms: 4000, line: 'Breathe in…' },
  { phase: 'hold', ms: 2000, line: 'Rest for a moment…' },
  { phase: 'out', ms: 6000, line: 'And slowly let it go.' },
  { phase: 'cup', ms: 0, line: '' },
];

export default function BreathMoment({ after = 'You are not alone. We will be in touch soon.', autoStart = true, quiet = false, className = '' }) {
  const [i, setI] = useState(autoStart ? 0 : -1);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setI(PLAN.length - 1); return undefined; }
    if (i < 0 || i >= PLAN.length - 1) return undefined;
    const t = setTimeout(() => setI((n) => n + 1), PLAN[i].ms);
    return () => clearTimeout(t);
  }, [i]);

  const step = PLAN[Math.max(0, i)];
  const done = step.phase === 'cup';

  if (i < 0) {
    return <button type="button" className="btn btn--honey" onClick={() => setI(0)}>Take one breath with us</button>;
  }

  // quiet: a picture only (the homepage square), no words and no Skip, hidden from screen readers; it ends on the cup.
  if (quiet) {
    return (
      <div className={`bm bm--quiet ${className}`} data-phase={step.phase} aria-hidden="true">
        <div className="bm__stage">
          <img className="bm__orb" src="/golden-pause/breathe/orb-full.webp" alt="" width={960} height={960} />
          <img className="bm__cup" src="/golden-pause/teacup.svg" alt="" width={930} height={890} />
        </div>
      </div>
    );
  }

  return (
    <div className={`bm ${className}`} data-phase={step.phase}>
      <div className="bm__stage" aria-hidden="true">
        <img className="bm__orb" src="/golden-pause/breathe/orb-full.webp" alt="" width={960} height={960} />
        <img className="bm__cup" src="/golden-pause/teacup.svg" alt="" width={930} height={890} />
      </div>
      <p className="bm__line" role="status" aria-live="polite">{done ? after : step.line}</p>
      {!done ? <button type="button" className="bm__skip link-arrow" onClick={() => setI(PLAN.length - 1)}>Skip</button> : null}
    </div>
  );
}
