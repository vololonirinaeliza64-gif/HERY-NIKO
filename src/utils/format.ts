import type { CartItem, CustomerOrderForm } from '../types';

export interface WhatsAppOrderLabels {
  greeting: string;
  unitPrice: string;
  subtotal: string;
  total: string;
  customer: string;
  phone: string;
  address: string;
  notes: string;
}

const DEFAULT_FR_LABELS: WhatsAppOrderLabels = {
  greeting: 'Bonjour, je souhaite passer une commande à BOULANGERIE LUCIANO :',
  unitPrice: 'Prix unitaire',
  subtotal: 'Sous-total',
  total: 'Montant total',
  customer: 'Client',
  phone: 'Téléphone',
  address: 'Adresse de livraison',
  notes: 'Instructions',
};

export function formatAriary(amount: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  return `${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Ar`;
}

export function normalizeWhatsAppDigits(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    return `261${digits.slice(1)}`;
  }
  if (digits.startsWith('261')) {
    return digits;
  }
  return '261378793621';
}

export function buildWhatsAppOrderMessage(
  items: CartItem[],
  form: CustomerOrderForm,
  totalAr: number,
  _orderId?: string,
  labels: WhatsAppOrderLabels = DEFAULT_FR_LABELS
): string {
  const lines: string[] = [
    labels.greeting,
    '',
    ...items.map(
      (item) =>
        `• ${item.quantity} x ${item.product.name} — ${labels.unitPrice} : ${formatAriary(
          item.product.priceAr
        )} | ${labels.subtotal} : ${formatAriary(item.product.priceAr * item.quantity)}`
    ),
    '',
    `${labels.total} : ${formatAriary(totalAr)}`,
    '',
    `${labels.customer} : ${form.customerName.trim()}`,
    `${labels.phone} : ${form.customerPhone.trim()}`,
  ];

  if (form.deliveryAddress.trim()) {
    lines.push(`${labels.address} : ${form.deliveryAddress.trim()}`);
  }

  if (form.notes.trim()) {
    lines.push(`${labels.notes} : ${form.notes.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = normalizeWhatsAppDigits(whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
