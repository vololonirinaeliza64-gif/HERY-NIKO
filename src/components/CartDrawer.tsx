import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CartItem, CustomerOrderForm, Order } from '../types';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatAriary,
  type WhatsAppOrderLabels,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  whatsappNumber,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState<CustomerOrderForm>({
    customerName: '',
    customerPhone: '',
    deliveryAddress: '',
    notes: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: Order;
    whatsappUrl: string;
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalAr = items.reduce((sum, item) => sum + item.product.priceAr * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const isFormValid =
    form.customerName.trim().length >= 2 && form.customerPhone.trim().length >= 6;

  const whatsappLabels: WhatsAppOrderLabels = {
    greeting: t('whatsapp.orderGreeting'),
    unitPrice: t('whatsapp.unitPrice'),
    subtotal: t('whatsapp.subtotal'),
    total: t('whatsapp.total'),
    customer: t('whatsapp.customer'),
    phone: t('whatsapp.phone'),
    address: t('whatsapp.address'),
    notes: t('whatsapp.notes'),
  };

  const previewMessage = buildWhatsAppOrderMessage(
    items,
    form,
    totalAr,
    undefined,
    whatsappLabels
  );
  const previewWhatsAppUrl = buildWhatsAppUrl(whatsappNumber, previewMessage);

  const persistOrder = async (keepalive = false) => {
    setFormError(null);
    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive,
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          customerPhone: form.customerPhone.trim(),
          deliveryAddress: form.deliveryAddress.trim(),
          notes: form.notes.trim(),
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t('cart.errorGeneric'));
      }
      const order: Order = data.order;
      const finalLabels: WhatsAppOrderLabels = {
        ...whatsappLabels,
        greeting: t('whatsapp.orderGreetingWithId', { orderId: order.id }),
      };
      const finalMessage = buildWhatsAppOrderMessage(
        items,
        form,
        order.totalAr,
        order.id,
        finalLabels
      );
      const finalUrl = buildWhatsAppUrl(whatsappNumber, finalMessage);
      setConfirmedOrder({
        order,
        whatsappUrl: finalUrl,
        message: finalMessage,
      });
      onClearCart();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t('cart.errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleInvalidSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.customerName.trim().length < 2) {
      setFormError(t('cart.errorName'));
      return;
    }
    if (form.customerPhone.trim().length < 6) {
      setFormError(t('cart.errorPhone'));
      return;
    }
    void persistOrder(false);
  };

  const handleCopyMessage = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted
    }
  };

  const handleStartNewOrder = () => {
    setConfirmedOrder(null);
    setForm({ customerName: '', customerPhone: '', deliveryAddress: '', notes: '' });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#432719]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t('cart.title')}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative w-full max-w-lg bg-[#FFF8ED] h-full flex flex-col border-l border-[#EADBC8] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#EADBC8] bg-white flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#432719]">
              {confirmedOrder ? t('cart.confirmedTitle') : t('cart.title')}
            </h2>
            {!confirmedOrder && (
              <p className="text-xs text-[#6E4F3D] mt-0.5 tabular-nums">
                {t('cart.itemsCount', { count: totalCount })}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg border border-[#EADBC8] inline-flex items-center justify-center text-[#432719] hover:bg-[#F7EDE0] transition-colors cursor-pointer"
            aria-label={t('cart.closeAria')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-white border border-[#EADBC8] space-y-3">
                <p className="text-xs font-semibold text-[#BD8750]">
                  {t('cart.reference')} · {confirmedOrder.order.id}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#432719]">
                  {t('cart.thankYou', { name: confirmedOrder.order.customerName })}
                </h3>
                <p className="text-sm text-[#6E4F3D] leading-relaxed">
                  {t('cart.confirmedNotice')}
                </p>

                <div className="pt-3 border-t border-[#F7EDE0] space-y-2 text-sm">
                  {confirmedOrder.order.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.productName}`}
                      className="flex items-center justify-between gap-3 text-[#432719]"
                    >
                      <span>
                        {item.quantity} × {item.productName}{' '}
                        <span className="text-xs text-[#6E4F3D] tabular-nums">
                          ({formatAriary(item.unitPriceAr)})
                        </span>
                      </span>
                      <span className="tabular-nums font-medium">
                        {formatAriary(item.lineTotalAr)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#EADBC8] flex items-center justify-between font-semibold text-base text-[#432719]">
                    <span>{t('cart.totalAmount')}</span>
                    <span className="tabular-nums">{formatAriary(confirmedOrder.order.totalAr)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#256D43] text-white text-sm font-semibold hover:bg-[#1E5836] transition-colors"
                >
                  <span>{t('cart.openWhatsapp')}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#EADBC8] text-sm font-medium text-[#432719] hover:bg-[#F7EDE0] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#256D43]" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? t('cart.copied') : t('cart.copyMessage')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleStartNewOrder}
                  className="w-full py-2.5 text-sm font-medium text-[#6E4F3D] hover:text-[#432719] transition-colors cursor-pointer"
                >
                  {t('cart.continueShopping')}
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F7EDE0] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#BD8750]" strokeWidth={1.5} />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#432719]">
                {t('cart.emptyTitle')}
              </h3>
              <p className="mt-2 text-sm text-[#6E4F3D] max-w-xs">{t('cart.emptyText')}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-medium hover:bg-[#2D190F] transition-colors cursor-pointer"
              >
                {t('cart.discoverProducts')}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Itemized List */}
              <ul className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="bg-white border border-[#EADBC8] rounded-xl p-3.5 flex items-center gap-3.5"
                  >
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F7EDE0] shrink-0">
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        fallbackLabel={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-display text-base font-semibold text-[#432719] truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs text-[#6E4F3D] tabular-nums">
                        {formatAriary(product.priceAr)} {t('cart.perUnit')}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#EADBC8] rounded-lg bg-[#FFF8ED]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#432719] hover:bg-[#F7EDE0] rounded-l-lg cursor-pointer"
                            aria-label={t('catalog.decreaseQty', { name: product.name })}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#432719] hover:bg-[#F7EDE0] rounded-r-lg cursor-pointer"
                            aria-label={t('catalog.increaseQty', { name: product.name })}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#432719] tabular-nums">
                          {formatAriary(product.priceAr * quantity)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      className="p-2 text-[#6E4F3D] hover:text-[#991B1B] transition-colors cursor-pointer"
                      aria-label={t('cart.removeAria', { name: product.name })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Customer Details Form */}
              <form id="checkout-form" onSubmit={handleInvalidSubmit} className="space-y-4">
                <div className="pt-3 border-t border-[#EADBC8]">
                  <h3 className="font-display text-lg font-semibold text-[#432719] mb-3">
                    {t('cart.customerSection')}
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="customer-name"
                        className="block text-xs font-medium text-[#432719] mb-1"
                      >
                        {t('cart.nameLabel')}
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        required
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        placeholder={t('cart.namePlaceholder')}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#EADBC8] text-sm text-[#432719] placeholder:text-[#6E4F3D]/60 focus:outline-none focus:border-[#BD8750]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-phone"
                        className="block text-xs font-medium text-[#432719] mb-1"
                      >
                        {t('cart.phoneLabel')}
                      </label>
                      <input
                        id="customer-phone"
                        type="tel"
                        required
                        value={form.customerPhone}
                        onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                        placeholder={t('cart.phonePlaceholder')}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#EADBC8] text-sm text-[#432719] placeholder:text-[#6E4F3D]/60 focus:outline-none focus:border-[#BD8750]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="delivery-address"
                        className="block text-xs font-medium text-[#432719] mb-1"
                      >
                        {t('cart.addressLabel')}
                      </label>
                      <input
                        id="delivery-address"
                        type="text"
                        value={form.deliveryAddress}
                        onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                        placeholder={t('cart.addressPlaceholder')}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#EADBC8] text-sm text-[#432719] placeholder:text-[#6E4F3D]/60 focus:outline-none focus:border-[#BD8750]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="order-notes"
                        className="block text-xs font-medium text-[#432719] mb-1"
                      >
                        {t('cart.notesLabel')}
                      </label>
                      <textarea
                        id="order-notes"
                        rows={2}
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder={t('cart.notesPlaceholder')}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#EADBC8] text-sm text-[#432719] placeholder:text-[#6E4F3D]/60 focus:outline-none focus:border-[#BD8750] resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Detailed Order Recap Box */}
                <div className="p-4 rounded-xl bg-white border border-[#EADBC8] space-y-2 text-xs">
                  <p className="font-semibold text-[#432719]">{t('cart.recapTitle')}</p>
                  {items.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center justify-between gap-2 text-[#6E4F3D]"
                    >
                      <span className="truncate">
                        {item.quantity} × {item.product.name} ({formatAriary(item.product.priceAr)})
                      </span>
                      <span className="tabular-nums font-medium text-[#432719] shrink-0">
                        {formatAriary(item.product.priceAr * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#991B1B] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                    {formError}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {!confirmedOrder && items.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#EADBC8] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#6E4F3D]">{t('cart.totalAmount')}</span>
              <span className="font-display text-2xl font-semibold text-[#432719] tabular-nums">
                {formatAriary(totalAr)}
              </span>
            </div>

            {isFormValid && !submitting ? (
              <a
                href={previewWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void persistOrder(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#256D43] text-white text-sm font-semibold hover:bg-[#1E5836] transition-colors"
              >
                <span>{t('cart.confirmOrder')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-semibold hover:bg-[#2D190F] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span>{submitting ? t('cart.saving') : t('cart.confirmOrder')}</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
