import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, MessageSquare, Phone, Search, Send, XCircle } from 'lucide-react';
import { lookupCustomerOrder, sendCustomerOrderMessage } from '@/services/orderService';
import { useStore } from '@/context/StoreContext';
import {
  formatDateTime,
  formatVND,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META
} from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { Order } from '@/types';

export const OrderTrackingPage: React.FC = () => {
  const { settings } = useStore();
  const [searchParams] = useSearchParams();
  const [orderCode, setOrderCode] = useState(searchParams.get('code') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [msgText, setMsgText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);

  useDocumentMeta(`Theo dõi đơn hàng | ${settings.fullName}`);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const found = await lookupCustomerOrder(orderCode.trim().toUpperCase(), phone.trim());
      setOrder(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tìm thấy đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !msgText.trim()) return;
    setSendingMsg(true);
    setMsgError(null);
    try {
      const sent = await sendCustomerOrderMessage(order.orderCode, phone.trim(), msgText.trim());
      setOrder({
        ...order,
        messages: [...(order.messages || []), sent]
      });
      setMsgText('');
    } catch (err) {
      setMsgError(err instanceof Error ? err.message : 'Không thể gửi tin nhắn.');
    } finally {
      setSendingMsg(false);
    }
  };

  const currentStep = order ? ORDER_STATUS_META[order.status].stepIndex : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
          Tra cứu đơn hàng
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#38251D] sm:text-4xl">
          Theo dõi trạng thái đơn của bạn
        </h1>
        <p className="mt-2 text-sm text-[#6E5549]">
          Nhập chính xác <strong>Mã đơn hàng</strong> và <strong>Số điện thoại đặt hàng</strong> để bảo vệ quyền riêng tư thông tin đơn.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="mt-8 grid gap-4 rounded-3xl border border-[#EAD8C0] bg-white p-6 shadow-sm sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <label htmlFor="trackCode" className="block text-xs font-semibold text-[#38251D]">
            Mã đơn hàng
          </label>
          <input
            id="trackCode"
            type="text"
            required
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="VD: BN-261225-A1B2"
            className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2.5 text-sm uppercase text-[#38251D] focus:border-[#A96535] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="trackPhone" className="block text-xs font-semibold text-[#38251D]">
            Số điện thoại đặt hàng
          </label>
          <input
            id="trackPhone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xxxxxxxx"
            className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2.5 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
          />
        </div>

        <div className="flex items-end sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#38251D] px-4 py-2.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Đang tìm...' : 'Tra cứu'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {order && (
        <div className="mt-8 rounded-3xl border border-[#EAD8C0] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAD8C0] pb-4">
            <div>
              <span className="text-xs text-[#6E5549]">Mã đơn hàng</span>
              <h2 className="font-mono text-xl font-bold text-[#38251D]">{order.orderCode}</h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                ORDER_STATUS_META[order.status].badgeClass
              }`}
            >
              {order.status === 'cancelled' ? (
                <XCircle className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
              {ORDER_STATUS_META[order.status].label}
            </span>
          </div>

          <p className="mt-4 text-sm text-[#6E5549]">{ORDER_STATUS_META[order.status].description}</p>

          {/* Status Stepper */}
          {order.status !== 'cancelled' && (
            <ol className="mt-6 grid gap-3 sm:grid-cols-5">
              {ORDER_STATUS_FLOW.map((st, idx) => {
                const done = currentStep >= idx;
                return (
                  <li
                    key={st}
                    className={`rounded-xl border p-3 text-xs ${
                      done
                        ? 'border-[#A96535] bg-[#FFF8EF] text-[#38251D]'
                        : 'border-[#EAD8C0]/70 bg-white text-[#6E5549]/70'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 ${done ? 'text-[#A96535]' : 'text-[#EAD8C0]'}`}
                    />
                    <span className="mt-1.5 block font-semibold leading-snug">
                      {ORDER_STATUS_META[st].label}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Items & Details */}
          <div className="mt-6 grid gap-6 border-t border-[#EAD8C0] pt-5 sm:grid-cols-2">
            <div className="space-y-1.5 text-sm text-[#38251D]">
              <h3 className="font-sans text-xs font-semibold tracking-wider text-[#A96535] uppercase">
                Thông tin nhận hàng
              </h3>
              <p><strong>Người nhận:</strong> {order.customerName}</p>
              <p><strong>Điện thoại:</strong> {order.phone}</p>
              <p>
                <strong>Hình thức:</strong>{' '}
                {order.deliveryMethod === 'pickup' ? 'Đến quán lấy' : 'Yêu cầu giao hàng'}
              </p>
              <p><strong>Địa chỉ:</strong> {order.address}</p>
              <p><strong>Đặt lúc:</strong> {formatDateTime(order.createdAt)}</p>
            </div>

            <div className="text-sm">
              <h3 className="font-sans text-xs font-semibold tracking-wider text-[#A96535] uppercase">
                Chi tiết món
              </h3>
              <ul className="mt-2 space-y-1.5">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between gap-2">
                    <span>
                      {item.productName}
                      {item.variantLabel ? ` (${item.variantLabel})` : ''} × {item.quantity}
                    </span>
                    <span className="font-semibold">{formatVND(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-[#EAD8C0] pt-2 font-bold text-[#38251D]">
                <span>Tổng cộng</span>
                <span className="text-[#A96535]">{formatVND(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Shop <-> Customer Replies */}
          <div className="mt-6 border-t border-[#EAD8C0] pt-5">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#A96535]" />
              <h3 className="font-sans text-xs font-semibold tracking-wider text-[#A96535] uppercase">
                Phản hồi từ BẾP NHÀ &amp; Trao đổi đơn hàng
              </h3>
            </div>

            {order.messages && order.messages.length > 0 ? (
              <div className="mt-3 space-y-2.5 rounded-2xl bg-[#FFF8EF] p-4 text-xs">
                {order.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'customer' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3.5 py-2.5 ${
                        msg.sender === 'admin'
                          ? 'bg-[#38251D] text-[#FFF8EF]'
                          : 'border border-[#EAD8C0] bg-white text-[#38251D]'
                      }`}
                    >
                      <p className="text-[10px] font-bold opacity-80">{msg.senderName}</p>
                      <p className="mt-0.5 leading-relaxed">{msg.text}</p>
                    </div>
                    <span className="mt-0.5 text-[10px] text-[#6E5549]">{formatDateTime(msg.at)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#6E5549]">
                Chưa có phản hồi từ quán. Bạn có thể gửi lời nhắn thêm về đơn hàng ngay bên dưới.
              </p>
            )}

            {msgError && (
              <p className="mt-2 text-xs text-rose-700">{msgError}</p>
            )}

            <form onSubmit={handleSendMessage} className="mt-3 flex gap-2">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Nhắn thêm cho BẾP NHÀ (vd: ít cay, 10 phút nữa qua lấy)..."
                className="flex-1 rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2.5 text-xs text-[#38251D]"
              />
              <button
                type="submit"
                disabled={sendingMsg || !msgText.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#38251D] px-4 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{sendingMsg ? 'Đang gửi...' : 'Gửi'}</span>
              </button>
            </form>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#FFF8EF] p-4 text-xs text-[#6E5549]">
            <span>Cần hỗ trợ thay đổi hoặc hỏi về đơn hàng?</span>
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#A96535] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{settings.phone}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
