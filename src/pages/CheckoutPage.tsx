import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  Phone,
  ShoppingBag,
  Store,
  Truck
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { useAuth } from '@/context/AuthContext';
import { submitOrder } from '@/services/orderService';
import { formatDateTime, formatVND, isValidVietnamesePhone } from '@/lib/format';
import { isFirebaseConfigured } from '@/lib/firebase';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { DeliveryMethod, Order } from '@/types';

export const CheckoutPage: React.FC = () => {
  const { resolvedItems, subtotal, clearCart } = useCart();
  const { settings } = useStore();
  const { user } = useAuth();

  useDocumentMeta(`Đặt hàng | ${settings.fullName}`);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (!user) return;
    if (user.displayName && !customerName) setCustomerName(user.displayName);
    try {
      const raw = localStorage.getItem(`bepnha_user_prefs_v1_${user.uid}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { phone?: string; address?: string };
        if (parsed.phone && !phone) setPhone(parsed.phone);
        if (parsed.address && !address) setAddress(parsed.address);
      }
    } catch {
      // ignore
    }
  }, [user]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (resolvedItems.length === 0) {
      setError('Giỏ hàng của bạn đang trống.');
      return;
    }
    if (customerName.trim().length < 2) {
      setError('Vui lòng nhập họ tên đầy đủ.');
      return;
    }
    if (!isValidVietnamesePhone(phone)) {
      setError('Số điện thoại không hợp lệ (gồm 10–11 chữ số bắt đầu bằng 0).');
      return;
    }
    if (deliveryMethod === 'delivery' && address.trim().length < 5) {
      setError('Vui lòng nhập địa chỉ giao hàng cụ thể.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: deliveryMethod === 'delivery' ? address.trim() : 'Nhận trực tiếp tại BẾP NHÀ',
        deliveryMethod,
        note: note.trim(),
        items: resolvedItems.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity
        }))
      });
      setCreatedOrder(order);
      clearCart();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể gửi đơn hàng. Vui lòng thử lại.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#EAD8C0] bg-white p-7 shadow-sm sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold text-[#38251D]">
            Đặt món thành công
          </h1>
          <p className="mt-2 text-sm text-[#6E5549]">
            Đơn hàng của bạn đã được lưu vào hệ thống BẾP NHÀ với trạng thái <strong>Chờ xác nhận</strong>. Quán sẽ liên hệ xác nhận sớm nhất.
          </p>

          <div className="mt-6 rounded-2xl border border-[#F5DDAA] bg-[#FFF8EF] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-[#A96535] uppercase">
                Mã đơn hàng
              </span>
              <span className="font-mono text-lg font-bold text-[#38251D]">
                {createdOrder.orderCode}
              </span>
            </div>
            <div className="mt-3 space-y-1.5 border-t border-[#EAD8C0] pt-3 text-sm text-[#38251D]">
              <p><strong>Khách hàng:</strong> {createdOrder.customerName} — {createdOrder.phone}</p>
              <p>
                <strong>Hình thức:</strong>{' '}
                {createdOrder.deliveryMethod === 'pickup' ? 'Đến quán lấy' : 'Yêu cầu giao hàng'}
              </p>
              <p><strong>Địa chỉ:</strong> {createdOrder.address}</p>
              <p><strong>Thời gian:</strong> {formatDateTime(createdOrder.createdAt)}</p>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-[#EAD8C0] pt-4 text-sm">
            {createdOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span>
                  {item.productName}
                  {item.variantLabel ? ` (${item.variantLabel})` : ''} × {item.quantity}
                </span>
                <span className="font-semibold">{formatVND(item.lineTotal)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-[#EAD8C0] pt-3 text-base font-bold text-[#38251D]">
              <span>Tổng cộng</span>
              <span className="text-[#A96535]">{formatVND(createdOrder.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={`/order-tracking?code=${encodeURIComponent(createdOrder.orderCode)}`}
              className="inline-flex flex-1 items-center justify-center rounded-full bg-[#38251D] px-5 py-3 text-sm font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
            >
              Theo dõi đơn hàng
            </Link>
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-5 py-3 text-sm font-semibold text-[#38251D] hover:border-[#A96535]"
            >
              <Phone className="h-4 w-4 text-[#A96535]" />
              <span>Gọi {settings.phone}</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (resolvedItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F5DDAA]/50 text-[#A96535]">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-[#38251D]">
          Chưa có món nào trong giỏ hàng
        </h1>
        <p className="mt-2 text-sm text-[#6E5549]">
          Hãy chọn món từ thực đơn BẾP NHÀ trước khi tiến hành đặt hàng.
        </p>
        <Link
          to="/menu"
          className="mt-6 inline-flex rounded-full bg-[#38251D] px-6 py-3 text-sm font-semibold text-[#FFF8EF]"
        >
          Xem thực đơn
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-display text-3xl font-bold text-[#38251D] sm:text-4xl">
        Đặt hàng tại BẾP NHÀ
      </h1>
      <p className="mt-2 text-sm text-[#6E5549]">
        Điền thông tin nhận hàng bên dưới. Tổng tiền cuối cùng được hệ thống tính trực tiếp từ bảng giá hiện hành trên máy chủ.
      </p>

      {!isFirebaseConfigured && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">Chưa cấu hình kết nối Firebase (.env.local)</p>
            <p className="mt-1 text-xs leading-relaxed">
              Môi trường hiện tại chưa có khóa dự án Firebase nên chưa thể gửi đơn lên Cloud Functions. Bạn có thể cấu hình theo{' '}
              <code>FIREBASE_SETUP.md</code> hoặc gọi trực tiếp{' '}
              <a href={`tel:${settings.phone}`} className="font-bold underline">
                {settings.phone}
              </a>
              .
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Order Form */}
        <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-[#EAD8C0] bg-white p-6 sm:p-8 lg:col-span-7">
          {error && (
            <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="block text-xs font-semibold text-[#38251D]">
                Họ và tên <span className="text-rose-600">*</span>
              </label>
              <input
                id="customerName"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-[#38251D]">
                Số điện thoại <span className="text-rose-600">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xxxxxxxx"
                className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
              />
            </div>
          </div>

          {/* Delivery Method */}
          <div>
            <span className="block text-xs font-semibold text-[#38251D]">
              Hình thức nhận hàng <span className="text-rose-600">*</span>
            </span>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeliveryMethod('pickup')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  deliveryMethod === 'pickup'
                    ? 'border-[#38251D] bg-[#FFF8EF] ring-1 ring-[#38251D]'
                    : 'border-[#EAD8C0] bg-white hover:border-[#A96535]'
                }`}
              >
                <Store className="mt-0.5 h-5 w-5 shrink-0 text-[#A96535]" />
                <div>
                  <span className="block text-sm font-semibold text-[#38251D]">Đến quán lấy</span>
                  <span className="mt-0.5 block text-xs text-[#6E5549]">
                    Nhận trực tiếp tại {settings.address}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('delivery')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  deliveryMethod === 'delivery'
                    ? 'border-[#38251D] bg-[#FFF8EF] ring-1 ring-[#38251D]'
                    : 'border-[#EAD8C0] bg-white hover:border-[#A96535]'
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#A96535]" />
                <div>
                  <span className="block text-sm font-semibold text-[#38251D]">Yêu cầu giao hàng</span>
                  <span className="mt-0.5 block text-xs text-[#6E5549]">
                    {settings.deliverySettings || 'Quán sẽ xác nhận khả năng giao & thông tin cụ thể qua điện thoại.'}
                  </span>
                </div>
              </button>
            </div>
          </div>

          {deliveryMethod === 'delivery' && (
            <div>
              <label htmlFor="address" className="block text-xs font-semibold text-[#38251D]">
                Địa chỉ nhận hàng <span className="text-rose-600">*</span>
              </label>
              <input
                id="address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Thôn / xóm, xã, điểm mốc gần nhất..."
                className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="note" className="block text-xs font-semibold text-[#38251D]">
              Ghi chú cho bếp (không bắt buộc)
            </label>
            <textarea
              id="note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: ít cay, chiên giòn thêm, gọi trước khi giao..."
              className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#38251D] px-6 py-3.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] disabled:opacity-60"
          >
            {submitting ? 'Đang gửi đơn hàng...' : `Xác nhận đặt món (${formatVND(subtotal)})`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#EAD8C0] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#38251D]">Tóm tắt đơn hàng</h2>

            <ul className="mt-4 divide-y divide-[#EAD8C0]">
              {resolvedItems.map((item) => (
                <li
                  key={`${item.productId}_${item.variantId ?? 'base'}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#38251D]">{item.product.name}</p>
                    <p className="text-xs text-[#6E5549]">
                      {item.variant ? `${item.variant.label} • ` : ''}
                      {formatVND(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-[#38251D]">{formatVND(item.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-[#EAD8C0] pt-4">
              <div className="flex items-center justify-between text-sm text-[#6E5549]">
                <span>Tạm tính</span>
                <span>{formatVND(subtotal)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-base font-bold text-[#38251D]">
                <span>Tổng tiền hàng</span>
                <span className="font-display text-xl text-[#A96535]">{formatVND(subtotal)}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#6E5549]">
                Chưa bao gồm phí vận chuyển (nếu có). Đối với yêu cầu giao hàng, BẾP NHÀ sẽ trao đổi rõ khi gọi xác nhận.
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-[#FFF8EF] p-4 text-xs text-[#6E5549]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A96535]" />
                <span>{settings.address}</span>
              </p>
              <p className="mt-2 flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#A96535]" />
                <a href={`tel:${settings.phone}`} className="font-semibold text-[#38251D]">
                  Hotline: {settings.phone}
                </a>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
