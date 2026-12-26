import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions, isFirebaseConfigured } from '@/lib/firebase';
import { DEFAULT_PRODUCTS } from '@/data/catalog';
import { isValidVietnamesePhone, normalizePhone } from '@/lib/format';
import type { CartItem, DeliveryMethod, Order, OrderItemSnapshot, OrderMessage, Product } from '@/types';

export interface CreateOrderInput {
  customerName: string;
  phone: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  note: string;
  items: CartItem[];
}

function isFunctionsUnavailableError(err: unknown): boolean {
  const code = (err as { code?: string })?.code || '';
  const msg = (err as { message?: string })?.message?.toLowerCase() || '';
  return (
    code === 'functions/internal' ||
    code === 'functions/not-found' ||
    code === 'functions/unavailable' ||
    msg === 'internal' ||
    msg.includes('failed to fetch') ||
    msg.includes('cors')
  );
}

function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BN-${yy}${mm}${dd}-${rand}`;
}

async function resolveProductAuthoritative(productId: string): Promise<Product | null> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'products', productId));
      if (snap.exists()) {
        return { id: snap.id, ...(snap.data() as Omit<Product, 'id'>) };
      }
    } catch {
      // fallback to official catalog below
    }
  }
  return DEFAULT_PRODUCTS.find((p) => p.id === productId) ?? null;
}

export async function submitOrder(input: CreateOrderInput): Promise<Order> {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Hệ thống Firebase chưa được cấu hình biến môi trường. Vui lòng liên hệ trực tiếp hotline 0359478877 để đặt món.'
    );
  }

  // 1. Prefer Cloud Function `createOrder` when deployed (Blaze plan)
  if (functions) {
    try {
      const createOrderFn = httpsCallable<CreateOrderInput, Order>(functions, 'createOrder');
      const result = await createOrderFn(input);
      return result.data;
    } catch (err) {
      if (!isFunctionsUnavailableError(err)) {
        throw err;
      }
      // Fall through to Spark-compatible Firestore flow
    }
  }

  // 2. Spark-plan fallback: read authoritative prices from Firestore `products`, write validated order doc
  const phoneNormalized = normalizePhone(input.phone);
  if (!isValidVietnamesePhone(phoneNormalized)) {
    throw new Error('Số điện thoại không hợp lệ.');
  }

  const resolvedItems: OrderItemSnapshot[] = [];
  let subtotal = 0;

  for (const item of input.items) {
    const product = await resolveProductAuthoritative(item.productId);
    if (!product || !product.isVisible) {
      throw new Error(`Sản phẩm không tồn tại hoặc đã ẩn (${item.productId}).`);
    }
    if (!product.isAvailable) {
      throw new Error(`Sản phẩm "${product.name}" hiện đã hết hàng.`);
    }
    if (product.isContactForPrice) {
      throw new Error(`Sản phẩm "${product.name}" cần liên hệ trực tiếp 0359478877 để báo giá.`);
    }

    const qty = Math.max(1, Math.min(50, Math.floor(item.quantity)));
    let unitPrice = product.price ?? 0;
    let variantId: string | null = null;
    let variantLabel: string | null = null;

    if (product.variants && product.variants.length > 0) {
      const matched = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      unitPrice = matched.price;
      variantId = matched.id;
      variantLabel = matched.label;
    }

    if (unitPrice <= 0) {
      throw new Error(`Giá sản phẩm "${product.name}" chưa hợp lệ.`);
    }

    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;
    resolvedItems.push({
      productId: product.id,
      productName: product.name,
      variantId,
      variantLabel,
      unitPrice,
      quantity: qty,
      lineTotal
    });
  }

  const orderCode = generateOrderCode();
  const orderId = `${orderCode}_${phoneNormalized}`;
  const nowIso = new Date().toISOString();

  const orderData = {
    orderCode,
    userId: auth?.currentUser?.uid ?? null,
    customerName: input.customerName.trim(),
    phone: input.phone.trim(),
    phoneNormalized,
    address:
      input.deliveryMethod === 'delivery'
        ? input.address.trim()
        : 'Nhận trực tiếp tại BẾP NHÀ',
    deliveryMethod: input.deliveryMethod,
    note: input.note.trim().slice(0, 500),
    items: resolvedItems,
    subtotal,
    total: subtotal,
    status: 'pending' as const,
    statusHistory: [
      {
        status: 'pending' as const,
        note: 'Đơn hàng được tạo bởi khách hàng',
        at: nowIso
      }
    ],
    messages: [] as OrderMessage[],
    createdAt: nowIso,
    updatedAt: nowIso
  };

  try {
    await setDoc(doc(db, 'orders', orderId), orderData);
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'permission-denied') {
      throw new Error(
        'Firestore Rules chưa được cập nhật bản mới nhất. Vui lòng cập nhật tab Rules trong Firebase Console theo file firestore.rules.'
      );
    }
    throw err;
  }

  return { id: orderId, ...orderData };
}

export async function lookupCustomerOrder(orderCode: string, phone: string): Promise<Order> {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Hệ thống Firebase chưa được cấu hình.');
  }

  if (functions) {
    try {
      const lookupFn = httpsCallable<{ orderCode: string; phone: string }, Order>(functions, 'lookupOrder');
      const result = await lookupFn({ orderCode, phone });
      return result.data;
    } catch (err) {
      if (!isFunctionsUnavailableError(err)) {
        throw err;
      }
    }
  }

  const cleanCode = orderCode.trim().toUpperCase();
  const phoneNormalized = normalizePhone(phone);
  if (!cleanCode || !isValidVietnamesePhone(phoneNormalized)) {
    throw new Error('Vui lòng nhập đúng mã đơn và số điện thoại đặt hàng.');
  }

  const orderId = `${cleanCode}_${phoneNormalized}`;
  const snap = await getDoc(doc(db, 'orders', orderId));
  if (!snap.exists()) {
    throw new Error('Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại này.');
  }

  return { id: snap.id, ...(snap.data() as Omit<Order, 'id'>) };
}

export async function sendCustomerOrderMessage(
  orderCode: string,
  phone: string,
  text: string
): Promise<OrderMessage> {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Hệ thống chưa kết nối Firebase. Vui lòng gọi trực tiếp 0359478877.');
  }

  if (functions) {
    try {
      const fn = httpsCallable<
        { orderCode: string; phone: string; text: string },
        { ok: boolean; message: OrderMessage }
      >(functions, 'sendCustomerOrderMessage');
      const res = await fn({ orderCode, phone, text });
      return res.data.message;
    } catch (err) {
      if (!isFunctionsUnavailableError(err)) {
        throw err;
      }
    }
  }

  const cleanCode = orderCode.trim().toUpperCase();
  const phoneNormalized = normalizePhone(phone);
  const orderId = `${cleanCode}_${phoneNormalized}`;
  const orderRef = doc(db, 'orders', orderId);
  const snap = await getDoc(orderRef);
  if (!snap.exists()) {
    throw new Error('Không tìm thấy đơn hàng hợp lệ.');
  }

  const data = snap.data() as Partial<Order>;
  const existing = Array.isArray(data.messages) ? data.messages : [];
  const nowIso = new Date().toISOString();
  const newMessage: OrderMessage = {
    id: `msg_${Date.now()}`,
    sender: 'customer',
    senderName: data.customerName || 'Khách hàng',
    text: text.trim().slice(0, 500),
    at: nowIso
  };

  await updateDoc(orderRef, {
    messages: [...existing, newMessage],
    updatedAt: nowIso
  });

  return newMessage;
}

/**
 * Realtime subscription to all orders belonging to the currently signed-in user (Shopee-style "My Orders").
 * Uses single-field `where('userId', '==', uid)` so no composite Firestore index is required.
 */
export function subscribeMyOrders(
  uid: string,
  onUpdate: (orders: Order[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onUpdate([]);
    return () => {};
  }

  const q = query(collection(db, 'orders'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onUpdate(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
