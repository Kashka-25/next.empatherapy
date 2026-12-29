'use client';
import { useEffect, useRef, useState } from 'react';
import '@/styles/calm.css';

/**
 * The breath, with no background of its own (Cassidy, 21 Dec 2026). The golden orb grows as you breathe in ("Inhale"),
 * rests, and settles as you breathe out ("Exhale"), right on the page's own colour; then it gives way to the blue
 * teacup. Under the cup, "Breathe with us" plays the breath again and again until Stop is pressed, the breath is
 * scrolled out of view, or the visitor leaves the page or switches away. Reduced motion shows the cup and no loop.
 * The cup's steam waves with the breath and the tea ripples softly (Cassidy, 27 and 29 Dec 2026: teacup-breathing.svg, the
 * steam at the same pace as the breath); reduced motion gets the still cup.
 * Purely visual: nothing is stored or measured.
 */
const INTRO = [
  { phase: 'prepare', ms: 1200, word: '' },
  { phase: 'in', ms: 4000, word: 'Inhale' },
  { phase: 'hold', ms: 1500, word: '' },
  { phase: 'out', ms: 6000, word: 'Exhale' },
];
const ROUND = [
  { phase: 'in', ms: 4000, word: 'Inhale' },
  { phase: 'hold', ms: 1500, word: '' },
  { phase: 'out', ms: 6000, word: 'Exhale' },
  { phase: 'rest', ms: 1000, word: '' },
];
const CUP = { phase: 'cup', ms: 0, word: '' };

export default function BreathMoment({ after = '', quiet = false, className = '', waitForOpening = false }) {
  const rootRef = useRef(null);
  const [mode, setMode] = useState('intro'); // wait | intro | cup | loop
  const [i, setI] = useState(0);
  const [still, setStill] = useState(false); // reduced motion

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setStill(true); setMode('cup'); return undefined; }
    // on the homepage, the breath waits until the opening film has finished
    if (!waitForOpening || window.__empOpening !== 'playing') return undefined;
    setMode('wait');
    const go = () => { setI(0); setMode('intro'); };
    window.addEventListener('emp-opening-done', go, { once: true });
    return () => window.removeEventListener('emp-opening-done', go);
  }, [waitForOpening]);

  // step through the intro once, or the rounds again and again
  useEffect(() => {
    if (mode === 'cup' || mode === 'wait') return undefined;
    const plan = mode === 'intro' ? INTRO : ROUND;
    const t = setTimeout(() => {
      if (mode === 'intro' && i === plan.length - 1) { setMode('cup'); setI(0); return; }
      setI((n) => (n + 1) % plan.length);
    }, plan[i].ms);
    return () => clearTimeout(t);
  }, [mode, i]);

  // the loop stops when the breath leaves the screen, or the visitor leaves the page or switches away
  useEffect(() => {
    if (mode !== 'loop') return undefined;
    const stop = () => { setMode('cup'); setI(0); };
    const onHidden = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('blur', stop);
    window.addEventListener('pagehide', stop);
    let io;
    if (rootRef.current && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); }, { threshold: 0.25 });
      io.observe(rootRef.current);
    }
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('blur', stop);
      window.removeEventListener('pagehide', stop);
      io?.disconnect();
    };
  }, [mode]);

  const step = mode === 'cup' ? CUP : mode === 'wait' ? INTRO[0] : (mode === 'intro' ? INTRO : ROUND)[i];

  return (
    <div ref={rootRef} className={`bm${quiet ? ' bm--quiet' : ''} ${className}`} data-phase={step.phase} data-mode={mode}>
      <div className="bm__stage" aria-hidden="true">
        <img className="bm__orb" src="/golden-pause/breathe/orb-full.webp" alt="" width={960} height={960} />
        <img className="bm__cup" src={still ? '/golden-pause/teacup.svg' : '/golden-pause/teacup-breathing.svg'} alt="" width={930} height={890} />
        <span className="bm__word" key={`${mode}-${i}`}>{step.word}</span>
      </div>
      <p className="sr-only" aria-live="polite">{mode === 'loop' && step.word ? step.word : ''}</p>
      {mode === 'cup' && after ? <p className="bm__line">{after}</p> : null}
      {mode === 'cup' && !still ? (
        <button type="button" className="btn btn--honey btn--sm bm__btn" onClick={() => { setI(0); setMode('loop'); }}>Breathe with us</button>
      ) : null}
      {mode === 'loop' ? (
        <button type="button" className="btn btn--soft btn--sm bm__btn" onClick={() => { setMode('cup'); setI(0); }}>Stop</button>
      ) : null}
      {mode === 'intro' && !quiet ? (
        <button type="button" className="bm__skip link-arrow" onClick={() => { setMode('cup'); setI(0); }}>Skip</button>
      ) : null}
    </div>
  );
}
