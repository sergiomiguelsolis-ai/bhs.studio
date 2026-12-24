import { contact, whatsappMessages } from '@/data/studio';

const digits = (s: string) => s.replace(/\D/g, '');

/** Devuelve el enlace de WhatsApp con mensaje prellenado. */
export function whatsappLink(message: string = whatsappMessages.general) {
  const phone = digits(contact.whatsapp);
  const text = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function mailLink() {
  const email = contact.email.replace(/[\[\]]/g, '').toLowerCase();
  return `mailto:${email}`;
}

/** true si el valor sigue siendo un placeholder [ENTRE CORCHETES] */
export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
