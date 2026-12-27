/**
 * The address the page is being viewed at (for links shown in the admin), so a link made on a preview opens that
 * preview, and on the live site opens the live site. Falls back to SITE_URL.
 */
import { siteUrl } from './site.mjs';

export function requestOrigin(h, env = process.env) {
  const host = h?.get?.('x-forwarded-host') || h?.get?.('host');
  if (!host || !/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return siteUrl(env);
  const proto = (h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https')).split(',')[0].trim();
  return `${proto === 'http' ? 'http' : 'https'}://${host}`;
}
