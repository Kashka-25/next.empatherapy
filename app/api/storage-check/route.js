import { NextResponse } from 'next/server';
import { getStore, storeKind } from '@/lib/store/index.mjs';

export const dynamic = 'force-dynamic';

/**
 * Says whether the site can reach its database, and nothing else: no data, no settings, no key.
 * For checking the host's settings after a change. Kept out of search engines.
 */
export async function GET() {
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  const kind = storeKind();
  if (!kind) return NextResponse.json({ storage: 'off' }, { headers });
  try {
    await getStore().get('admins', 'storage-check');
    return NextResponse.json({ storage: 'ok', kind }, { headers });
  } catch (e) {
    const status = /\((\d{3})\)/.exec(String(e?.message))?.[1] ?? null;
    const hint = status === '401' || status === '403' ? 'The key was refused: check SUPABASE_SERVICE_ROLE_KEY.'
      : status ? 'The database answered with an error.' : 'The database could not be reached: check SUPABASE_URL.';
    return NextResponse.json({ storage: 'error', kind, status, hint }, { status: 503, headers });
  }
}
