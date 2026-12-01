// Checks that the database and the photo bucket really work with the settings in this terminal. Run:  npm run check:connection
//
// It reads the same settings the site uses (EMPATHERAPY_STORE, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY), writes one tiny test
// record and one tiny test image, reads them back, and deletes both. It never prints a secret, only whether each step worked.
// Set the settings in your own terminal for this one session; do not put them in a file in the repository.
import { getStore, storeKind } from '../lib/store/index.mjs';
import { getBlobStore, newImageId } from '../lib/images/blobs.mjs';

const env = process.env;
let failed = false;
const say = (ok, msg) => { if (!ok) failed = true; console.log(`${ok ? 'OK  ' : 'FAIL'}  ${msg}`); };
const step = async (label, fn) => {
  try { await fn(); say(true, label); } catch (e) { failed = true; say(false, `${label}: ${String(e.message || e).replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+|sb_secret_\S+/g, '[hidden]').slice(0, 200)}`); }
};

console.log(`Store setting: ${env.EMPATHERAPY_STORE || '(not set)'}`);
if (env.EMPATHERAPY_STORE !== 'supabase') say(false, 'EMPATHERAPY_STORE is not "supabase", so this would only test local files.');
if (!env.SUPABASE_URL) say(false, 'SUPABASE_URL is not set.');
else if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(env.SUPABASE_URL)) {
  const ref = env.SUPABASE_URL.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i)?.[1];
  say(false, ref
    ? `SUPABASE_URL is the dashboard address from the browser. The Project URL is https://${ref}.supabase.co`
    : 'SUPABASE_URL does not look like https://your-project.supabase.co (no path, no spaces, no quote marks).');
}
if (!env.SUPABASE_SERVICE_ROLE_KEY) say(false, 'SUPABASE_SERVICE_ROLE_KEY is not set.');
else if (env.SUPABASE_SERVICE_ROLE_KEY.length < 40) say(false, `The secret key is only ${env.SUPABASE_SERVICE_ROLE_KEY.length} characters. A real one is much longer (a long string starting "eyJ", or one starting "sb_secret_"). Check you copied the key and not the database password.`);
if (failed || !storeKind(env)) { console.log('\nThese settings are not ready, so nothing was tested. Fix the lines marked FAIL above and run this again.'); process.exit(1); }

const store = getStore(env);
const blobs = getBlobStore(env);
const id = `check-${Date.now()}`;
await step('Database: write a test record', async () => { await store.put('connection_test', { id, hello: 'world' }); });
await step('Database: read it back', async () => { const r = await store.get('connection_test', id); if (r?.hello !== 'world') throw new Error('The record did not come back.'); });
await step('Database: delete it', async () => { await store.remove('connection_test', id); if (await store.get('connection_test', id)) throw new Error('The record is still there.'); });

const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
const imgId = newImageId('png');
await step('Photo bucket: write a test image', async () => { await blobs.put(imgId, png, 'image/png'); });
await step('Photo bucket: read it back', async () => { const r = await blobs.get(imgId); if (!r || r.bytes.length !== png.length) throw new Error('The image did not come back.'); });
// Deleting should make a photo disappear for good, so this step looks closely: it records what the delete request said,
// then checks for up to 20 seconds in case the storage service is slow to let go of a cached copy.
await step('Photo bucket: delete it', async () => {
  const removed = await blobs.remove(imgId);
  let seconds = 0;
  while (await blobs.get(imgId)) {
    if (seconds >= 20) throw new Error(`The image is still there after 20 seconds. The delete request reported: ${removed ? 'deleted' : 'nothing deleted'}.`);
    await new Promise((r) => setTimeout(r, 2000)); seconds += 2;
  }
  if (seconds) console.log(`      (the delete request reported: ${removed ? 'deleted' : 'nothing deleted'}; the image took about ${seconds} seconds to disappear)`);
});

console.log(failed ? '\nSomething did not work. Nothing was left behind except possibly a test record. Check the lines above.' : '\nAll good: the database and the photo bucket both work with these settings.');
process.exit(failed ? 1 : 0);
