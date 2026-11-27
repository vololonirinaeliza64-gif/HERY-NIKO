import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import type { Product } from '../types';
import { formatAriary } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAdd: (product: Product) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export function ProductCard({
  product,
  quantityInCart,
  onAdd,
  onUpdateQuantity,
}: ProductCardProps) {
  const { t } = useTranslation();

  const translatedCategory = t(`categories.${product.category}`, {
    defaultValue: product.category,
  });
  const translatedDescription = t(`productDescriptions.${product.id}`, {
    defaultValue: product.description,
  });

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group bg-white border border-[#EADBC8] rounded-2xl overflow-hidden flex flex-col shadow-[0_8px_24px_-12px_rgba(67,39,25,0.12)] hover:shadow-[0_16px_36px_-12px_rgba(67,39,25,0.2)] transition-shadow duration-200"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7EDE0]">
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs text-[#6E4F3D] mb-1.5">
            <span>{translatedCategory}</span>
            {product.isSpecialty && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="text-[#BD8750] font-semibold">{t('catalog.popularTag')}</span>
              </>
            )}
          </p>
          <h3 className="font-display text-xl font-semibold text-[#432719] leading-snug">
            {product.name}
          </h3>
          {translatedDescription && (
            <p className="mt-1.5 text-sm text-[#6E4F3D] leading-relaxed line-clamp-2">
              {translatedDescription}
            </p>
          )}
        </div>

        <div className="pt-3.5 border-t border-[#EADBC8]/70 flex items-center justify-between gap-3">
          <span className="text-base font-semibold text-[#432719] tabular-nums whitespace-nowrap">
            {formatAriary(product.priceAr)}
          </span>

          {quantityInCart === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(product)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-medium hover:bg-[#2D190F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8750]"
            >
              <ShoppingBag className="w-4 h-4 text-[#BD8750]" strokeWidth={1.75} />
              <span>{t('catalog.addToCart')}</span>
            </button>
          ) : (
            <div className="inline-flex items-center border border-[#EADBC8] rounded-lg bg-[#FFF8ED]">
              <button
                type="button"
                onClick={() => onUpdateQuantity(product.id, quantityInCart - 1)}
                className="w-10 h-10 inline-flex items-center justify-center text-[#432719] hover:bg-[#F7EDE0] rounded-l-lg transition-colors cursor-pointer"
                aria-label={t('catalog.decreaseQty', { name: product.name })}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                className="w-8 text-center text-sm font-semibold text-[#432719] tabular-nums"
                aria-live="polite"
              >
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(product.id, quantityInCart + 1)}
                className="w-10 h-10 inline-flex items-center justify-center text-[#432719] hover:bg-[#F7EDE0] rounded-r-lg transition-colors cursor-pointer"
                aria-label={t('catalog.increaseQty', { name: product.name })}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
