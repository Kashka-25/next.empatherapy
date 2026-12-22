/** Direct ways to reach a practitioner: email, and WhatsApp when they have given a number. */
export function whatsappLink(number) {
  const digits = String(number ?? '').replace(/[^0-9]/g, '');
  return digits.length >= 8 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
}
