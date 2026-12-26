import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  LogIn,
  MessageSquare,
  Package,
  Phone,
  Search,
  Send,
  ShoppingBag,
  XCircle
} from 'lucide-react';
import {
  lookupCustomerOrder,
  sendCustomerOrderMessage,
  subscribeMyOrders
} from '@/services/orderService';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import {
  formatDateTime,
  formatVND,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META
} from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { Order, OrderStatus } from '@/types';

const STATUS_TABS: Array<{ value: OrderStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'preparing', label: 'Đang chuẩn bị' },
  { value: 'ready_or_delivering', label: 'Sẵn sàng / Đang giao' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' }
];

interface OrderDetailCardProps {
  order: Order;
  shopPhone: string;
  defaultExpanded?: boolean;
  onMessageSent?: (orderId: string, text: string) => Promise<void>;
}

const OrderDetailCard: React.FC<OrderDetailCardProps> = ({
  order,
  shopPhone,
  defaultExpanded = false,
  onMessageSent
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [msgText, setMsgText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);

  const currentStep = ORDER_STATUS_META[order.status].stepIndex;
  const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() || !onMessageSent) return;
    setSendingMsg(true);
    setMsgError(null);
    try {
      await onMessageSent(order.id, msgText.trim());
      setMsgText('');
    } catch (err) {
      setMsgError(err instanceof Error ? err.message : 'Không thể gửi tin nhắn.');
    } finally {
      setSendingMsg(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-[#EAD8C0] bg-white shadow-xs transition hover:border-[#A96535]/60">
      {/* Shopee-style Order Header */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-[#EAD8C0]/70 px-5 py-4 text-left"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-sm font-bold text-[#38251D] sm:text-base">
            {order.orderCode}
          </span>
          <span className="text-xs text-[#6E5549]">{formatDateTime(order.createdAt)}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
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
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-[#6E5549]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#6E5549]" />
          )}
        </div>
      </button>

      {/* Compact Summary Row (always visible) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate font-medium text-[#38251D]">
            {order.items
              .map((i) => `${i.productName}${i.variantLabel ? ` (${i.variantLabel})` : ''} × ${i.quantity}`)
              .join(' • ')}
          </p>
          <p className="text-[#6E5549]">
            {totalQty} món • {order.deliveryMethod === 'pickup' ? 'Đến quán lấy' : 'Yêu cầu giao hàng'}
            {order.shopReply && (
              <span className="ml-2 font-medium text-[#A96535]">
                — BẾP NHÀ: “{order.shopReply}”
              </span>
            )}
          </p>
        </div>

        <div className="text-right">
          <span className="block text-[11px] text-[#6E5549]">Tổng tiền</span>
          <span className="font-sans text-base font-bold text-[#A96535]">
            {formatVND(order.total)}
          </span>
        </div>
      </div>

      {/* Expanded Full Tracker + 2-Way Messages */}
      {expanded && (
        <div className="border-t border-[#EAD8C0] bg-[#FFF8EF] px-5 py-5 dark:border-[#3E2D24] dark:bg-[#1E1510]">
          <p className="text-xs text-[#6E5549]">{ORDER_STATUS_META[order.status].description}</p>

          {order.status !== 'cancelled' && (
            <ol className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {ORDER_STATUS_FLOW.map((st, idx) => {
                const done = currentStep >= idx;
                return (
                  <li
                    key={st}
                    className={`rounded-xl border p-2.5 text-xs transition ${
                      done
                        ? 'border-[#A96535] bg-white text-[#38251D] dark:border-[#E99A69] dark:bg-[#2E2018] dark:text-[#FFF8EF]'
                        : 'border-[#EAD8C0] bg-white text-[#6E5549] opacity-75 dark:border-[#3E2D24] dark:bg-[#241914] dark:text-[#B59E90]'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        done ? 'text-[#A96535] dark:text-[#E99A69]' : 'text-[#D6C1A6] dark:text-[#574236]'
                      }`}
                    />
                    <span className="mt-1 block font-semibold leading-snug">
                      {ORDER_STATUS_META[st].label}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="mt-5 grid gap-5 border-t border-[#EAD8C0] pt-4 text-xs sm:grid-cols-2">
            <div className="space-y-1 text-[#38251D]">
              <h4 className="font-semibold tracking-wider text-[#A96535] uppercase">
                Thông tin nhận hàng
              </h4>
              <p><strong>Người nhận:</strong> {order.customerName}</p>
              <p><strong>Điện thoại:</strong> {order.phone}</p>
              <p><strong>Địa chỉ:</strong> {order.address}</p>
              {order.note && <p><strong>Ghi chú:</strong> {order.note}</p>}
            </div>

            <div>
              <h4 className="font-semibold tracking-wider text-[#A96535] uppercase">
                Chi tiết món
              </h4>
              <ul className="mt-1.5 space-y-1">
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
            </div>
          </div>

          {/* 2-Way Messages */}
          <div className="mt-5 border-t border-[#EAD8C0] pt-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#A96535]" />
              <h4 className="text-xs font-semibold tracking-wider text-[#A96535] uppercase">
                Phản hồi từ BẾP NHÀ &amp; Trao đổi đơn hàng
              </h4>
            </div>

            {order.messages && order.messages.length > 0 ? (
              <div className="mt-2.5 max-h-56 space-y-2 overflow-y-auto rounded-xl border border-[#EAD8C0] bg-white p-3 text-xs">
                {order.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'customer' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 ${
                        msg.sender === 'admin'
                          ? 'bg-[#38251D] text-[#FFF8EF]'
                          : 'border border-[#EAD8C0] bg-[#FFF8EF] text-[#38251D]'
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
                Chưa có phản hồi từ quán. Bạn có thể gửi lời nhắn thêm về đơn hàng bên dưới.
              </p>
            )}

            {msgError && <p className="mt-2 text-xs text-rose-700">{msgError}</p>}

            <form onSubmit={handleSend} className="mt-3 flex gap-2">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Nhắn thêm cho BẾP NHÀ (vd: ít cay, 10 phút nữa qua lấy)..."
                className="flex-1 rounded-xl border border-[#EAD8C0] bg-white px-3.5 py-2 text-xs text-[#38251D]"
              />
              <button
                type="submit"
                disabled={sendingMsg || !msgText.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#38251D] px-4 py-2 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{sendingMsg ? 'Đang gửi...' : 'Gửi'}</span>
              </button>
            </form>

            <div className="mt-4 flex items-center justify-between text-xs text-[#6E5549]">
              <span>Cần liên hệ gấp với bếp?</span>
              <a
                href={`tel:${shopPhone}`}
                className="inline-flex items-center gap-1 font-semibold text-[#A96535] hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{shopPhone}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export const OrderTrackingPage: React.FC = () => {
  const { settings } = useStore();
  const { user, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();

  // Signed-in user's realtime orders (Shopee-style)
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingMyOrders, setLoadingMyOrders] = useState(false);
  const [myOrdersError, setMyOrdersError] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<OrderStatus | 'all'>('all');

  // Manual guest lookup fallback
  const [showGuestLookup, setShowGuestLookup] = useState<boolean>(Boolean(searchParams.get('code')));
  const [orderCode, setOrderCode] = useState(searchParams.get('code') || '');
  const [phone, setPhone] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookedUpOrder, setLookedUpOrder] = useState<Order | null>(null);

  useDocumentMeta(`Đơn hàng của tôi | ${settings.fullName}`);

  useEffect(() => {
    if (!user) {
      setMyOrders([]);
      return;
    }
    setLoadingMyOrders(true);
    setMyOrdersError(null);
    const unsub = subscribeMyOrders(
      user.uid,
      (list) => {
        setMyOrders(list);
        setLoadingMyOrders(false);
      },
      (err) => {
        setMyOrdersError(err.message);
        setLoadingMyOrders(false);
      }
    );
    return () => unsub();
  }, [user]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: myOrders.length };
    for (const st of STATUS_TABS) {
      if (st.value !== 'all') {
        counts[st.value] = myOrders.filter((o) => o.status === st.value).length;
      }
    }
    return counts;
  }, [myOrders]);

  const filteredMyOrders = useMemo(() => {
    if (activeStatus === 'all') return myOrders;
    return myOrders.filter((o) => o.status === activeStatus);
  }, [myOrders, activeStatus]);

  const handleManualLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookedUpOrder(null);
    setLookupLoading(true);
    try {
      const found = await lookupCustomerOrder(orderCode.trim().toUpperCase(), phone.trim());
      setLookedUpOrder(found);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Không tìm thấy đơn hàng.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSendOrderMessage = async (order: Order, text: string) => {
    const sent = await sendCustomerOrderMessage(order.orderCode, order.phone, text);
    if (lookedUpOrder && lookedUpOrder.id === order.id) {
      setLookedUpOrder({
        ...lookedUpOrder,
        messages: [...(lookedUpOrder.messages || []), sent]
      });
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
            Theo dõi đơn hàng
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-[#38251D] sm:text-4xl">
            {user ? 'Đơn hàng của tôi' : 'Tra cứu trạng thái đơn hàng'}
          </h1>
          <p className="mt-1.5 text-sm text-[#6E5549]">
            {user
              ? 'Toàn bộ đơn bạn đặt khi đăng nhập sẽ tự động hiển thị và cập nhật trạng thái theo thời gian thực.'
              : 'Đăng nhập để tự động xem toàn bộ lịch sử đơn hàng như Shopee, hoặc tra cứu nhanh bằng Mã đơn và Số điện thoại.'}
          </p>
        </div>

        {user && (
          <button
            type="button"
            onClick={() => setShowGuestLookup((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD8C0] bg-white px-4 py-2 text-xs font-semibold text-[#38251D] hover:border-[#A96535]"
          >
            <Search className="h-3.5 w-3.5 text-[#A96535]" />
            <span>{showGuestLookup ? 'Ẩn tra cứu thủ công' : 'Tra cứu bằng Mã đơn + SĐT'}</span>
          </button>
        )}
      </div>

      {/* SECTION 1: SHOPEE-STYLE MY ORDERS FOR SIGNED-IN USERS */}
      {!authLoading && user && (
        <section className="mt-7 space-y-5">
          {/* Status Tabs with Live Counts */}
          <div
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Lọc đơn hàng theo trạng thái"
          >
            {STATUS_TABS.map((tab) => {
              const active = activeStatus === tab.value;
              const count = statusCounts[tab.value] || 0;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStatus(tab.value)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#38251D] text-[#FFF8EF]'
                      : 'border border-[#EAD8C0] bg-white text-[#38251D] hover:border-[#A96535]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      active ? 'bg-[#E99A69] text-[#38251D]' : 'bg-[#FFF8EF] text-[#A96535]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {myOrdersError && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Chưa tải được danh sách đơn tự động ({myOrdersError}). Hãy đảm bảo bạn đã Publish bản <code>firestore.rules</code> mới nhất trong Firebase Console.
              </span>
            </div>
          )}

          {loadingMyOrders ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl border border-[#EAD8C0] bg-white" />
              ))}
            </div>
          ) : filteredMyOrders.length === 0 ? (
            <div className="rounded-3xl border border-[#EAD8C0] bg-white p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5DDAA]/50 text-[#A96535]">
                <Package className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#38251D]">
                {myOrders.length === 0
                  ? 'Bạn chưa có đơn hàng nào gắn với tài khoản này'
                  : 'Không có đơn hàng nào ở trạng thái này'}
              </h2>
              <p className="mt-1.5 text-xs text-[#6E5549]">
                {myOrders.length === 0
                  ? 'Các đơn bạn đặt từ bây giờ khi đã đăng nhập sẽ tự động hiện ngay tại đây. Đơn đặt trước đó vẫn có thể tra cứu bằng nút “Tra cứu bằng Mã đơn + SĐT”.'
                  : 'Chọn tab “Tất cả” để xem các đơn hàng khác của bạn.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full bg-[#38251D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Đặt món ngay</span>
                </Link>
                {myOrders.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setShowGuestLookup(true)}
                    className="rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-5 py-2.5 text-xs font-semibold text-[#38251D]"
                  >
                    Tra cứu đơn cũ bằng Mã đơn
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMyOrders.map((order, idx) => (
                <OrderDetailCard
                  key={order.id}
                  order={order}
                  shopPhone={settings.phone}
                  defaultExpanded={idx === 0}
                  onMessageSent={(_, text) => handleSendOrderMessage(order, text)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* SIGN-IN PROMPT FOR GUESTS */}
      {!authLoading && !user && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5DDAA] bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5DDAA]/60 text-[#38251D]">
              <LogIn className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#38251D]">
                Muốn tự động xem toàn bộ đơn hàng không cần nhớ mã?
              </p>
              <p className="text-xs text-[#6E5549]">
                Đăng nhập tài khoản Google hoặc Email để quản lý tất cả đơn hàng của bạn tại một nơi.
              </p>
            </div>
          </div>
          <Link
            to="/auth"
            className="rounded-full bg-[#38251D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
          >
            Đăng nhập ngay
          </Link>
        </div>
      )}

      {/* SECTION 2: MANUAL LOOKUP (Always shown for guests, toggleable for signed-in users) */}
      {(!user || showGuestLookup) && (
        <section className="mt-8">
          {user && (
            <h2 className="mb-3 font-display text-xl font-bold text-[#38251D]">
              Tra cứu thủ công bằng Mã đơn &amp; Số điện thoại
            </h2>
          )}
          <form
            onSubmit={handleManualLookup}
            className="grid gap-4 rounded-2xl border border-[#EAD8C0] bg-white p-5 shadow-xs sm:grid-cols-12"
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
                placeholder="VD: BN-261226-PPEP"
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
                disabled={lookupLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#38251D] px-4 py-2.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                <span>{lookupLoading ? 'Đang tìm...' : 'Tra cứu'}</span>
              </button>
            </div>
          </form>

          {lookupError && (
            <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{lookupError}</span>
            </div>
          )}

          {lookedUpOrder && (
            <div className="mt-5">
              <OrderDetailCard
                order={lookedUpOrder}
                shopPhone={settings.phone}
                defaultExpanded
                onMessageSent={(_, text) => handleSendOrderMessage(lookedUpOrder, text)}
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
};
