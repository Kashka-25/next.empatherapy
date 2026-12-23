import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryDriver } from '../lib/store/index.mjs';
import { loadContent, publicContent } from '../lib/content-store.mjs';
import { deleteAlchemist, FOUNDER_ID } from '../lib/delete-alchemist.mjs';

test('deleting a built-in fictional example hides it everywhere and keeps only a marker', async () => {
  const store = createMemoryDriver();
  const removedPhotos = [];
  const blobs = { remove: async (id) => removedPhotos.push(id) };
  const r = await deleteAlchemist(store, 'alch-mira', { blobs });
  assert.equal(r.ok, true);
  assert.equal(r.name, 'Mira Okafor');
  const { alchemists, edited } = await loadContent(store);
  assert.ok(!alchemists.some((a) => a.id === 'alch-mira'));
  assert.ok(!edited.alchemists.has('alch-mira'));
  assert.ok(alchemists.some((a) => a.id === FOUNDER_ID));
  const stored = await store.get('alchemists', 'alch-mira');
  assert.equal(stored.removed, true);
  const pub = await publicContent(store, { EMPATHERAPY_EXAMPLES: 'on' });
  assert.ok(!pub.alchemists.some((a) => a.id === 'alch-mira'));
  assert.equal((await deleteAlchemist(store, 'alch-mira')).ok, false, 'a second delete finds nothing');
});

test('deleting an added profile removes it, its writing and its login', async () => {
  const store = createMemoryDriver();
  await store.put('alchemists', { id: 'alch-new', name: 'New Person', slug: 'new-person', publication_status: 'draft', verification_status: 'pending' });
  await store.put('posts', { id: 'p1', profile_id: 'alch-new', title: 'Hello' });
  await store.put('posts', { id: 'p2', profile_id: FOUNDER_ID, title: 'Mine' });
  await store.put('admins', { id: 'login-1', role: 'alchemist', profile_id: 'alch-new', email: 'n@example.com' });
  await store.put('admins', { id: 'owner-1', role: 'owner', email: 'o@example.com' });
  const r = await deleteAlchemist(store, 'alch-new');
  assert.equal(r.ok, true);
  assert.equal(r.logins, 1);
  assert.equal(await store.get('alchemists', 'alch-new'), null);
  assert.deepEqual((await store.list('posts')).map((p) => p.id), ['p2']);
  assert.deepEqual((await store.list('admins')).map((a) => a.id), ['owner-1']);
});

test('the founder profile cannot be deleted', async () => {
  const store = createMemoryDriver();
  const r = await deleteAlchemist(store, FOUNDER_ID);
  assert.equal(r.ok, false);
  assert.ok((await loadContent(store)).alchemists.some((a) => a.id === FOUNDER_ID));
});
