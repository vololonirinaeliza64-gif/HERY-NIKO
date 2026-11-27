import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { buildWhatsAppUrl } from '../utils/format';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  cartCount: number;
  onOpenCart: () => void;
}

export function FloatingWhatsApp({
  whatsappNumber,
  cartCount,
  onOpenCart,
}: FloatingWhatsAppProps) {
  const { t } = useTranslation();

  const directUrl = buildWhatsAppUrl(whatsappNumber, t('whatsapp.directGreeting'));

  if (cartCount > 0) {
    return (
      <button
        type="button"
        onClick={onOpenCart}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#256D43] text-white text-sm font-semibold shadow-lg hover:bg-[#1E5836] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8750]"
        aria-label={`${t('whatsapp.floatingFinalise')} (${cartCount})`}
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">{t('whatsapp.floatingFinalise')}</span>
        <span className="tabular-nums font-bold">({cartCount})</span>
      </button>
    );
  }

  return (
    <a
      href={directUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#256D43] text-white text-sm font-semibold shadow-lg hover:bg-[#1E5836] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8750]"
      aria-label={t('whatsapp.floatingAria')}
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">{t('whatsapp.floatingDirect')}</span>
    </a>
  );
}
