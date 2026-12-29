/**
 * The opening film (Cassidy, 21 Dec 2026): when someone first arrives on the homepage, the honey film plays full screen,
 * then fades into the page. Never a gate: Skip (or Escape) leaves at once, it is silent, it stops by itself if the film
 * cannot start, and nothing is stored or measured. It plays only on a fresh page load of the homepage, never again when
 * moving around the site, and not at all for reduced motion, Save-Data, or a link to a part of the page.
 *
 * Plain JavaScript, run inline as the page is read (before the site's scripts), so the page never flashes up first.
 * Without JavaScript the film stays hidden. While it plays, window.__empOpening is 'playing'; when it ends the window
 * gets an 'emp-opening-done' event, so the breath in the hero waits for it.
 */
export function runOpening(root, w, d) {
  if (!root || !w || !d || w.__empOpening) return;
  var done = function () { w.__empOpening = 'done'; };
  var mq = function (q) { try { return !!(w.matchMedia && w.matchMedia(q).matches); } catch (e) { return false; } };
  var conn = w.navigator && w.navigator.connection;
  if (mq('(prefers-reduced-motion: reduce)') || (conn && conn.saveData) || (w.location && w.location.hash)) { done(); return; }
  var v = root.querySelector('video');
  if (!v || typeof v.play !== 'function') { done(); return; }

  var square = (w.innerWidth || 1) / Math.max(1, w.innerHeight || 1) < 1.2;
  root.classList.add(square ? 'op--square' : 'op--wide');
  root.classList.remove('op--nojs');
  w.__empOpening = 'playing';
  var body = d.body;
  var overflow = body ? body.style.overflow : '';
  if (body) body.style.overflow = 'hidden';

  var over = false;
  var finish = function (fast) {
    if (over) return;
    over = true;
    root.classList.add('op--leaving');
    if (body) body.style.overflow = overflow;
    done();
    d.removeEventListener('keydown', onKey);
    try { w.dispatchEvent(new w.Event('emp-opening-done')); } catch (e) { /* ignore */ }
    w.setTimeout(function () {
      root.classList.add('op--gone');
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* ignore */ }
    }, fast ? 350 : 1000);
  };
  var onKey = function (e) { if (e && e.key === 'Escape') finish(true); };
  d.addEventListener('keydown', onKey);
  var skip = root.querySelector('[data-op="skip"]');
  if (skip) skip.addEventListener('click', function () { finish(true); });

  v.addEventListener('timeupdate', function () {
    var t = v.currentTime || 0;
    root.classList.toggle('op--word', t >= 10.1);
    root.classList.toggle('op--tag', t >= 11);
  });
  v.addEventListener('ended', function () { root.classList.add('op--word', 'op--tag'); w.setTimeout(finish, 1200); });
  v.addEventListener('error', function () { finish(true); });
  // the backdrop behind the film (only on tall screens) fades up with the film, which opens from parchment
  v.addEventListener('playing', function () { root.classList.add('op--lit'); });

  var file = square ? 'square' : 'wide';
  v.muted = true;
  v.poster = '/golden-pause/poster-' + file + '.jpg';
  v.src = '/golden-pause/film-' + file + '.mp4';
  try {
    var p = v.play();
    if (p && typeof p.catch === 'function') p.catch(function () { finish(true); });
  } catch (e) { finish(true); return; }
  // if the film has not started after a few seconds (slow connection, blocked), the page is not held back
  w.setTimeout(function () { if (!over && (v.currentTime || 0) < 0.2) finish(true); }, 5000);
  // and never longer than the film plus a little
  w.setTimeout(function () { finish(); }, 20000);
}

/** The inline script: runs runOpening on the element that holds it. */
export const OPENING_SCRIPT = `(${runOpening.toString()})(document.currentScript&&document.currentScript.parentNode,window,document)`;
