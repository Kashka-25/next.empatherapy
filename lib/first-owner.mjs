/**
 * Creating the first owner account, before anyone can sign in.
 *
 * Open only while the store is Supabase and no active owner exists. The person proves they run the site by typing
 * the Supabase service-role key, which only the person with the host's settings has. Once an owner exists this
 * closes for good (the page gives a plain 404). Nothing is stored except the new account.
 */
import { createAccount, activeOwnerCount } from './accounts.mjs';
import { envValue } from './env-value.mjs';

const enc = new TextEncoder();
async function digest(s) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(String(s ?? ''))));
}
/** Same-length digests compared without an early exit. */
export async function keyMatches(typed, expected) {
  if (!expected || typeof typed !== 'string' || typed.length > 2000) return false;
  const [a, b] = await Promise.all([digest(typed.trim()), digest(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function setupPossible(env = process.env) {
  return envValue(env, 'EMPATHERAPY_STORE').toLowerCase() === 'supabase' && envValue(env, 'SUPABASE_SERVICE_ROLE_KEY').length >= 32;
}

/** @returns {Promise<{ok:true, account} | {ok:false, closed?:true, errors?:object}>} */
export async function createFirstOwner(store, input, env = process.env) {
  if (!store || !setupPossible(env)) return { ok: false, closed: true };
  if ((await activeOwnerCount(store)) > 0) return { ok: false, closed: true };
  if (!(await keyMatches(input.key, envValue(env, 'SUPABASE_SERVICE_ROLE_KEY')))) return { ok: false, errors: { key: 'That key does not match. Copy the service-role key again from Supabase (Project Settings, API Keys).' } };
  if (input.password !== input.confirm) return { ok: false, errors: { confirm: 'The two passwords are different.' } };
  const r = await createAccount(store, { email: input.email, name: input.name, role: 'owner', password: input.password });
  if (!r.ok) return r;
  return { ok: true, account: r.account };
}
