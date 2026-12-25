import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { MessageSquareReply, Phone, Search, Send, X } from 'lucide-react';
import { replyToOrderAdmin, updateOrderStatusAdmin } from '@/services/adminService';
import { formatDateTime, formatVND, ORDER_STATUS_META } from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { Order, OrderStatus } from '@/types';

const QUICK_REPLIES = [
  'BẾP NHÀ đã nhận đơn, đang làm nóng cho bạn nhé!',
  'Đơn của bạn đã xong rồi, mời bạn qua quán lấy nhé.',
  'Quán đang giao đơn, bạn để ý điện thoại giúp quán nhé.',
  'Quán sẽ gọi điện xác nhận lại món với bạn trong ít phút.'
];

interface AdminOutletCtx {
  orders: Order[];
  ordersError: string | null;
}

const ALL_STATUSES: Array<{ value: OrderStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'preparing', label: 'Đang chuẩn bị' },
  { value: 'ready_or_delivering', label: 'Sẵn sàng / Đang giao' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' }
];

export const AdminOrdersPage: React.FC = () => {
  const { orders } = useOutletContext<AdminOutletCtx>();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useDocumentMeta('Quản lý đơn hàng | BẾP NHÀ Admin');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (
        q &&
        !o.orderCode.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.phone.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdating(true);
    setFeedback(null);
    try {
      await updateOrderStatusAdmin(orderId, nextStatus, statusNote.trim() || undefined);
      setStatusNote('');
      setFeedback(`Đã cập nhật trạng thái thành "${ORDER_STATUS_META[nextStatus].label}".`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Cập nhật thất bại.');
    } finally {
      setUpdating(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !replyText.trim()) return;
    setSendingReply(true);
    setFeedback(null);
    try {
      await replyToOrderAdmin(selectedOrder.id, replyText.trim());
      setReplyText('');
      setFeedback('Đã gửi phản hồi cho khách hàng.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Gửi phản hồi thất bại.');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#38251D]">Quản lý đơn hàng</h1>
        <p className="mt-1 text-xs text-[#6E5549]">
          Theo dõi đơn mới theo thời gian thực, xác nhận đơn và lưu lịch sử thay đổi trạng thái.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EAD8C0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã đơn, tên khách hoặc SĐT..."
            className="w-full rounded-full border border-[#EAD8C0] bg-[#FFF8EF] py-2 pr-4 pl-10 text-xs text-[#38251D] focus:border-[#A96535] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_STATUSES.map((st) => (
            <button
              key={st.value}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st.value
                  ? 'bg-[#38251D] text-[#FFF8EF]'
                  : 'border border-[#EAD8C0] bg-[#FFF8EF] text-[#38251D]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAD8C0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAD8C0] bg-[#FFF8EF] text-[#6E5549] uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Mã đơn</th>
                <th className="px-4 py-3 font-semibold">Khách hàng</th>
                <th className="px-4 py-3 font-semibold">Hình thức</th>
                <th className="px-4 py-3 font-semibold">Tổng tiền</th>
                <th className="px-4 py-3 font-semibold">Trạng thái</th>
                <th className="px-4 py-3 font-semibold">Thời gian</th>
                <th className="px-4 py-3 text-right font-semibold">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAD8C0]/70">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#6E5549]">
                    Chưa có đơn hàng nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFF8EF]/60">
                    <td className="px-4 py-3.5 font-mono font-bold text-[#38251D]">
                      {order.orderCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#38251D]">{order.customerName}</p>
                      <p className="text-[#6E5549]">{order.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[#38251D]">
                      {order.deliveryMethod === 'pickup' ? 'Đến quán lấy' : 'Giao hàng'}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#A96535]">
                      {formatVND(order.total)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          ORDER_STATUS_META[order.status].badgeClass
                        }`}
                      >
                        {ORDER_STATUS_META[order.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#6E5549]">{formatDateTime(order.createdAt)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrderId(order.id);
                          setFeedback(null);
                        }}
                        className="rounded-full border border-[#38251D] px-3 py-1 font-semibold text-[#38251D] hover:bg-[#38251D] hover:text-[#FFF8EF]"
                      >
                        Xem &amp; xử lý
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#38251D]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EAD8C0] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAD8C0] pb-4">
              <div>
                <p className="text-xs text-[#6E5549]">Chi tiết đơn hàng</p>
                <h2 className="font-mono text-xl font-bold text-[#38251D]">
                  {selectedOrder.orderCode}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-full border border-[#EAD8C0] p-2 text-[#38251D]"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {feedback && (
              <div className="mt-4 rounded-xl bg-[#FFF8EF] border border-[#F5DDAA] px-4 py-2.5 text-xs font-medium text-[#38251D]">
                {feedback}
              </div>
            )}

            <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
              <div className="space-y-1.5 rounded-2xl bg-[#FFF8EF] p-4">
                <p><strong>Khách hàng:</strong> {selectedOrder.customerName}</p>
                <p className="flex items-center gap-1.5">
                  <strong>SĐT:</strong>
                  <a href={`tel:${selectedOrder.phone}`} className="inline-flex items-center gap-1 font-bold text-[#A96535] underline">
                    <Phone className="h-3 w-3" />
                    {selectedOrder.phone}
                  </a>
                </p>
                <p>
                  <strong>Hình thức:</strong>{' '}
                  {selectedOrder.deliveryMethod === 'pickup' ? 'Đến quán lấy' : 'Yêu cầu giao hàng'}
                </p>
                <p><strong>Địa chỉ:</strong> {selectedOrder.address}</p>
                {selectedOrder.note && <p><strong>Ghi chú:</strong> {selectedOrder.note}</p>}
              </div>

              <div className="rounded-2xl bg-[#FFF8EF] p-4">
                <p className="font-semibold text-[#38251D]">Danh sách món</p>
                <ul className="mt-2 space-y-1">
                  {selectedOrder.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-2">
                      <span>
                        {item.productName}
                        {item.variantLabel ? ` (${item.variantLabel})` : ''} × {item.quantity}
                      </span>
                      <span className="font-semibold">{formatVND(item.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-[#EAD8C0] pt-2 text-sm font-bold text-[#A96535]">
                  <span>Tổng cộng</span>
                  <span>{formatVND(selectedOrder.total)}</span>
                </div>
              </div>
            </div>

            {/* Update Status Actions */}
            <div className="mt-5 border-t border-[#EAD8C0] pt-4">
              <label htmlFor="statusNote" className="block text-xs font-semibold text-[#38251D]">
                Ghi chú cập nhật trạng thái (lưu lịch sử)
              </label>
              <input
                id="statusNote"
                type="text"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Ví dụ: Đã gọi xác nhận, đang chiên nóng..."
                className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs text-[#38251D]"
              />

              <div className="mt-3 flex flex-wrap gap-2">
                {(['confirmed', 'preparing', 'ready_or_delivering', 'completed', 'cancelled'] as OrderStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={updating || selectedOrder.status === st}
                      onClick={() => void handleStatusChange(selectedOrder.id, st)}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold transition disabled:opacity-45 ${
                        st === 'cancelled'
                          ? 'bg-rose-100 text-rose-900 hover:bg-rose-200'
                          : 'bg-[#38251D] text-[#FFF8EF] hover:bg-[#A96535]'
                      }`}
                    >
                      {ORDER_STATUS_META[st].label}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Reply to Customer Section */}
            <div className="mt-5 border-t border-[#EAD8C0] pt-4">
              <div className="flex items-center gap-2">
                <MessageSquareReply className="h-4 w-4 text-[#A96535]" />
                <h3 className="text-xs font-semibold tracking-wider text-[#38251D] uppercase">
                  Trả lời &amp; nhắn khách hàng
                </h3>
              </div>

              {(selectedOrder.messages && selectedOrder.messages.length > 0) ? (
                <div className="mt-3 max-h-48 space-y-2 overflow-y-auto rounded-2xl bg-[#FFF8EF] p-3 text-xs">
                  {selectedOrder.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'admin' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-xl px-3 py-2 ${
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
                  Chưa có tin nhắn trao đổi nào trên đơn này. Khách hàng sẽ thấy phản hồi của quán ngay tại trang Theo dõi đơn hàng.
                </p>
              )}

              {/* Quick Reply Chips */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setReplyText(tpl)}
                    className="rounded-lg border border-[#EAD8C0] bg-[#FFF8EF] px-2.5 py-1 text-[11px] text-[#38251D] hover:border-[#A96535]"
                  >
                    {tpl}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSendReply} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập nội dung trả lời khách hàng..."
                  className="flex-1 rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs text-[#38251D]"
                />
                <button
                  type="submit"
                  disabled={sendingReply || !replyText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#A96535] px-4 py-2 text-xs font-semibold text-white hover:bg-[#38251D] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sendingReply ? 'Đang gửi...' : 'Gửi'}</span>
                </button>
              </form>
            </div>

            {/* Status History */}
            <div className="mt-5 border-t border-[#EAD8C0] pt-4">
              <h3 className="text-xs font-semibold tracking-wider text-[#6E5549] uppercase">
                Lịch sử trạng thái
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs">
                {(selectedOrder.statusHistory || []).map((entry, idx) => (
                  <li key={idx} className="flex items-start justify-between gap-2 rounded-xl bg-[#FFF8EF] px-3 py-2">
                    <div>
                      <span className="font-semibold text-[#38251D]">
                        {ORDER_STATUS_META[entry.status]?.label || entry.status}
                      </span>
                      {entry.note && <p className="text-[#6E5549]">{entry.note}</p>}
                      {entry.updatedBy && <p className="text-[11px] text-[#A96535]">Bởi: {entry.updatedBy}</p>}
                    </div>
                    <span className="shrink-0 text-[11px] text-[#6E5549]">{formatDateTime(entry.at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
