import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Unsubscribe
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions, isFirebaseConfigured, storage } from '@/lib/firebase';
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS, DEFAULT_SHOP_SETTINGS } from '@/data/catalog';
import type { AppReleasesConfig, Category, Order, OrderStatus, Product, ShopSettings } from '@/types';

function requireFirebase() {
  if (!isFirebaseConfigured || !db || !functions) {
    throw new Error('Firebase chưa được cấu hình. Vui lòng thiết lập .env.local trước khi dùng trang quản trị.');
  }
  return { db, functions, storage };
}

export async function verifyAdminServerSide(): Promise<{ isAdmin: boolean; role?: string; email?: string }> {
  if (!isFirebaseConfigured || !functions || !auth?.currentUser) {
    return { isAdmin: false };
  }
  try {
    const fn = httpsCallable<undefined, { isAdmin: boolean; role?: string; email?: string }>(functions, 'verifyAdmin');
    const res = await fn();
    return res.data;
  } catch {
    // Fallback to Security-Rules-protected `admins/{uid}` check when Cloud Functions are not yet deployed
    if (!db || !auth.currentUser) return { isAdmin: false };
    try {
      const snap = await getDoc(doc(db, 'admins', auth.currentUser.uid));
      if (!snap.exists()) return { isAdmin: false };
      const data = snap.data() as { role?: string; email?: string };
      return {
        isAdmin: true,
        role: data.role || 'admin',
        email: data.email || auth.currentUser.email || undefined
      };
    } catch {
      return { isAdmin: false };
    }
  }
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const { db: firestore } = requireFirebase();
  const snap = await getDocs(query(collection(firestore, 'products'), orderBy('sortOrder', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
}

export async function saveProductAdmin(product: Omit<Product, 'id'> & { id?: string }): Promise<string> {
  const { db: firestore } = requireFirebase();
  const nowIso = new Date().toISOString();
  const docId = product.id || product.slug || `prod-${Date.now()}`;
  const docRef = doc(firestore, 'products', docId);
  await setDoc(
    docRef,
    {
      ...product,
      id: docId,
      updatedAt: nowIso,
      createdAt: product.createdAt || nowIso
    },
    { merge: true }
  );
  return docId;
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'products', productId));
}

export async function toggleProductFieldAdmin(
  productId: string,
  field: 'isAvailable' | 'isVisible' | 'isFeatured',
  value: boolean
): Promise<void> {
  const { db: firestore } = requireFirebase();
  await updateDoc(doc(firestore, 'products', productId), {
    [field]: value,
    updatedAt: new Date().toISOString()
  });
}

export async function uploadProductImageAdmin(file: File, folder: 'products' | 'branding' = 'products'): Promise<string> {
  const { storage: fbStorage } = requireFirebase();
  if (!fbStorage) {
    throw new Error('Firebase Storage chưa sẵn sàng.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(fbStorage, `${folder}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function saveCategoryAdmin(category: Category): Promise<void> {
  const { db: firestore } = requireFirebase();
  await setDoc(doc(firestore, 'categories', category.id), category, { merge: true });
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  const { db: firestore } = requireFirebase();
  await deleteDoc(doc(firestore, 'categories', categoryId));
}

export function subscribeOrdersAdmin(
  onUpdate: (orders: Order[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const { db: firestore } = requireFirebase();
  const q = query(collection(firestore, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list: Order[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Order, 'id'>)
      }));
      onUpdate(list);
    },
    (err) => onError(err)
  );
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderStatus,
  note?: string
): Promise<void> {
  const { db: firestore, functions: fbFunctions } = requireFirebase();
  try {
    const fn = httpsCallable<{ orderId: string; status: OrderStatus; note?: string }, { ok: boolean }>(
      fbFunctions,
      'updateOrderStatus'
    );
    await fn({ orderId, status, note });
  } catch {
    const orderRef = doc(firestore, 'orders', orderId);
    const snap = await getDoc(orderRef);
    if (!snap.exists()) throw new Error('Không tìm thấy đơn hàng.');
    const existing = Array.isArray(snap.data().statusHistory) ? snap.data().statusHistory : [];
    const nowIso = new Date().toISOString();
    const entry: Record<string, string> = {
      status,
      updatedBy: auth?.currentUser?.email || auth?.currentUser?.uid || 'admin',
      at: nowIso
    };
    if (note) entry.note = note;
    await updateDoc(orderRef, {
      status,
      updatedAt: nowIso,
      statusHistory: [...existing, entry]
    });
  }
}

export async function replyToOrderAdmin(orderId: string, text: string): Promise<void> {
  const { db: firestore, functions: fbFunctions } = requireFirebase();
  try {
    const fn = httpsCallable<{ orderId: string; text: string }, { ok: boolean }>(
      fbFunctions,
      'replyOrderAdmin'
    );
    await fn({ orderId, text });
  } catch {
    const orderRef = doc(firestore, 'orders', orderId);
    const snap = await getDoc(orderRef);
    if (!snap.exists()) throw new Error('Không tìm thấy đơn hàng.');
    const existing = Array.isArray(snap.data().messages) ? snap.data().messages : [];
    const nowIso = new Date().toISOString();
    const newMsg = {
      id: `msg_${Date.now()}`,
      sender: 'admin',
      senderName: 'BẾP NHÀ',
      text: text.trim().slice(0, 600),
      at: nowIso
    };
    await updateDoc(orderRef, {
      messages: [...existing, newMsg],
      shopReply: text.trim().slice(0, 600),
      updatedAt: nowIso
    });
  }
}

export async function saveShopSettingsAdmin(settings: ShopSettings): Promise<void> {
  const { db: firestore } = requireFirebase();
  await setDoc(
    doc(firestore, 'settings', 'shop'),
    { ...settings, updatedAt: new Date().toISOString() },
    { merge: true }
  );
}

export async function saveAppReleasesAdmin(releases: AppReleasesConfig): Promise<void> {
  const { db: firestore } = requireFirebase();
  await setDoc(
    doc(firestore, 'settings', 'releases'),
    { ...releases, updatedAt: new Date().toISOString() },
    { merge: true }
  );
}

export async function seedInitialCatalogAdmin(): Promise<{ seededProducts: number; seededCategories: number }> {
  const { db: firestore, functions: fbFunctions } = requireFirebase();
  try {
    const fn = httpsCallable<undefined, { ok: boolean; seededProducts: number; seededCategories: number }>(
      fbFunctions,
      'seedInitialData'
    );
    const res = await fn();
    return { seededProducts: res.data.seededProducts, seededCategories: res.data.seededCategories };
  } catch {
    // Fallback direct Firestore write for authenticated Admin when Cloud Functions are not yet deployed
    const nowIso = new Date().toISOString();
    await Promise.all([
      ...DEFAULT_CATEGORIES.map((cat) =>
        setDoc(doc(firestore, 'categories', cat.id), cat, { merge: true })
      ),
      ...DEFAULT_PRODUCTS.map((prod) =>
        setDoc(
          doc(firestore, 'products', prod.id),
          { ...prod, createdAt: nowIso, updatedAt: nowIso },
          { merge: true }
        )
      ),
      setDoc(
        doc(firestore, 'settings', 'shop'),
        { ...DEFAULT_SHOP_SETTINGS, updatedAt: nowIso },
        { merge: true }
      )
    ]);
    return {
      seededProducts: DEFAULT_PRODUCTS.length,
      seededCategories: DEFAULT_CATEGORIES.length
    };
  }
}
