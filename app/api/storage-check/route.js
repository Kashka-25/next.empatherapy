import { NextResponse } from 'next/server';
import { getStore, storeKind } from '@/lib/store/index.mjs';
import { keyShape } from '@/lib/key-shape.mjs';
import { envValue } from '@/lib/env-value.mjs';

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
    const message = String(e?.message ?? '');
    const status = /\((\d{3})\)/.exec(message)?.[1] ?? null;
    const code = e?.cause?.code ?? null; // like ENOTFOUND: a system code, never a value from the settings
    let hint;
    if (status === '401' || status === '403') hint = 'The key was refused: copy SUPABASE_SERVICE_ROLE_KEY again from Supabase.';
    else if (status) hint = 'The database answered with an error.';
    else if (/ByteString|header/i.test(message)) hint = 'The key has a character that is not part of it (often a curly quote or a hidden character): paste SUPABASE_SERVICE_ROLE_KEY again.';
    else if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') hint = 'That database address does not exist: check SUPABASE_URL is exactly https://<project>.supabase.co.';
    else hint = 'The database could not be reached: check SUPABASE_URL.';
    const key = keyShape(envValue(process.env, 'SUPABASE_SERVICE_ROLE_KEY')); // shape only, never the key
    return NextResponse.json({ storage: 'error', kind, status, code, hint, key }, { status: 503, headers });
  }
}
