import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryDriver } from '../lib/store/index.mjs';
import { sessionSecret, sessionSecretSource } from '../lib/session-secret.mjs';
import { createSession, readSession } from '../lib/session.mjs';
import { createFirstOwner, keyMatches, setupPossible } from '../lib/first-owner.mjs';
import { authenticate, activeOwnerCount } from '../lib/accounts.mjs';
import { launchChecks } from '../lib/launch.mjs';

const KEY = 'sb_secret_' + 'k'.repeat(40);
const env = { EMPATHERAPY_STORE: 'supabase', SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SERVICE_ROLE_KEY: KEY };

test('the sign-in secret comes from ADMIN_SESSION_SECRET first, then from the Supabase key, never otherwise', async () => {
  assert.equal(sessionSecretSource({}), null);
  assert.equal(await sessionSecret({}), '');
  assert.equal(sessionSecretSource({ ...env, EMPATHERAPY_STORE: 'file' }), null, 'only for Supabase');
  assert.equal(sessionSecretSource({ ...env, SUPABASE_SERVICE_ROLE_KEY: 'short' }), null);
  assert.equal(sessionSecretSource(env), 'derived');
  const own = 'o'.repeat(40);
  assert.equal(sessionSecretSource({ ...env, ADMIN_SESSION_SECRET: own }), 'own');
  assert.equal(await sessionSecret({ ...env, ADMIN_SESSION_SECRET: own }), own);
  const derived = await sessionSecret(env);
  assert.ok(derived.length >= 32 && !derived.includes(KEY) && derived !== KEY, 'derived, long, and not the key itself');
  assert.equal(await sessionSecret(env), derived, 'stable');
  assert.notEqual(await sessionSecret({ ...env, SUPABASE_SERVICE_ROLE_KEY: KEY + 'x' }), derived, 'a new key signs everyone out');
  const token = await createSession(derived, 60, Date.now(), { sub: 'abc', role: 'owner' });
  assert.equal((await readSession(token, derived)).sub, 'abc');
  assert.equal(await readSession(token, await sessionSecret({ ...env, ADMIN_SESSION_SECRET: own })), null);
});

test('the launch checklist counts a derived sign-in secret as ready and never shows it', async () => {
  const items = launchChecks({ env });
  const s = items.find((i) => i.id === 'session-secret');
  assert.equal(s.status, 'ready');
  assert.ok(!JSON.stringify(items).includes(KEY));
  assert.equal(launchChecks({ env: {} }).find((i) => i.id === 'session-secret').status, 'todo');
});

test('the first owner needs the Supabase key, matching passwords, and works only once', async () => {
  const store = createMemoryDriver();
  const input = { key: KEY, name: 'Cassidy', email: 'owner@example.test', password: 'a long password here', confirm: 'a long password here' };
  assert.equal(setupPossible({}), false);
  assert.deepEqual(await createFirstOwner(store, input, {}), { ok: false, closed: true }, 'closed without Supabase');
  assert.equal((await createFirstOwner(store, { ...input, key: 'wrong' }, env)).errors.key !== undefined, true);
  assert.equal((await createFirstOwner(store, { ...input, key: '' }, env)).ok, false);
  assert.ok((await createFirstOwner(store, { ...input, confirm: 'something else!!' }, env)).errors.confirm);
  assert.ok((await createFirstOwner(store, { ...input, password: 'short', confirm: 'short' }, env)).errors.password);
  assert.equal(await activeOwnerCount(store), 0, 'nothing made by failed tries');
  const r = await createFirstOwner(store, { ...input, key: `  ${KEY}\n` }, env);
  assert.equal(r.ok, true, 'spaces around a pasted key are fine');
  assert.equal(r.account.role, 'owner');
  assert.equal(r.account.password_hash, undefined, 'no hash handed back');
  assert.ok(await authenticate(store, 'owner@example.test', 'a long password here'));
  assert.deepEqual(await createFirstOwner(store, { ...input, email: 'second@example.test' }, env), { ok: false, closed: true }, 'closes once an owner exists');
  assert.equal(await activeOwnerCount(store), 1);
});

test('key comparison is exact', async () => {
  assert.equal(await keyMatches(KEY, KEY), true);
  assert.equal(await keyMatches(KEY.slice(0, -1), KEY), false);
  assert.equal(await keyMatches(KEY, ''), false);
  assert.equal(await keyMatches(undefined, KEY), false);
});

test('Seekers keep reaching Alchemists by email until both storage and real email are connected', async () => {
  const { enquiriesByEmail } = await import('../lib/enquiry-route.mjs');
  assert.equal(enquiriesByEmail({}), true);
  assert.equal(enquiriesByEmail(env), true, 'sign-ins alone do not switch the form');
  assert.equal(enquiriesByEmail({ ...env, EMPATHERAPY_MAIL: 'log' }), true);
  assert.equal(enquiriesByEmail({ ...env, EMPATHERAPY_MAIL: 'resend' }), false);
  assert.equal(enquiriesByEmail({ EMPATHERAPY_MAIL: 'resend' }), true);
});

test('a new Supabase secret key goes only in apikey; a legacy JWT key goes in both headers', async () => {
  const { supabaseKeyHeaders } = await import('../lib/store/supabase-auth.mjs');
  assert.deepEqual(supabaseKeyHeaders('sb_secret_abc'), { apikey: 'sb_secret_abc' });
  assert.deepEqual(supabaseKeyHeaders('eyJhbGciOi.x.y'), { apikey: 'eyJhbGciOi.x.y', Authorization: 'Bearer eyJhbGciOi.x.y' });
  const { createSupabaseDriver } = await import('../lib/store/supabase.mjs');
  let seen;
  const d = createSupabaseDriver({ url: 'https://x.supabase.co', key: KEY, fetchImpl: async (u, init) => { seen = init.headers; return new Response('[]'); } });
  await d.list('admins');
  assert.equal(seen.apikey, KEY);
  assert.equal(seen.Authorization, undefined);
});

test('during the build, unreadable storage gives empty reads instead of stopping the build', async () => {
  const { buildSafe } = await import('../lib/store/index.mjs');
  const broken = { name: 'x', list: async () => { throw new Error('Storage request failed (401).'); }, get: async () => { throw new Error('down'); }, put: async () => { throw new Error('no'); } };
  const warnings = [];
  const s = buildSafe(broken, (m) => warnings.push(m));
  assert.deepEqual(await s.list('alchemists'), []);
  assert.equal(await s.get('alchemists', 'a'), null);
  assert.equal(warnings.length, 1, 'warned once');
  await assert.rejects(() => s.put('alchemists', {}), 'writes still fail loudly');
});

test('settings pasted with spaces, line breaks or quotes still work', async () => {
  const { envValue } = await import('../lib/env-value.mjs');
  assert.equal(envValue({ A: '  https://x.supabase.co \n' }, 'A'), 'https://x.supabase.co');
  assert.equal(envValue({ A: '"sb_secret_abc"' }, 'A'), 'sb_secret_abc');
  assert.equal(envValue({ A: '`https://x.supabase.co`' }, 'A'), 'https://x.supabase.co');
  assert.equal(envValue({ A: "'a'b'" }, 'A'), "a'b");
  assert.equal(envValue({}, 'A'), '');
  const { storeKind } = await import('../lib/store/index.mjs');
  assert.equal(storeKind({ EMPATHERAPY_STORE: ' supabase ', SUPABASE_URL: ' https://x.supabase.co\n', SUPABASE_SERVICE_ROLE_KEY: `"${KEY}"` }), 'supabase');
  const { createFirstOwner } = await import('../lib/first-owner.mjs');
  const store = createMemoryDriver();
  const r = await createFirstOwner(store, { key: KEY, name: 'Cassidy', email: 'o@example.test', password: 'a long password here', confirm: 'a long password here' }, { ...env, SUPABASE_SERVICE_ROLE_KEY: ` ${KEY}\n` });
  assert.equal(r.ok, true, 'a key saved with a stray space still matches');
});

test('the key check describes a key without revealing it', async () => {
  const { keyShape } = await import('../lib/key-shape.mjs');
  const s = keyShape('sb_secret_abc\u2022\u2022\u2022');
  assert.equal(s.format, 'new secret key (sb_secret_)');
  assert.deepEqual(s.stray, { position: 14, character: 'U+2022 (bullet dot)' });
  assert.ok(!JSON.stringify(s).includes('abc'));
  assert.equal(keyShape('eyJhbGc.x.y').stray, null);
  assert.match(keyShape('sb_publishable_x').format, /wrong kind/);
});
