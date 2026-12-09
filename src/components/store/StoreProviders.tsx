"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { CartItem } from "@/types/store";

const CART_STORAGE_KEY = "kanso_cart_v1";
const WISHLIST_STORAGE_KEY = "kanso_wishlist_v1";
const STORE_EVENT = "kanso-local-store-change";

const EMPTY_CART: CartItem[] = [];
const EMPTY_WISHLIST: string[] = [];

let cachedCartRaw: string | null = null;
let cachedCartParsed: CartItem[] = EMPTY_CART;

let cachedWishRaw: string | null = null;
let cachedWishParsed: string[] = EMPTY_WISHLIST;

function subscribeStorage(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(STORE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(STORE_EVENT, handler);
  };
}

function subscribeNoop(): () => void {
  return () => {};
}

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedCartRaw) return cachedCartParsed;
    cachedCartRaw = raw;
    if (!raw) {
      cachedCartParsed = EMPTY_CART;
      return cachedCartParsed;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    cachedCartParsed = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedCartParsed;
  } catch {
    return EMPTY_CART;
  }
}

function writeCartSnapshot(next: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedCartRaw = raw;
    cachedCartParsed = next;
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function readWishlistSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_WISHLIST;
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (raw === cachedWishRaw) return cachedWishParsed;
    cachedWishRaw = raw;
    if (!raw) {
      cachedWishParsed = EMPTY_WISHLIST;
      return cachedWishParsed;
    }
    const parsed = JSON.parse(raw) as string[];
    cachedWishParsed = Array.isArray(parsed) ? parsed : EMPTY_WISHLIST;
    return cachedWishParsed;
  } catch {
    return EMPTY_WISHLIST;
  }
}

function writeWishlistSnapshot(next: string[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedWishRaw = raw;
    cachedWishParsed = next;
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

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
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const items = useSyncExternalStore(
    subscribeStorage,
    readCartSnapshot,
    () => EMPTY_CART
  );

  const guestWishlist = useSyncExternalStore(
    subscribeStorage,
    readWishlistSnapshot,
    () => EMPTY_WISHLIST
  );

  const [authWishlistIds, setAuthWishlistIds] =
    useState<string[]>(initialWishlistIds);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const wishlistIds = isAuthenticated ? authWishlistIds : guestWishlist;

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((product: AddToCartInput, quantity = 1) => {
    if (product.stock <= 0) return;
    const prev = readCartSnapshot();
    const existing = prev.find((i) => i.productId === product.productId);
    const next = existing
      ? prev.map((i) =>
          i.productId === product.productId
            ? {
                ...i,
                quantity: Math.min(i.quantity + quantity, product.stock),
                stock: product.stock,
                price: product.price,
              }
            : i
        )
      : [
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
    writeCartSnapshot(next);
    setIsDrawerOpen(true);
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const prev = readCartSnapshot();
    const next =
      quantity <= 0
        ? prev.filter((item) => item.productId !== productId)
        : prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(quantity, item.stock) }
              : item
          );
    writeCartSnapshot(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    const prev = readCartSnapshot();
    writeCartSnapshot(prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartSnapshot([]);
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (isAuthenticated) {
        const prev = authWishlistIds;
        const optimisticNext = prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        setAuthWishlistIds(optimisticNext);

        try {
          const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
          });
          if (res.ok) {
            const data = (await res.json()) as { wishlistIds?: string[] };
            if (Array.isArray(data.wishlistIds)) {
              setAuthWishlistIds(data.wishlistIds);
            }
          }
        } catch {
          setAuthWishlistIds(prev);
        }
        return;
      }

      const prevGuest = readWishlistSnapshot();
      const nextGuest = prevGuest.includes(productId)
        ? prevGuest.filter((id) => id !== productId)
        : [...prevGuest, productId];
      writeWishlistSnapshot(nextGuest);
    },
    [isAuthenticated, authWishlistIds]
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
