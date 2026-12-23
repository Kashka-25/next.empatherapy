'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { isNewerBuild, hasTypedText } from '@/lib/app-version.mjs';

const MINE = process.env.NEXT_PUBLIC_APP_VERSION || 'local';
const EVERY = 10 * 60 * 1000; // look every ten minutes while the tab is open
const MIN_GAP = 60 * 1000; // and whenever the tab comes back into view, at most once a minute

/**
 * Keeps open tabs current (Cassidy, 23 Dec 2026). New visits always get the latest site already; this is for a tab
 * left open on a laptop or phone. When a newer build is live, the page reloads at the next change of page, or when
 * the tab comes back into view, but never while someone has typed into a form, so nothing they wrote is lost.
 */
export default function UpdateWatcher() {
  const pathname = usePathname();
  const stale = useRef(false);
  const lastCheck = useRef(0);
  const firstPath = useRef(true);

  useEffect(() => {
    if (MINE === 'local') return undefined;
    const check = async () => {
      if (stale.current || Date.now() - lastCheck.current < MIN_GAP) return;
      lastCheck.current = Date.now();
      try {
        const r = await fetch('/api/version', { cache: 'no-store' });
        const { version } = await r.json();
        if (isNewerBuild(MINE, version)) stale.current = true;
      } catch { /* offline or a blip: try again later */ }
    };
    const onVisible = async () => {
      if (document.visibilityState !== 'visible') return;
      await check();
      if (stale.current && !hasTypedText(document)) window.location.reload();
    };
    const timer = setInterval(check, EVERY);
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, []);

  useEffect(() => {
    if (firstPath.current) { firstPath.current = false; return; }
    if (stale.current) window.location.reload(); // the new page loads from the new build
  }, [pathname]);

  return null;
}
