import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import type { CartItem, ResolvedCartItem } from '@/types';

const STORAGE_KEY = 'bepnha_cart_v1';

interface CartContextValue {
  items: CartItem[];
  resolvedItems: ResolvedCartItem[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, variantId?: string, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, variantId: string | undefined, quantity: number) => void;
  removeItem: (productId: string, variantId?: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function sanitizeCartItems(rawItems: CartItem[]): CartItem[] {
  return rawItems.map((i) =>
    i.variantId
      ? { productId: i.productId, variantId: i.variantId, quantity: i.quantity }
      : { productId: i.productId, quantity: i.quantity }
  );
}

function loadLocalCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sanitizeCartItems(
      parsed.filter(
        (i): i is CartItem =>
          typeof i?.productId === 'string' &&
          typeof i?.quantity === 'number' &&
          i.quantity > 0 &&
          i.quantity <= 50
      )
    );
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products } = useStore();
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => loadLocalCart());
  const [isOpen, setIsOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeCartItems(items)));
    } catch {
      // ignore quota errors
    }
  }, [items]);

  // Load synced cart when signed in
  useEffect(() => {
    if (!user || !isFirebaseConfigured || !db) return;
    let active = true;
    try {
      const cartRef = doc(db, 'carts', user.uid);
      void getDoc(cartRef)
        .then((snap) => {
          if (!active || !snap.exists()) return;
          const remoteItems = snap.data().items as CartItem[] | undefined;
          if (Array.isArray(remoteItems) && remoteItems.length > 0 && items.length === 0) {
            setItems(sanitizeCartItems(remoteItems));
          }
        })
        .catch(() => {
          // Non-blocking sync
        });
    } catch {
      // Non-blocking sync
    }

    return () => {
      active = false;
    };
  }, [user]);

  // Sync cart to Firestore safely (never passes undefined fields, wrapped in try/catch)
  useEffect(() => {
    if (!user || !isFirebaseConfigured || !db) return;
    try {
      const cartRef = doc(db, 'carts', user.uid);
      const cleanItems = sanitizeCartItems(items);
      void setDoc(
        cartRef,
        { items: cleanItems, updatedAt: new Date().toISOString() },
        { merge: true }
      ).catch(() => {
        // Non-blocking sync
      });
    } catch {
      // Non-blocking sync
    }
  }, [items, user]);

  const addItem = useCallback(
    (productId: string, variantId?: string, quantity = 1, openDrawer = true) => {
      const safeQty = Math.max(1, Math.min(50, Math.floor(quantity)));
      const normalizedVariant = variantId || undefined;
      setItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && (i.variantId || undefined) === normalizedVariant
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(50, updated[idx].quantity + safeQty)
          };
          return sanitizeCartItems(updated);
        }
        const nextItem: CartItem = normalizedVariant
          ? { productId, variantId: normalizedVariant, quantity: safeQty }
          : { productId, quantity: safeQty };
        return [...prev, nextItem];
      });
      if (openDrawer) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string | undefined, quantity: number) => {
      const normalizedVariant = variantId || undefined;
      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter(
            (i) => !(i.productId === productId && (i.variantId || undefined) === normalizedVariant)
          )
        );
        return;
      }
      const safeQty = Math.min(50, Math.floor(quantity));
      setItems((prev) =>
        sanitizeCartItems(
          prev.map((i) =>
            i.productId === productId && (i.variantId || undefined) === normalizedVariant
              ? { ...i, quantity: safeQty }
              : i
          )
        )
      );
    },
    []
  );

  const removeItem = useCallback((productId: string, variantId?: string) => {
    const normalizedVariant = variantId || undefined;
    setItems((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && (i.variantId || undefined) === normalizedVariant)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  // Resolve items strictly against authoritative catalog products (never trust stored prices)
  const resolvedItems = useMemo<ResolvedCartItem[]>(() => {
    const out: ResolvedCartItem[] = [];
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || !product.isVisible || !product.isAvailable || product.isContactForPrice) {
        continue;
      }
      let unitPrice = product.price ?? 0;
      let variant = undefined;
      if (product.variants && product.variants.length > 0) {
        variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
        unitPrice = variant.price;
      }
      if (unitPrice <= 0) continue;
      out.push({
        ...item,
        variantId: variant?.id,
        product,
        variant,
        unitPrice,
        lineTotal: unitPrice * item.quantity
      });
    }
    return out;
  }, [items, products]);

  const itemCount = useMemo(
    () => resolvedItems.reduce((sum, item) => sum + item.quantity, 0),
    [resolvedItems]
  );

  const subtotal = useMemo(
    () => resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [resolvedItems]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        resolvedItems,
        itemCount,
        subtotal,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
