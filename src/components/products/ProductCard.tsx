import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Phone, Plus, Zap } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { formatProductPrice, formatVND } from '@/lib/format';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addItem } = useCart();
  const { settings } = useStore();
  const navigate = useNavigate();
  const hasVariants = product.variants && product.variants.length > 0;
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    hasVariants ? product.variants[0].id : undefined
  );
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant = hasVariants
    ? product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0]
    : undefined;

  const displayPrice = product.isContactForPrice
    ? 'Liên hệ giá'
    : selectedVariant
      ? formatVND(selectedVariant.price)
      : formatProductPrice(product);

  const handleAdd = () => {
    if (!product.isAvailable || product.isContactForPrice) return;
    addItem(product.id, selectedVariant?.id, 1, true);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleOrderNow = () => {
    if (!product.isAvailable || product.isContactForPrice) return;
    addItem(product.id, selectedVariant?.id, 1, false);
    navigate('/checkout');
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAD8C0] bg-white shadow-[0_4px_20px_rgba(56,37,29,0.04)] transition-shadow hover:shadow-[0_14px_32px_rgba(56,37,29,0.09)]"
    >
      {/* Image */}
      <Link
        to={`/menu/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-[#FFF8EF]"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {!product.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#38251D]/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-[#FFF8EF] px-4 py-1.5 text-xs font-bold tracking-wider text-[#38251D] uppercase">
              Tạm hết hàng
            </span>
          </div>
        )}
        {product.isFeatured && product.isAvailable && (
          <span className="absolute top-3 left-3 rounded-full bg-[#38251D]/90 px-3 py-1 text-[11px] font-medium text-[#F5DDAA]">
            Được yêu thích
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/menu/${product.slug}`} className="transition-colors group-hover:text-[#A96535]">
            <h3 className="font-display text-base font-semibold leading-snug text-[#38251D] sm:text-lg">
              {product.name}
            </h3>
          </Link>
        </div>

        <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-[#6E5549] sm:mt-1.5 sm:block">
          {product.description}
        </p>

        {/* Variant selector for Quẩy (30.000đ / 50.000đ) */}
        {hasVariants && (
          <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Chọn mức giá cho ${product.name}`}>
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-[#38251D] text-[#FFF8EF]'
                      : 'border border-[#EAD8C0] bg-[#FFF8EF] text-[#38251D] hover:border-[#A96535]'
                  }`}
                >
                  {formatVND(variant.price)}
                </button>
              );
            })}
          </div>
        )}

        {/* Footer price & actions */}
        <div className="mt-auto space-y-2.5 pt-3 sm:pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="hidden text-[11px] text-[#6E5549] sm:inline">Giá bán</span>
            <span className="font-sans text-sm font-bold text-[#A96535] sm:text-base">{displayPrice}</span>
          </div>

          {product.isContactForPrice ? (
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#A96535] bg-[#FFF8EF] px-3 py-2 text-xs font-semibold text-[#A96535] transition hover:bg-[#A96535] hover:text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Liên hệ hỏi giá</span>
            </a>
          ) : (
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={handleAdd}
                className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-2 text-[11px] font-semibold transition active:scale-95 sm:px-3 sm:text-xs ${
                  !product.isAvailable
                    ? 'cursor-not-allowed border-[#EAD8C0] bg-[#EAD8C0]/40 text-[#6E5549]'
                    : justAdded
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-[#38251D] bg-[#FFF8EF] text-[#38251D] hover:bg-[#F5DDAA]/60'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Đã thêm</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span className="sm:hidden">Giỏ</span>
                    <span className="hidden sm:inline">Giỏ hàng</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={handleOrderNow}
                className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full px-1.5 py-2 text-[11px] font-semibold transition active:scale-95 sm:px-3 sm:text-xs ${
                  !product.isAvailable
                    ? 'cursor-not-allowed bg-[#EAD8C0]/60 text-[#6E5549]'
                    : 'bg-[#38251D] text-[#FFF8EF] hover:bg-[#A96535]'
                }`}
              >
                <Zap className="h-3.5 w-3.5 shrink-0 text-[#F5DDAA]" />
                <span>Đặt ngay</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};
