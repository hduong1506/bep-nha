import type { OrderStatus, Product } from '@/types';

export function formatVND(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function formatProductPrice(product: Product): string {
  if (product.isContactForPrice || product.price === null) {
    return 'Liên hệ giá';
  }
  if (product.variants && product.variants.length > 0) {
    const prices = product.variants.map((v) => v.price).sort((a, b) => a - b);
    const min = prices[0];
    const max = prices[prices.length - 1];
    if (min === max) return formatVND(min);
    return `${formatVND(min)} – ${formatVND(max)}`;
  }
  return formatVND(product.price);
}

export function getProductMinPrice(product: Product): number {
  if (product.isContactForPrice || product.price === null) return Number.MAX_SAFE_INTEGER;
  if (product.variants && product.variants.length > 0) {
    return Math.min(...product.variants.map((v) => v.price));
  }
  return product.price;
}

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('84') && digits.length >= 10) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function isValidVietnamesePhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  return /^0\d{9,10}$/.test(normalized);
}

export function formatDateTime(isoOrMs: string | number | undefined): string {
  if (!isoOrMs) return '—';
  const date = new Date(isoOrMs);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string; stepIndex: number }
> = {
  pending: {
    label: 'Chờ xác nhận',
    description: 'Đơn hàng đã được gửi đến BẾP NHÀ và đang chờ quán xác nhận.',
    badgeClass: 'bg-[#F5DDAA] text-[#38251D]',
    stepIndex: 0
  },
  confirmed: {
    label: 'Đã xác nhận',
    description: 'BẾP NHÀ đã tiếp nhận và xác nhận đơn hàng của bạn.',
    badgeClass: 'bg-[#E99A69]/25 text-[#8A4A1E]',
    stepIndex: 1
  },
  preparing: {
    label: 'Đang chuẩn bị',
    description: 'Bếp đang làm nóng và đóng gói cẩn thận các món bạn đặt.',
    badgeClass: 'bg-[#A96535]/20 text-[#7A421A]',
    stepIndex: 2
  },
  ready_or_delivering: {
    label: 'Sẵn sàng nhận hàng / Đang giao',
    description: 'Đơn hàng đã sẵn sàng tại quán hoặc đang trên đường giao đến bạn.',
    badgeClass: 'bg-[#38251D] text-[#FFF8EF]',
    stepIndex: 3
  },
  completed: {
    label: 'Hoàn thành',
    description: 'Đơn hàng đã hoàn tất. Cảm ơn bạn đã ủng hộ BẾP NHÀ.',
    badgeClass: 'bg-emerald-100 text-emerald-900',
    stepIndex: 4
  },
  cancelled: {
    label: 'Đã hủy',
    description: 'Đơn hàng đã được hủy.',
    badgeClass: 'bg-rose-100 text-rose-900',
    stepIndex: -1
  }
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready_or_delivering',
  'completed'
];
