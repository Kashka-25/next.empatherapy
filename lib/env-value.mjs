/**
 * A host setting as it was meant, not as it was pasted: spaces, line breaks and wrapping quotes or backticks
 * around the value are removed. Copying a key or address from a chat or a document often brings these along,
 * and a stray character in a key makes every database request fail.
 */
export function envValue(env, name) {
  let v = String(env?.[name] ?? '').trim();
  while (v.length >= 2 && /^["'`]/.test(v) && v[0] === v[v.length - 1]) v = v.slice(1, -1).trim();
  return v;
}
