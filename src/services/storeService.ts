import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_RELEASES,
  DEFAULT_SHOP_SETTINGS
} from '@/data/catalog';
import type { AppReleasesConfig, Category, Product, ShopSettings } from '@/types';

export interface StoreSnapshot {
  products: Product[];
  categories: Category[];
  settings: ShopSettings;
  releases: AppReleasesConfig;
  source: 'firestore' | 'fallback';
}

export async function fetchPublicStoreData(): Promise<StoreSnapshot> {
  if (!isFirebaseConfigured || !db) {
    return {
      products: DEFAULT_PRODUCTS,
      categories: DEFAULT_CATEGORIES,
      settings: DEFAULT_SHOP_SETTINGS,
      releases: DEFAULT_RELEASES,
      source: 'fallback'
    };
  }

  try {
    const [productsSnap, categoriesSnap, shopSnap, releasesSnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), where('isVisible', '==', true), orderBy('sortOrder', 'asc'))),
      getDocs(query(collection(db, 'categories'), orderBy('order', 'asc'))),
      getDoc(doc(db, 'settings', 'shop')),
      getDoc(doc(db, 'settings', 'releases'))
    ]);

    const products: Product[] = productsSnap.empty
      ? DEFAULT_PRODUCTS
      : productsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));

    const categories: Category[] = categoriesSnap.empty
      ? DEFAULT_CATEGORIES
      : categoriesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));

    const settings: ShopSettings = shopSnap.exists()
      ? { ...DEFAULT_SHOP_SETTINGS, ...(shopSnap.data() as Partial<ShopSettings>) }
      : DEFAULT_SHOP_SETTINGS;

    const releases: AppReleasesConfig = releasesSnap.exists()
      ? {
          android: { ...DEFAULT_RELEASES.android, ...(releasesSnap.data().android ?? {}) },
          ios: { ...DEFAULT_RELEASES.ios, ...(releasesSnap.data().ios ?? {}) },
          macos: { ...DEFAULT_RELEASES.macos, ...(releasesSnap.data().macos ?? {}) }
        }
      : DEFAULT_RELEASES;

    return {
      products,
      categories,
      settings,
      releases,
      source: productsSnap.empty ? 'fallback' : 'firestore'
    };
  } catch (err) {
    console.warn('[BẾP NHÀ] Falling back to static catalog (Firestore unavailable):', err);
    return {
      products: DEFAULT_PRODUCTS,
      categories: DEFAULT_CATEGORIES,
      settings: DEFAULT_SHOP_SETTINGS,
      releases: DEFAULT_RELEASES,
      source: 'fallback'
    };
  }
}
