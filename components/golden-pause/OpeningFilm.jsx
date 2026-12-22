import { OPENING_SCRIPT } from '@/lib/opening.mjs';
import '@/styles/opening.css';

/**
 * The honey film as the opening of the site (Cassidy, 21 Dec 2026). Full screen on a fresh visit to the homepage, with
 * Skip, then it fades into the page. Everything that moves is run by the inline script (lib/opening.mjs), so it starts
 * before the page shows and needs no React. Server-rendered hidden (op--nojs): without JavaScript it never appears.
 */
export default function OpeningFilm() {
  return (
    <div className="op op--nojs" aria-label="Opening film" role="region" suppressHydrationWarning>
      <video className="op__video" muted playsInline preload="auto" aria-hidden="true" disablePictureInPicture suppressHydrationWarning />
      <img className="op__word" src="/golden-pause/wordmark-script.webp" alt="Empatherapy" />
      <p className="op__tag">Discover new pathways to yourself.</p>
      <p className="sr-only">A short silent film: honey drips from a wooden honey dipper and writes the name Empatherapy in flowing golden script, then drips into a teacup of chamomile tea. Press Skip to go straight to the page.</p>
      <button type="button" className="op__skip" data-op="skip">Skip</button>
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
    </div>
  );
}
