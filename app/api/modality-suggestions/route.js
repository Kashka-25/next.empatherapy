import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getStore } from '@/lib/store/index.mjs';
import { submitSuggestion } from '@/lib/modality-suggestions.mjs';
import { notifySuggestion } from '@/lib/notify.mjs';
import { createSharedLimiter, clientKey } from '@/lib/ratelimit.mjs';

export const dynamic = 'force-dynamic';

const byAddress = createSharedLimiter({ name: 'suggestion', max: 5, windowMs: 60 * 60 * 1000, getStore });
const MAX_BYTES = 3_000;
const json = (body, status, headers) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

/**
 * Receives a "Suggest a modality" note from /modalities. Checks: storage on, same origin, rate limit, size,
 * spam trap and validation. Keeps only the practice's name and the optional note. Never echoes them back.
 */
export async function POST(request) {
  const store = getStore();
  if (!store) return json({ error: 'not_open' }, 503);

  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return json({ error: 'forbidden' }, 403);

  const limit = await byAddress.check(clientKey(request.headers));
  if (!limit.ok) return json({ error: 'too_many' }, 429, { 'Retry-After': String(limit.retryAfterSeconds) });

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return json({ error: 'too_large' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'bad_request' }, 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'bad_request' }, 400);
  if (body.website_url) return json({ ok: true }, 201); // spam trap: pretend it worked, store nothing

  const result = await submitSuggestion(store, body);
  if (!result.ok) {
    if (result.reason === 'invalid') return json({ error: 'invalid', errors: result.errors }, 400);
    if (result.reason === 'full') return json({ error: 'full' }, 429);
    return json({ error: 'unavailable' }, 503);
  }
  try { await notifySuggestion(result.record); }
  catch (e) { console.error('Suggestion notification failed:', e.message); }
  revalidatePath('/admin', 'layout');
  return json({ ok: true }, 201);
}
