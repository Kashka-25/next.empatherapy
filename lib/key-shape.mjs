/**
 * Describes a secret's shape without revealing it: which kind of key it looks like, how long it is, and the first
 * character that cannot be part of any key (by position and Unicode name only). Safe to show on a check page.
 */
export function keyShape(value) {
  const v = String(value ?? '');
  const format = v.startsWith('sb_secret_') ? 'new secret key (sb_secret_)'
    : v.startsWith('sb_publishable_') ? 'publishable key (wrong kind: use the secret key)'
    : v.startsWith('eyJ') ? 'legacy key (eyJ...)'
    : v ? 'not a Supabase key' : 'empty';
  let stray = null;
  for (let i = 0; i < v.length; i++) {
    const c = v.codePointAt(i);
    if (c < 0x21 || c > 0x7e) { stray = { position: i + 1, character: `U+${c.toString(16).toUpperCase().padStart(4, '0')}${NAMES[c] ? ` (${NAMES[c]})` : ''}` }; break; }
  }
  return { format, length: v.length, stray };
}
const NAMES = { 0x2022: 'bullet dot', 0x2026: 'three dots', 0x25cf: 'dot', 0xa0: 'non-breaking space', 0x200b: 'invisible space', 0xfeff: 'invisible mark', 0x201c: 'curly quote', 0x201d: 'curly quote', 0x2018: 'curly quote', 0x2019: 'curly quote', 0x20: 'space', 0x09: 'tab', 0x0a: 'line break', 0x0d: 'line break', 0x2013: 'dash', 0x2014: 'dash' };
