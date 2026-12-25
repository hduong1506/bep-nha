import { httpsCallable } from 'firebase/functions';
import { functions, isFirebaseConfigured } from '@/lib/firebase';
import type { CartItem, DeliveryMethod, Order, OrderMessage } from '@/types';

export interface CreateOrderInput {
  customerName: string;
  phone: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  note: string;
  items: CartItem[];
}

export async function submitOrder(input: CreateOrderInput): Promise<Order> {
  if (!isFirebaseConfigured || !functions) {
    throw new Error(
      'Hệ thống Firebase chưa được cấu hình biến môi trường (.env.local). Vui lòng hoàn tất thiết lập Firebase hoặc liên hệ trực tiếp hotline 0359478877 để đặt món.'
    );
  }

  const createOrderFn = httpsCallable<CreateOrderInput, Order>(functions, 'createOrder');
  const result = await createOrderFn(input);
  return result.data;
}

export async function lookupCustomerOrder(orderCode: string, phone: string): Promise<Order> {
  if (!isFirebaseConfigured || !functions) {
    throw new Error(
      'Hệ thống Firebase chưa được cấu hình. Không thể tra cứu đơn hàng khi chưa kết nối Firestore & Cloud Functions.'
    );
  }

  const lookupFn = httpsCallable<{ orderCode: string; phone: string }, Order>(functions, 'lookupOrder');
  const result = await lookupFn({ orderCode, phone });
  return result.data;
}

export async function sendCustomerOrderMessage(
  orderCode: string,
  phone: string,
  text: string
): Promise<OrderMessage> {
  if (!isFirebaseConfigured || !functions) {
    throw new Error('Hệ thống chưa kết nối Cloud Functions. Vui lòng gọi trực tiếp 0359478877.');
  }
  const fn = httpsCallable<
    { orderCode: string; phone: string; text: string },
    { ok: boolean; message: OrderMessage }
  >(functions, 'sendCustomerOrderMessage');
  const res = await fn({ orderCode, phone, text });
  return res.data.message;
}
