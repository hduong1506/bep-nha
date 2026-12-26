import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Phone, Plus, ShoppingBag, Zap } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useCart } from '@/context/CartContext';
import { formatProductPrice, formatVND } from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, categories, settings } = useStore();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const product = products.find((p) => p.slug === slug || p.id === slug);
  const hasVariants = Boolean(product?.variants && product.variants.length > 0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    hasVariants ? product?.variants[0]?.id : undefined
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useDocumentMeta(
    product ? `${product.name} | ${settings.fullName}` : `Không tìm thấy món | ${settings.fullName}`,
    product?.description
  );

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#38251D]">Không tìm thấy sản phẩm</h1>
        <p className="mt-2 text-sm text-[#6E5549]">Món ăn này có thể đã được ẩn hoặc không còn trong thực đơn.</p>
        <Link
          to="/menu"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#38251D] px-6 py-3 text-sm font-semibold text-[#FFF8EF]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại thực đơn</span>
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.category);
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
    addItem(product.id, selectedVariant?.id, quantity, true);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleOrderNow = () => {
    if (!product.isAvailable || product.isContactForPrice) return;
    addItem(product.id, selectedVariant?.id, quantity, false);
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        to="/menu"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A96535] hover:text-[#38251D]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại thực đơn</span>
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-12 md:items-start">
        <div className="overflow-hidden rounded-3xl border border-[#EAD8C0] bg-white p-2.5 md:col-span-6">
          <div className="aspect-square overflow-hidden rounded-2xl bg-[#FFF8EF]">
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
          </div>
        </div>

        <div className="md:col-span-6">
          {category && (
            <span className="inline-block rounded-full bg-[#F5DDAA]/60 px-3 py-1 text-xs font-semibold text-[#38251D]">
              {category.name}
            </span>
          )}
          <h1 className="mt-3 font-display text-3xl font-bold text-[#38251D] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-4 font-sans text-2xl font-bold text-[#A96535]">{displayPrice}</p>

          <p className="mt-4 text-sm leading-relaxed text-[#6E5549]">{product.description}</p>

          {!product.isAvailable && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              Món này hiện tạm hết hàng. Vui lòng quay lại sau hoặc gọi {settings.phone} để hỏi mẻ tiếp theo.
            </div>
          )}

          {hasVariants && (
            <div className="mt-6">
              <span className="block text-xs font-semibold tracking-wider text-[#38251D] uppercase">
                Chọn mức giá
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                        active
                          ? 'border-[#38251D] bg-[#38251D] text-[#FFF8EF]'
                          : 'border-[#EAD8C0] bg-white text-[#38251D] hover:border-[#A96535]'
                      }`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.isContactForPrice ? (
            <div className="mt-8 space-y-3 rounded-2xl border border-[#EAD8C0] bg-white p-5">
              <p className="text-sm text-[#38251D]">
                <strong>Bánh sầu riêng</strong> được báo giá trực tiếp theo mẻ bánh. Nhấn nút bên dưới để gọi trực tiếp cho BẾP NHÀ:
              </p>
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#38251D] px-6 py-3.5 text-sm font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
              >
                <Phone className="h-4 w-4" />
                <span>Gọi hỏi giá: {settings.phone}</span>
              </a>
            </div>
          ) : (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-full border border-[#EAD8C0] bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center text-[#38251D] hover:text-[#A96535]"
                  aria-label="Giảm số lượng"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#38251D]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="flex h-9 w-9 items-center justify-center text-[#38251D] hover:text-[#A96535]"
                  aria-label="Tăng số lượng"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={handleAdd}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-5 py-3.5 text-sm font-semibold transition ${
                  !product.isAvailable
                    ? 'cursor-not-allowed border-[#EAD8C0] bg-[#EAD8C0]/50 text-[#6E5549]'
                    : added
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-[#38251D] bg-[#FFF8EF] text-[#38251D] hover:bg-[#F5DDAA]/60'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Đã thêm</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>Thêm vào giỏ</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={handleOrderNow}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition ${
                  !product.isAvailable
                    ? 'cursor-not-allowed bg-[#EAD8C0] text-[#6E5549]'
                    : 'bg-[#38251D] text-[#FFF8EF] hover:bg-[#A96535]'
                }`}
              >
                <Zap className="h-4 w-4 text-[#F5DDAA]" />
                <span>Đặt ngay</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
