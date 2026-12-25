import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatVND } from '@/lib/format';

export const CartDrawer: React.FC = () => {
  const { isOpen, closeCart, resolvedItems, subtotal, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-[#38251D]/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-[#FFF8EF] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Giỏ hàng BẾP NHÀ"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EAD8C0] px-5 py-4 pt-safe">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#A96535]" />
                <h2 className="font-display text-xl font-semibold text-[#38251D]">Giỏ hàng của bạn</h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAD8C0] bg-white text-[#38251D] transition hover:bg-[#F5DDAA]/40"
                aria-label="Đóng giỏ hàng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {resolvedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F5DDAA]/45 text-[#A96535]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#38251D]">
                    Giỏ hàng đang trống
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-[#6E5549]">
                    Khám phá thực đơn bánh nóng, đồ nướng và các loại quẩy giòn tại BẾP NHÀ nhé.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      navigate('/menu');
                    }}
                    className="mt-6 rounded-full bg-[#38251D] px-6 py-2.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#4D3429]"
                  >
                    Xem thực đơn
                  </button>
                </div>
              ) : (
                <ul className="space-y-3.5">
                  <AnimatePresence initial={false}>
                    {resolvedItems.map((item) => {
                      const key = `${item.productId}__${item.variantId ?? 'base'}`;
                      return (
                        <motion.li
                          key={key}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 24 }}
                          className="flex gap-3.5 rounded-2xl border border-[#EAD8C0] bg-white p-3"
                        >
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="h-20 w-20 shrink-0 rounded-xl object-cover bg-[#FFF8EF]"
                          />
                          <div className="flex flex-1 flex-col justify-between min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="truncate font-sans text-sm font-semibold text-[#38251D]">
                                  {item.product.name}
                                </h3>
                                {item.variant && (
                                  <p className="text-xs text-[#A96535]">{item.variant.label}</p>
                                )}
                                <p className="mt-0.5 text-xs text-[#6E5549]">
                                  {formatVND(item.unitPrice)} / phần
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.productId, item.variantId)}
                                className="rounded-lg p-1 text-[#6E5549] transition hover:bg-rose-50 hover:text-rose-700"
                                aria-label={`Xóa ${item.product.name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <div className="inline-flex items-center rounded-full border border-[#EAD8C0] bg-[#FFF8EF]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.productId, item.variantId, item.quantity - 1)
                                  }
                                  className="flex h-7 w-7 items-center justify-center text-[#38251D] hover:text-[#A96535]"
                                  aria-label="Giảm số lượng"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-7 text-center text-xs font-semibold text-[#38251D]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.productId, item.variantId, item.quantity + 1)
                                  }
                                  className="flex h-7 w-7 items-center justify-center text-[#38251D] hover:text-[#A96535]"
                                  aria-label="Tăng số lượng"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <span className="text-sm font-bold text-[#38251D]">
                                {formatVND(item.lineTotal)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer Summary */}
            {resolvedItems.length > 0 && (
              <div className="border-t border-[#EAD8C0] bg-white px-5 py-4 pb-safe">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6E5549]">Tạm tính</span>
                  <motion.span
                    key={subtotal}
                    initial={{ scale: 0.92, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="font-display text-xl font-bold text-[#38251D]"
                  >
                    {formatVND(subtotal)}
                  </motion.span>
                </div>
                <p className="mt-1 text-xs text-[#6E5549]">
                  Giá bán được xác thực trực tiếp từ hệ thống BẾP NHÀ khi đặt đơn.
                </p>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#38251D] px-5 py-3.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#4D3429] active:scale-[0.99]"
                >
                  <span>Tiến hành đặt món</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
