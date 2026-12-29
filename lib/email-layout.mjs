/**
 * One email, written once as a list of blocks, rendered two ways: a plain-text version and a branded HTML version
 * (parchment, honey buttons, Empatherapy's serif wordmark). Every bit of text is escaped, so a Seeker's words can never
 * become markup. Inline styles only, because email apps ignore style sheets.
 *
 *   { p: 'text' }                          a paragraph
 *   { quote: 'text' }                      their words, set apart
 *   { buttons: [{ label, href, text }] }   buttons in HTML; in plain text each is "text: href" on its own line
 *   { link: { before, label, href } }      a sentence that ends in a link
 *   { sign: ['Warmly,', 'Empatherapy'] }   the sign-off
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nl2br = (s) => esc(s).replace(/\r?\n/g, '<br>');
const safeHref = (h) => (/^https?:\/\//.test(String(h)) ? esc(h) : '#');

const C = { parchment: '#FBF7EE', surface: '#FFFDF7', honey: '#D9A441', ink: '#38352F', muted: '#6B6355', border: '#E7DCC4', botanical: '#44583F', linen: '#F5EEDC' };
const FONT = "font-family:Georgia,'Times New Roman',serif;";

export function renderText(blocks) {
  return blocks.map((b) => {
    if (b.p !== undefined) return b.p;
    if (b.quote !== undefined) return `"${b.quote}"`;
    if (b.buttons) return b.buttons.map((x) => `${x.text ?? x.label}: ${x.href}`).join('\n');
    if (b.link) return `${b.link.before} ${b.link.href}`;
    if (b.sign) return b.sign.join('\n');
    return '';
  }).filter(Boolean).join('\n\n');
}

export function renderHtml(blocks, { preheader = '' } = {}) {
  const body = blocks.map((b) => {
    if (b.p !== undefined) return `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${C.ink};">${nl2br(b.p)}</p>`;
    if (b.quote !== undefined) return `<div style="margin:0 0 20px;padding:14px 18px;background:${C.linen};border-left:3px solid ${C.honey};border-radius:6px;font-size:16px;line-height:1.6;color:${C.ink};font-style:italic;">${nl2br(b.quote)}</div>`;
    if (b.buttons) return `<p style="margin:4px 0 22px;">${b.buttons.map((x, i) => `<a href="${safeHref(x.href)}" style="display:inline-block;margin:0 10px 10px 0;padding:12px 22px;border-radius:999px;font-size:15px;font-weight:bold;text-decoration:none;${i === 0 ? `background:${C.honey};color:${C.ink};` : `background:${C.surface};color:${C.botanical};border:1px solid ${C.border};`}">${esc(x.label)}</a>`).join('')}</p>`;
    if (b.link) return `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${C.ink};">${esc(b.link.before)} <a href="${safeHref(b.link.href)}" style="color:${C.botanical};">${esc(b.link.label)}</a></p>`;
    if (b.sign) return `<p style="margin:24px 0 0;font-size:16px;line-height:1.6;color:${C.ink};">${b.sign.map(esc).join('<br>')}</p>`;
    return '';
  }).join('\n');
  return `<!doctype html><html><body style="margin:0;padding:0;background:${C.parchment};">
<span style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.parchment};"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.surface};border:1px solid ${C.border};border-radius:16px;">
<tr><td style="padding:26px 28px 8px;${FONT}font-size:22px;color:${C.botanical};">Empatherapy</td></tr>
<tr><td style="padding:12px 28px 28px;font-family:Helvetica,Arial,sans-serif;">
${body}
</td></tr></table>
<p style="margin:16px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:${C.muted};">Empatherapy. Discover new pathways to yourself.</p>
</td></tr></table></body></html>`;
}
