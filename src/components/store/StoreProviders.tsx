"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem } from "@/types/store";

const CART_STORAGE_KEY = "kanso_cart_v1";
const WISHLIST_STORAGE_KEY = "kanso_wishlist_v1";

interface AddToCartInput {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  image: string;
  price: number;
  stock: number;
}

interface StoreContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  hydrated: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: AddToCartInput, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

interface StoreProvidersProps {
  children: React.ReactNode;
  initialWishlistIds?: string[];
  isAuthenticated: boolean;
}

export function StoreProviders({
  children,
  initialWishlistIds = [],
  isAuthenticated,
}: StoreProvidersProps) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(initialWishlistIds);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const rawCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (rawCart) {
        const parsed = JSON.parse(rawCart) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
      if (!isAuthenticated) {
        const rawWish = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (rawWish) {
          const parsedWish = JSON.parse(rawWish) as string[];
          if (Array.isArray(parsedWish)) {
            setWishlistIds(parsedWish);
          }
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated || isAuthenticated) return;
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [wishlistIds, hydrated, isAuthenticated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    (product: AddToCartInput, quantity = 1) => {
      if (product.stock <= 0) return;
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === product.productId);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, product.stock);
          return prev.map((i) =>
            i.productId === product.productId
              ? { ...i, quantity: nextQty, stock: product.stock, price: product.price }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.productId,
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            image: product.image,
            price: product.price,
            quantity: Math.min(Math.max(quantity, 1), product.stock),
            stock: product.stock,
          },
        ];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.productId !== productId);
      }
      return prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(quantity, item.stock) }
          : item
      );
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (isAuthenticated) {
        const optimisticNext = wishlistIds.includes(productId)
          ? wishlistIds.filter((id) => id !== productId)
          : [...wishlistIds, productId];
        setWishlistIds(optimisticNext);

        try {
          const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
          });
          if (res.ok) {
            const data = (await res.json()) as { wishlistIds?: string[] };
            if (Array.isArray(data.wishlistIds)) {
              setWishlistIds(data.wishlistIds);
            }
          }
        } catch {
          // Revert on network failure
          setWishlistIds(wishlistIds);
        }
        return;
      }

      setWishlistIds((prev) =>
        prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
    },
    [isAuthenticated, wishlistIds]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      Math.round(
        (items.reduce((sum, item) => sum + item.price * item.quantity, 0) +
          Number.EPSILON) *
          100
      ) / 100,
    [items]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      itemCount,
      subtotal,
      isDrawerOpen,
      hydrated,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      wishlistIds,
      isWishlisted,
      toggleWishlist,
    }),
    [
      items,
      itemCount,
      subtotal,
      isDrawerOpen,
      hydrated,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      wishlistIds,
      isWishlisted,
      toggleWishlist,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProviders");
  }
  return ctx;
}
