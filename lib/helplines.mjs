/**
 * Crisis helplines by country, for the "If you need help right now" list (Cassidy, 22 Dec 2026). Kept short on
 * purpose: only lines we could check. Everywhere else, findahelpline.com.
 *
 * Checked 22 Dec 2026 against: Wikipedia's "List of suicide crisis lines"; the Portuguese government's guide
 * (gov.pt, SOS Voz Amiga); IIT Kanpur's Tele-MANAS page (India); Find A Helpline (Thailand 1323).
 * Before launch and every few months, someone should ring-check or re-read these. Never add a number from memory.
 */
export const CHECKED = '22 December 2026';
export const ELSEWHERE = { name: 'Find A Helpline', url: 'https://findahelpline.com' };

export const HELPLINES = [
  { country: 'Australia', emergency: '000', lines: [{ name: 'Lifeline', number: '13 11 14', hours: '24 hours' }] },
  { country: 'Austria', emergency: '112', lines: [{ name: 'Telefonseelsorge', number: '142', hours: '24 hours' }] },
  { country: 'Belgium', emergency: '112', lines: [{ name: 'Zelfmoordlijn (Dutch)', number: '1813', hours: '24 hours' }, { name: 'Centre de Prévention du Suicide (French)', number: '0800 32 123' }] },
  { country: 'Brazil', emergency: '192', lines: [{ name: 'CVV, Centro de Valorização da Vida', number: '188', hours: '24 hours' }] },
  { country: 'Canada', emergency: '911', lines: [{ name: '988 Suicide Crisis Helpline', number: '988', hours: '24 hours, call or text' }] },
  { country: 'Denmark', emergency: '112', lines: [{ name: 'Livslinien', number: '70 201 201' }] },
  { country: 'Finland', emergency: '112', lines: [{ name: 'MIELI crisis line', number: '09 2525 0111', hours: '24 hours' }] },
  { country: 'France', emergency: '112', lines: [{ name: 'Numéro national de prévention du suicide', number: '3114', hours: '24 hours' }] },
  { country: 'Germany', emergency: '112', lines: [{ name: 'Telefonseelsorge', number: '0800 111 0 111', hours: '24 hours' }, { name: 'Telefonseelsorge', number: '0800 111 0 222', hours: '24 hours' }] },
  { country: 'Greece', emergency: '112', lines: [{ name: 'Suicide help line', number: '1018' }] },
  { country: 'Hong Kong', emergency: '999', lines: [{ name: 'Samaritans Hong Kong', number: '2896 0000', hours: '24 hours' }] },
  { country: 'India', emergency: '112', lines: [{ name: 'Tele-MANAS', number: '14416', hours: '24 hours, free, about 20 languages' }, { name: 'Tele-MANAS', number: '1800 891 4416', hours: '24 hours, free' }] },
  { country: 'Ireland', emergency: '112 or 999', lines: [{ name: 'Samaritans', number: '116 123', hours: '24 hours, free' }] },
  { country: 'Israel', emergency: '101', lines: [{ name: 'ERAN', number: '1201', hours: '24 hours' }] },
  { country: 'Kenya', emergency: '999 or 112', lines: [{ name: 'Befrienders Kenya', number: '+254 722 178 177' }] },
  { country: 'Netherlands', emergency: '112', lines: [{ name: '113 Zelfmoordpreventie', number: '113', hours: '24 hours' }, { name: '113 Zelfmoordpreventie (free)', number: '0800 0113', hours: '24 hours' }] },
  { country: 'New Zealand', emergency: '111', lines: [{ name: 'Need to talk?', number: '1737', hours: 'Any time, call or text' }] },
  { country: 'Norway', emergency: '112 or 113', lines: [{ name: 'Mental Helse', number: '116 123', hours: '24 hours' }] },
  { country: 'Philippines', emergency: '911', lines: [{ name: 'National Center for Mental Health crisis hotline', number: '1553' }] },
  { country: 'Poland', emergency: '112', lines: [{ name: 'ITAKA crisis line', number: '800 70 2222', hours: '24 hours, free' }] },
  { country: 'Portugal', emergency: '112', lines: [{ name: 'SOS Voz Amiga', number: '213 544 545', hours: 'Daily, 3:30 pm to 12:30 am' }, { name: 'SOS Voz Amiga', number: '912 802 669', hours: 'Daily, 3:30 pm to 12:30 am' }] },
  { country: 'Singapore', emergency: '995', lines: [{ name: 'Samaritans of Singapore', number: '1767', hours: '24 hours' }] },
  { country: 'South Africa', emergency: '10111, or 112 from a mobile', lines: [{ name: 'SADAG Suicide Crisis Line', number: '0800 567 567' }] },
  { country: 'South Korea', emergency: '112 or 119', lines: [{ name: 'Suicide prevention line', number: '109' }] },
  { country: 'Spain', emergency: '112', lines: [{ name: 'Línea 024', number: '024', hours: '24 hours' }] },
  { country: 'Sweden', emergency: '112', lines: [{ name: 'Självmordslinjen', number: '90101', hours: '24 hours' }] },
  { country: 'Switzerland', emergency: '112', lines: [{ name: 'Die Dargebotene Hand / La Main Tendue', number: '143' }] },
  { country: 'Thailand', emergency: '1669', lines: [{ name: 'Department of Mental Health hotline', number: '1323', hours: '24 hours' }] },
  { country: 'United Kingdom', emergency: '999 or 112', lines: [{ name: 'Samaritans', number: '116 123', hours: '24 hours, free' }] },
  { country: 'United States', emergency: '911', lines: [{ name: '988 Suicide & Crisis Lifeline', number: '988', hours: '24 hours, call or text' }] },
];

/** A number as a phone link: digits only, keeping a leading +. */
export const telOf = (number) => `tel:${String(number).trim().startsWith('+') ? '+' : ''}${String(number).replace(/[^0-9]/g, '')}`;

/** Countries whose name starts with, or contains, what was typed. */
export function findCountries(query, list = HELPLINES) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return list;
  const starts = list.filter((h) => h.country.toLowerCase().startsWith(q));
  return [...starts, ...list.filter((h) => !starts.includes(h) && h.country.toLowerCase().includes(q))];
}
