/**
 * Which build of the site this is, so an open tab can tell when a newer one has gone live (Cassidy, 23 Dec 2026:
 * "make sure when we make updates that the laptops and phones are able to pick up these updates").
 * On Vercel it is the git commit the build came from. The same value is baked into the browser code at build time
 * (next.config.js) and read at run time by /api/version, so the two differ only once a newer build is live.
 */
export const appVersion = (env = process.env) => env.VERCEL_GIT_COMMIT_SHA || env.NEXT_PUBLIC_APP_VERSION || 'local';

/** True when the server reports a different, real build from the one this page was loaded with. */
export const isNewerBuild = (mine, live) => Boolean(mine && live && mine !== 'local' && live !== 'local' && mine !== live);

/** True when a field holds text the visitor typed, so a reload would lose it. */
export function hasTypedText(doc) {
  if (!doc?.querySelectorAll) return false;
  for (const el of doc.querySelectorAll('textarea, input')) {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    if (['hidden', 'submit', 'button', 'checkbox', 'radio', 'file', 'range', 'color'].includes(type)) continue;
    if (String(el.value ?? '') !== String(el.defaultValue ?? '')) return true;
  }
  return false;
}
