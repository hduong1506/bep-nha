import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onCall, HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import * as crypto from 'node:crypto';

initializeApp();
const db = getFirestore();

const REGION = 'asia-southeast1';

type DeliveryMethod = 'pickup' | 'delivery';
type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready_or_delivering'
  | 'completed'
  | 'cancelled';

const VALID_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'pending',
  'confirmed',
  'preparing',
  'ready_or_delivering',
  'completed',
  'cancelled'
]);

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('84') && digits.length >= 10) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

function isValidVietnamesePhone(phone: string): boolean {
  return /^0\d{9,10}$/.test(phone);
}

function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `BN-${yy}${mm}${dd}-${rand}`;
}

async function assertAdmin(request: CallableRequest): Promise<{ uid: string; email: string; role: string }> {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Bạn cần đăng nhập tài khoản quản trị.');
  }
  const uid = request.auth.uid;
  const email = request.auth.token.email ?? '';

  if (request.auth.token.admin === true) {
    return { uid, email, role: 'admin' };
  }

  const adminDoc = await db.collection('admins').doc(uid).get();
  if (!adminDoc.exists) {
    throw new HttpsError('permission-denied', 'Tài khoản này không có quyền quản trị BẾP NHÀ.');
  }

  const data = adminDoc.data() ?? {};
  return {
    uid,
    email: (data.email as string) || email,
    role: (data.role as string) || 'admin'
  };
}

/**
 * 1. Create Order (Server-authoritative pricing, availability & anti-spam)
 */
export const createOrder = onCall({ region: REGION, cors: true }, async (request) => {
  const payload = request.data as {
    customerName?: unknown;
    phone?: unknown;
    address?: unknown;
    deliveryMethod?: unknown;
    note?: unknown;
    items?: unknown;
  };

  const customerName = typeof payload.customerName === 'string' ? payload.customerName.trim() : '';
  const rawPhone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const phoneNormalized = normalizePhone(rawPhone);
  const deliveryMethod = payload.deliveryMethod === 'delivery' ? 'delivery' : payload.deliveryMethod === 'pickup' ? 'pickup' : null;
  const address = typeof payload.address === 'string' ? payload.address.trim() : '';
  const note = typeof payload.note === 'string' ? payload.note.trim().slice(0, 500) : '';

  if (customerName.length < 2 || customerName.length > 100) {
    throw new HttpsError('invalid-argument', 'Vui lòng nhập họ tên hợp lệ (2–100 ký tự).');
  }
  if (!isValidVietnamesePhone(phoneNormalized)) {
    throw new HttpsError('invalid-argument', 'Số điện thoại không hợp lệ.');
  }
  if (!deliveryMethod) {
    throw new HttpsError('invalid-argument', 'Hình thức nhận hàng không hợp lệ.');
  }
  if (deliveryMethod === 'delivery' && address.length < 5) {
    throw new HttpsError('invalid-argument', 'Vui lòng nhập địa chỉ nhận hàng cụ thể.');
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 30) {
    throw new HttpsError('invalid-argument', 'Giỏ hàng không hợp lệ hoặc vượt quá 30 dòng sản phẩm.');
  }

  // Anti-spam rate limit: max 5 orders per phone number per 15-minute window
  const rateLimitRef = db.collection('rateLimits').doc(`order_${phoneNormalized}`);
  const nowMs = Date.now();
  const windowMs = 15 * 60 * 1000;

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(rateLimitRef);
    const data = snap.data() as { timestamps?: number[] } | undefined;
    const recent = (data?.timestamps ?? []).filter((ts) => nowMs - ts < windowMs);
    if (recent.length >= 5) {
      throw new HttpsError(
        'resource-exhausted',
        'Bạn đã gửi quá nhiều đơn trong thời gian ngắn. Vui lòng thử lại sau ít phút hoặc gọi 0359478877.'
      );
    }
    tx.set(rateLimitRef, {
      timestamps: [...recent, nowMs],
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  // Resolve and verify every item against Firestore `products` (NEVER trust client prices)
  interface ResolvedItem {
    productId: string;
    productName: string;
    variantId: string | null;
    variantLabel: string | null;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }

  const resolvedItems: ResolvedItem[] = [];
  let subtotal = 0;

  for (const rawItem of payload.items) {
    const item = rawItem as { productId?: unknown; variantId?: unknown; quantity?: unknown };
    const productId = typeof item.productId === 'string' ? item.productId.trim() : '';
    const variantId = typeof item.variantId === 'string' && item.variantId.trim() ? item.variantId.trim() : null;
    const quantity = typeof item.quantity === 'number' ? Math.floor(item.quantity) : 0;

    if (!productId || quantity < 1 || quantity > 50) {
      throw new HttpsError('invalid-argument', 'Số lượng sản phẩm không hợp lệ (1–50).');
    }

    const productSnap = await db.collection('products').doc(productId).get();
    if (!productSnap.exists) {
      throw new HttpsError('not-found', `Sản phẩm không tồn tại (${productId}).`);
    }

    const product = productSnap.data() as {
      name: string;
      price: number | null;
      isContactForPrice?: boolean;
      isAvailable: boolean;
      isVisible: boolean;
      variants?: Array<{ id: string; label: string; price: number }>;
    };

    if (!product.isVisible) {
      throw new HttpsError('failed-precondition', `Sản phẩm "${product.name}" hiện không mở bán.`);
    }
    if (!product.isAvailable) {
      throw new HttpsError('failed-precondition', `Sản phẩm "${product.name}" hiện đã hết hàng.`);
    }
    if (product.isContactForPrice || (product.price === null && (!product.variants || product.variants.length === 0))) {
      throw new HttpsError(
        'failed-precondition',
        `Sản phẩm "${product.name}" thuộc mục liên hệ báo giá. Vui lòng gọi 0359478877.`
      );
    }

    let unitPrice: number;
    let resolvedVariantId: string | null = null;
    let resolvedVariantLabel: string | null = null;

    if (Array.isArray(product.variants) && product.variants.length > 0) {
      const matchedVariant = product.variants.find((v) => v.id === variantId);
      if (!matchedVariant || typeof matchedVariant.price !== 'number' || matchedVariant.price <= 0) {
        throw new HttpsError('invalid-argument', `Vui lòng chọn tùy chọn giá hợp lệ cho "${product.name}".`);
      }
      unitPrice = matchedVariant.price;
      resolvedVariantId = matchedVariant.id;
      resolvedVariantLabel = matchedVariant.label;
    } else {
      if (typeof product.price !== 'number' || product.price <= 0) {
        throw new HttpsError('failed-precondition', `Giá sản phẩm "${product.name}" chưa được cấu hình.`);
      }
      unitPrice = product.price;
    }

    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;

    resolvedItems.push({
      productId,
      productName: product.name,
      variantId: resolvedVariantId,
      variantLabel: resolvedVariantLabel,
      unitPrice,
      quantity,
      lineTotal
    });
  }

  const total = subtotal;
  const orderCode = generateOrderCode();
  const nowIso = new Date().toISOString();

  const orderDoc = {
    orderCode,
    userId: request.auth?.uid ?? null,
    customerName,
    phone: rawPhone,
    phoneNormalized,
    address: deliveryMethod === 'delivery' ? address : 'Nhận trực tiếp tại BẾP NHÀ',
    deliveryMethod: deliveryMethod as DeliveryMethod,
    note,
    items: resolvedItems,
    subtotal,
    total,
    status: 'pending' as OrderStatus,
    statusHistory: [
      {
        status: 'pending' as OrderStatus,
        note: 'Đơn hàng được tạo bởi khách hàng',
        at: nowIso
      }
    ],
    createdAt: nowIso,
    updatedAt: nowIso
  };

  const docRef = await db.collection('orders').add(orderDoc);

  return {
    id: docRef.id,
    orderCode,
    customerName,
    phone: rawPhone,
    address: orderDoc.address,
    deliveryMethod,
    note,
    items: resolvedItems,
    subtotal,
    total,
    status: orderDoc.status,
    statusHistory: orderDoc.statusHistory,
    createdAt: nowIso,
    updatedAt: nowIso
  };
});

/**
 * 2. Lookup Order (Requires matching orderCode + phone; never exposes other customers' orders)
 */
export const lookupOrder = onCall({ region: REGION, cors: true }, async (request) => {
  const payload = request.data as { orderCode?: unknown; phone?: unknown };
  const orderCode = typeof payload.orderCode === 'string' ? payload.orderCode.trim().toUpperCase() : '';
  const phoneNormalized = typeof payload.phone === 'string' ? normalizePhone(payload.phone) : '';

  if (!orderCode || !isValidVietnamesePhone(phoneNormalized)) {
    throw new HttpsError('invalid-argument', 'Vui lòng nhập đúng mã đơn và số điện thoại đặt hàng.');
  }

  const snap = await db
    .collection('orders')
    .where('orderCode', '==', orderCode)
    .where('phoneNormalized', '==', phoneNormalized)
    .limit(1)
    .get();

  if (snap.empty) {
    throw new HttpsError('not-found', 'Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại này.');
  }

  const doc = snap.docs[0];
  const data = doc.data();

  return {
    id: doc.id,
    orderCode: data.orderCode,
    customerName: data.customerName,
    phone: data.phone,
    address: data.address,
    deliveryMethod: data.deliveryMethod,
    note: data.note ?? '',
    items: data.items ?? [],
    subtotal: data.subtotal,
    total: data.total,
    status: data.status,
    statusHistory: data.statusHistory ?? [],
    messages: data.messages ?? [],
    shopReply: data.shopReply ?? '',
    createdAt: data.createdAt,
    updatedAt: data.updatedAt
  };
});

/**
 * 2b. Customer sends a follow-up message on their own order (verified by orderCode + phone)
 */
export const sendCustomerOrderMessage = onCall({ region: REGION, cors: true }, async (request) => {
  const payload = request.data as { orderCode?: unknown; phone?: unknown; text?: unknown };
  const orderCode = typeof payload.orderCode === 'string' ? payload.orderCode.trim().toUpperCase() : '';
  const phoneNormalized = typeof payload.phone === 'string' ? normalizePhone(payload.phone) : '';
  const text = typeof payload.text === 'string' ? payload.text.trim().slice(0, 500) : '';

  if (!orderCode || !isValidVietnamesePhone(phoneNormalized) || text.length < 1) {
    throw new HttpsError('invalid-argument', 'Vui lòng nhập đầy đủ thông tin đơn và nội dung tin nhắn.');
  }

  const snap = await db
    .collection('orders')
    .where('orderCode', '==', orderCode)
    .where('phoneNormalized', '==', phoneNormalized)
    .limit(1)
    .get();

  if (snap.empty) {
    throw new HttpsError('not-found', 'Không tìm thấy đơn hàng hợp lệ.');
  }

  const docSnap = snap.docs[0];
  const data = docSnap.data();
  const nowIso = new Date().toISOString();
  const newMessage = {
    id: `msg_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    sender: 'customer',
    senderName: (data.customerName as string) || 'Khách hàng',
    text,
    at: nowIso
  };

  const existing = Array.isArray(data.messages) ? data.messages : [];
  if (existing.length >= 40) {
    throw new HttpsError('resource-exhausted', 'Đơn hàng đã đạt giới hạn tin nhắn. Vui lòng gọi 0359478877.');
  }

  await docSnap.ref.update({
    messages: [...existing, newMessage],
    updatedAt: nowIso
  });

  return { ok: true, message: newMessage };
});

/**
 * 2c. Admin replies to a customer order
 */
export const replyOrderAdmin = onCall({ region: REGION, cors: true }, async (request) => {
  const admin = await assertAdmin(request);
  const payload = request.data as { orderId?: unknown; text?: unknown };
  const orderId = typeof payload.orderId === 'string' ? payload.orderId.trim() : '';
  const text = typeof payload.text === 'string' ? payload.text.trim().slice(0, 600) : '';

  if (!orderId || text.length < 1) {
    throw new HttpsError('invalid-argument', 'Vui lòng nhập nội dung phản hồi cho khách hàng.');
  }

  const orderRef = db.collection('orders').doc(orderId);
  const nowIso = new Date().toISOString();
  const newMessage = {
    id: `msg_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    sender: 'admin',
    senderName: 'BẾP NHÀ',
    text,
    at: nowIso
  };

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(orderRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Không tìm thấy đơn hàng.');
    }
    const existing = Array.isArray(snap.data()?.messages) ? snap.data()?.messages : [];
    tx.update(orderRef, {
      messages: [...existing, newMessage],
      shopReply: text,
      lastRepliedBy: admin.email || admin.uid,
      updatedAt: nowIso
    });
  });

  return { ok: true, message: newMessage };
});

/**
 * 3. Update Order Status (Admin-only, records status history)
 */
export const updateOrderStatus = onCall({ region: REGION, cors: true }, async (request) => {
  const admin = await assertAdmin(request);

  const payload = request.data as { orderId?: unknown; status?: unknown; note?: unknown };
  const orderId = typeof payload.orderId === 'string' ? payload.orderId.trim() : '';
  const nextStatus = payload.status as OrderStatus;
  const note = typeof payload.note === 'string' ? payload.note.trim().slice(0, 300) : '';

  if (!orderId || !VALID_STATUSES.has(nextStatus)) {
    throw new HttpsError('invalid-argument', 'Mã đơn hoặc trạng thái không hợp lệ.');
  }

  const orderRef = db.collection('orders').doc(orderId);
  const nowIso = new Date().toISOString();

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(orderRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Không tìm thấy đơn hàng.');
    }

    const current = snap.data() as { statusHistory?: Array<Record<string, unknown>> };
    const history = Array.isArray(current.statusHistory) ? current.statusHistory : [];

    tx.update(orderRef, {
      status: nextStatus,
      updatedAt: nowIso,
      statusHistory: [
        ...history,
        {
          status: nextStatus,
          note: note || undefined,
          updatedBy: admin.email || admin.uid,
          at: nowIso
        }
      ]
    });
  });

  return { ok: true, orderId, status: nextStatus, updatedAt: nowIso };
});

/**
 * 4. Verify Admin Role (Server-side guard)
 */
export const verifyAdmin = onCall({ region: REGION, cors: true }, async (request) => {
  if (!request.auth) {
    return { isAdmin: false };
  }
  try {
    const admin = await assertAdmin(request);
    return { isAdmin: true, uid: admin.uid, email: admin.email, role: admin.role };
  } catch {
    return { isAdmin: false };
  }
});

/**
 * 5. Seed Initial BẾP NHÀ Catalog & Settings (Admin-only)
 */
export const seedInitialData = onCall({ region: REGION, cors: true }, async (request) => {
  const isEmulator = process.env.FUNCTIONS_EMULATOR === 'true';
  if (!isEmulator) {
    await assertAdmin(request);
  }

  const nowIso = new Date().toISOString();
  const batch = db.batch();

  const categories = [
    { id: 'banh-nong', name: 'Bánh nóng', slug: 'banh-nong', order: 1 },
    { id: 'do-nuong', name: 'Đồ nướng', slug: 'do-nuong', order: 2 },
    { id: 'quay-gion', name: 'Quẩy & đồ giòn', slug: 'quay-gion', order: 3 },
    { id: 'banh-dac-biet', name: 'Bánh đặc biệt', slug: 'banh-dac-biet', order: 4 }
  ];

  for (const cat of categories) {
    batch.set(db.collection('categories').doc(cat.id), cat, { merge: true });
  }

  const products = [
    {
      id: 'banh-chuoi',
      slug: 'banh-chuoi',
      name: 'Bánh chuối',
      description: 'Bánh chuối chiên vàng giòn, thơm ngọt vị chuối chín tự nhiên, chiên nóng theo mẻ tại BẾP NHÀ.',
      category: 'banh-nong',
      price: 5000,
      variants: [],
      imageUrl: '/images/banh-chuoi.jpg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 1
    },
    {
      id: 'banh-goi',
      slug: 'banh-goi',
      name: 'Bánh gối',
      description: 'Vỏ bánh giòn rụm ôm trọn phần nhân đậm đà, dùng nóng thơm ngon chuẩn vị tiệm bánh địa phương.',
      category: 'banh-nong',
      price: 6000,
      variants: [],
      imageUrl: '/images/banh-goi.jpg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 2
    },
    {
      id: 'banh-ran-ap-chao',
      slug: 'banh-ran-ap-chao',
      name: 'Bánh rán (bánh áp chao)',
      description: 'Bánh rán / bánh áp chao vàng ươm, lớp vỏ ngoài giòn nhẹ, bên trong dẻo mềm ấm nóng.',
      category: 'banh-nong',
      price: 5000,
      variants: [],
      imageUrl: '/images/banh-ran-ap-chao.jpg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 3
    },
    {
      id: 'banh-khoai',
      slug: 'banh-khoai',
      name: 'Bánh khoai',
      description: 'Bánh khoai bào sợi chiên vàng rụm, thơm ngọt bùi vị khoai lang nóng hổi vừa ra lò.',
      category: 'banh-nong',
      price: 5000,
      variants: [],
      imageUrl: '/images/banh-khoai.jpg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 4
    },
    {
      id: 'chan-ga-nuong',
      slug: 'chan-ga-nuong',
      name: 'Chân gà nướng',
      description: 'Chân gà tẩm ướp đậm vị, nướng vàng óng thơm lừng, thích hợp cho buổi chiều quây quần.',
      category: 'do-nuong',
      price: 15000,
      variants: [],
      imageUrl: '/images/chan-ga-nuong.jpg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 4
    },
    {
      id: 'xien-thit-nuong',
      slug: 'xien-thit-nuong',
      name: 'Xiên thịt nướng',
      description: 'Thịt xiên nướng mềm thơm, tẩm ướp vừa miệng, nướng chín vàng đều nóng hổi.',
      category: 'do-nuong',
      price: 6000,
      variants: [],
      imageUrl: '/images/xien-thit-nuong.jpg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 5
    },
    {
      id: 'quay-dui-ga',
      slug: 'quay-dui-ga',
      name: 'Quẩy đùi gà',
      description: 'Quẩy đùi gà giòn tan, dễ ăn, có hai mức giá tiện lợi để lựa chọn theo nhu cầu.',
      category: 'quay-gion',
      price: 30000,
      variants: [
        { id: '30k', label: 'Mức 30.000đ', price: 30000 },
        { id: '50k', label: 'Mức 50.000đ', price: 50000 }
      ],
      imageUrl: '/images/quay-dui-ga.jpg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 7
    },
    {
      id: 'quay-que',
      slug: 'quay-que',
      name: 'Quẩy que',
      description: 'Quẩy que giòn rụm, thơm bùi, phù hợp nhâm nhi hàng ngày với hai mức giá linh hoạt.',
      category: 'quay-gion',
      price: 30000,
      variants: [
        { id: '30k', label: 'Mức 30.000đ', price: 30000 },
        { id: '50k', label: 'Mức 50.000đ', price: 50000 }
      ],
      imageUrl: '/images/quay-que.svg',
      isAvailable: true,
      isVisible: true,
      isFeatured: false,
      sortOrder: 7
    },
    {
      id: 'quay-chuoi-say',
      slug: 'quay-chuoi-say',
      name: 'Quẩy chuối sấy',
      description: 'Quẩy chuối sấy giòn ngọt thanh tự nhiên, đóng gói tiện lợi theo hai mức giá.',
      category: 'quay-gion',
      price: 30000,
      variants: [
        { id: '30k', label: 'Mức 30.000đ', price: 30000 },
        { id: '50k', label: 'Mức 50.000đ', price: 50000 }
      ],
      imageUrl: '/images/quay-chuoi-say.svg',
      isAvailable: true,
      isVisible: true,
      isFeatured: false,
      sortOrder: 8
    },
    {
      id: 'banh-sau-rieng',
      slug: 'banh-sau-rieng',
      name: 'Bánh sầu riêng',
      description: 'Bánh sầu riêng thơm béo đặc trưng của BẾP NHÀ. Vui lòng liên hệ trực tiếp quán để được báo giá theo mẻ bánh.',
      category: 'banh-dac-biet',
      price: null,
      isContactForPrice: true,
      variants: [],
      imageUrl: '/images/banh-sau-rieng.svg',
      isAvailable: true,
      isVisible: true,
      isFeatured: true,
      sortOrder: 9
    }
  ];

  for (const prod of products) {
    batch.set(
      db.collection('products').doc(prod.id),
      { ...prod, createdAt: nowIso, updatedAt: nowIso },
      { merge: true }
    );
  }

  batch.set(
    db.collection('settings').doc('shop'),
    {
      shopName: 'BẾP NHÀ',
      fullName: 'BẾP NHÀ – Tiệm bánh & đồ ăn vặt',
      slogan: 'Một chút ngọt ngào, một chút thân quen.',
      phone: '0359478877',
      address: 'Mầm non cũ, Thôn Càng Nộc, Xã Yên Nguyên, Tỉnh Tuyên Quang',
      openingHours: '',
      deliverySettings: '',
      announcement: '',
      logoUrl: '/brand/logo-horizontal.svg',
      bannerUrl: '/images/hero-bakery.jpg',
      updatedAt: nowIso
    },
    { merge: true }
  );

  await batch.commit();
  return { ok: true, seededProducts: products.length, seededCategories: categories.length };
});
