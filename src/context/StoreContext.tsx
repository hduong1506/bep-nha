import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_RELEASES,
  DEFAULT_SHOP_SETTINGS
} from '@/data/catalog';
import { fetchPublicStoreData } from '@/services/storeService';
import type { AppReleasesConfig, Category, Product, ShopSettings } from '@/types';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  settings: ShopSettings;
  releases: AppReleasesConfig;
  source: 'firestore' | 'fallback';
  loading: boolean;
  refresh: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SHOP_SETTINGS);
  const [releases, setReleases] = useState<AppReleasesConfig>(DEFAULT_RELEASES);
  const [source, setSource] = useState<'firestore' | 'fallback'>('fallback');
  const [loading, setLoading] = useState<boolean>(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await fetchPublicStoreData();
      setProducts(snap.products);
      setCategories(snap.categories);
      setSettings(snap.settings);
      setReleases(snap.releases);
      setSource(snap.source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <StoreContext.Provider value={{ products, categories, settings, releases, source, loading, refresh }}>
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
