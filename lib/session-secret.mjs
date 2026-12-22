/**
 * The key that signs admin sign-in cookies.
 *
 * ADMIN_SESSION_SECRET (32+ characters) is used when it is set. When it is not, and the site stores its data in
 * Supabase, the key is derived from SUPABASE_SERVICE_ROLE_KEY with HMAC-SHA256 and a fixed label. That key is
 * already a long private secret kept only in the host's settings, so there is one less secret to make up and paste.
 * Changing the Supabase key (or setting ADMIN_SESSION_SECRET later) signs everyone out, which is the safe direction.
 *
 * Web Crypto only, so this works in the Node server and in middleware.
 */
import { MIN_SECRET_LENGTH } from './session.mjs';
import { envValue } from './env-value.mjs';

const LABEL = 'empatherapy-admin-session-v1';
const enc = new TextEncoder();
const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const ownSecret = (env) => {
  const v = env.ADMIN_SESSION_SECRET || '';
  return v.length >= MIN_SECRET_LENGTH ? v : null;
};
const supabaseKey = (env) => {
  if (envValue(env, 'EMPATHERAPY_STORE').toLowerCase() !== 'supabase') return null;
  const k = envValue(env, 'SUPABASE_SERVICE_ROLE_KEY');
  return k.length >= MIN_SECRET_LENGTH ? k : null;
};

/** 'own' when ADMIN_SESSION_SECRET is set, 'derived' when it comes from the Supabase key, else null. Never the value. */
export const sessionSecretSource = (env = process.env) => (ownSecret(env) ? 'own' : supabaseKey(env) ? 'derived' : null);
export const sessionSecretAvailable = (env = process.env) => sessionSecretSource(env) !== null;

const cache = new Map();
/** The signing key, or '' when there is none (callers then treat everyone as signed out). */
export async function sessionSecret(env = process.env) {
  const own = ownSecret(env);
  if (own) return own;
  const key = supabaseKey(env);
  if (!key) return '';
  if (!cache.has(key)) {
    const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    cache.set(key, b64url(new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(LABEL)))));
  }
  return cache.get(key);
}
