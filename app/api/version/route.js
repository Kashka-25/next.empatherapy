import { appVersion } from '@/lib/app-version.mjs';

export const dynamic = 'force-dynamic';

/** The build that is live now. Never cached, so an open tab always learns about the newest one. */
export function GET() {
  return Response.json({ version: appVersion() }, { headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Robots-Tag': 'noindex' } });
}
