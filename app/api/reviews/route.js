import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getStore } from '@/lib/store/index.mjs';
import { publicContent } from '@/lib/content-store.mjs';
import { submitReview } from '@/lib/reviews.mjs';
import { notifyReview } from '@/lib/notify.mjs';
import { hasPortal } from '@/lib/accounts.mjs';
import { createSharedLimiter, clientKey } from '@/lib/ratelimit.mjs';

export const dynamic = 'force-dynamic';

const byAddress = createSharedLimiter({ name: 'review', max: 3, windowMs: 60 * 60 * 1000, getStore });
const MAX_BYTES = 6_000;
const json = (body, status, headers) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

/**
 * Receives a review for an Alchemist. Anyone can write one for any real, public profile.
 * Checks: storage on, same origin, rate limit, size, spam trap, validation and both ticks.
 * The review waits until it is read: nothing shows on the profile from here. Never echoes the review back.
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
  if (body.website_url) return json({ ok: true, support: false }, 201); // spam trap: pretend it worked, store nothing

  const { alchemists } = await publicContent(store);
  const alchemist = alchemists.find((a) => a.id === body.alchemist_id);
  const result = await submitReview(store, alchemist, body);
  if (!result.ok) {
    if (result.reason === 'invalid') return json({ error: 'invalid', errors: result.errors }, 400);
    if (result.reason === 'full') return json({ error: 'full' }, 429);
    return json({ error: 'unavailable' }, 404);
  }
  try {
    await notifyReview(result.record, alchemist, process.env, globalThis.fetch, { portal: await hasPortal(store, alchemist.id) });
  } catch (e) {
    console.error('Review notification failed:', e.message);
  }
  revalidatePath('/admin', 'layout');
  return json({ ok: true, support: result.support }, 201);
}
