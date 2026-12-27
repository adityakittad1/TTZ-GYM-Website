/**
 * buildWhatsAppUrl — Reusable WhatsApp deep-link builder.
 * @param {string} rawNumber - Digits or formatted phone (defaults to 919028468563)
 * @param {string} message - Pre-filled message text
 */
export function buildWhatsAppUrl(rawNumber = '919028468563', message = '') {
  const digits = String(rawNumber || '919028468563').replace(/\D/g, '') || '919028468563';
  const encoded = encodeURIComponent(message || '');
  return encoded ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/${digits}`;
}

