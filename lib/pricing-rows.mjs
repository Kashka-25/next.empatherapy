/**
 * Sessions and travel as rows (Cassidy, 22 Dec 2026: profiles "easily editable for the alchemist"). The rows are a
 * friendlier face on the same text the server already checks ("Title | duration | price | description" and
 * "Place | from | to | note"), so nothing about saving, review or checking changes.
 */
export const PRICE_KINDS = { fixed: 'A price', sliding: 'Sliding scale', donation: 'By donation' };
export const DEFAULT_SLIDING_NOTE = 'Pay what fits your means: money should never stand between someone and care.';

const noPipe = (s) => String(s ?? '').replace(/\|/g, '/').replace(/[\r\n]+/g, ' ').trim();

export function priceKind(price) {
  const p = String(price ?? '').trim();
  if (/^by donation$/i.test(p)) return { kind: 'donation', amount: '' };
  if (/^sliding scale$/i.test(p)) return { kind: 'sliding', amount: '' };
  const m = /^\$?\s*(\d{1,5})(?:\.\d+)?$/.exec(p);
  return { kind: 'fixed', amount: m ? m[1] : p.replace(/^\$/, '') };
}

export function priceText({ kind, amount }) {
  if (kind === 'donation') return 'By donation';
  if (kind === 'sliding') return 'Sliding scale';
  const a = String(amount ?? '').trim();
  return a ? `$${a.replace(/^\$/, '')}` : '';
}

export function sessionsFromText(text) {
  return String(text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /\s*\(confirm\)\s*$/i.exec(l);
    const line = m ? l.slice(0, m.index) : l;
    const [title = '', duration = '', price = '', ...desc] = line.split('|').map((x) => x.trim());
    return { title, duration, ...priceKind(price), description: desc.join(' / '), confirm: Boolean(m) };
  });
}

export function sessionsToText(rows) {
  return rows.filter((r) => noPipe(r.title) || noPipe(r.description))
    .map((r) => `${noPipe(r.title)} | ${noPipe(r.duration)} | ${priceText(r)} | ${noPipe(r.description)}${r.confirm ? ' (confirm)' : ''}`).join('\n');
}

export function travelFromText(text) {
  return String(text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /\s*\(confirm\)\s*$/i.exec(l);
    const line = m ? l.slice(0, m.index) : l;
    const [place = '', from = '', to = '', ...note] = line.split('|').map((x) => x.trim());
    return { place, from, to, note: note.join(' / '), confirm: Boolean(m) };
  });
}

export function travelToText(rows) {
  return rows.filter((r) => noPipe(r.place))
    .map((r) => [noPipe(r.place), noPipe(r.from), noPipe(r.to), noPipe(r.note)].join(' | ').replace(/( \| )+$/, '') + (r.confirm ? ' (confirm)' : '')).join('\n');
}

/** "Sessions from": what the sessions say, when it is left empty. A donation session means from a donation. */
export function fromOfSessions(sessions) {
  if (sessions.some((s) => /^by donation$/i.test(s.price))) return 0;
  const nums = sessions.map((s) => priceKind(s.price)).filter((p) => p.kind === 'fixed' && /^\d+$/.test(p.amount)).map((p) => Number(p.amount));
  return nums.length ? Math.min(...nums) : 0;
}
