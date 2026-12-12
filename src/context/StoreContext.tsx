"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { OrderItem, Product, UserSession } from "@/types";

interface StoreContextType {
  user: UserSession | null;
  setUser: (u: UserSession | null) => void;
  refreshUser: () => Promise<void>;
  cart: OrderItem[];
  cartCount: number;
  subtotal: number;
  addToCart: (product: Product, variantName?: string, quantity?: number) => void;
  updateCartQty: (productId: number, variant: string, quantity: number) => void;
  removeFromCart: (productId: number, variant: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        if (data.user) {
          const wRes = await fetch("/api/wishlist");
          if (wRes.ok) {
            const wData = await wRes.json();
            setWishlistIds((wData.items || []).map((p: Product) => p.id));
          }
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("dumboholic_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem("dumboholic_wishlist");
      if (savedWish) setWishlistIds(JSON.parse(savedWish));
    } catch {
      // ignore
    }
    setHydrated(true);
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem("dumboholic_cart", JSON.stringify(cart));
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (hydrated && !user) {
      localStorage.setItem("dumboholic_wishlist", JSON.stringify(wishlistIds));
    }
  }, [wishlistIds, hydrated, user]);

  const addToCart = useCallback(
    (product: Product, variantName?: string, quantity = 1) => {
      const chosenVariant =
        variantName || (product.variants.length > 0 ? product.variants[0].name : "Standard");
      const matched = product.variants.find((v) => v.name === chosenVariant);
      const price = matched ? matched.price : product.price;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.product_id === product.id && item.variant === chosenVariant
        );
        if (idx > -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [
          ...prev,
          {
            product_id: product.id,
            name: product.name,
            slug: product.slug,
            image: product.images[0] || "/images/whey-isolate.jpg",
            variant: chosenVariant,
            price,
            quantity,
          },
        ];
      });
      showToast(`Added ${product.name} to cart`);
      setCartOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: number, variant: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((i) => !(i.product_id === productId && i.variant === variant))
      );
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product_id === productId && i.variant === variant ? { ...i, quantity } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: number, variant: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.product_id === productId && i.variant === variant))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      if (user) {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: productId }),
        });
        if (res.ok) {
          const data = await res.json();
          setWishlistIds((prev) =>
            data.wishlisted ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
          );
          showToast(data.wishlisted ? "Saved to your wishlist" : "Removed from wishlist");
        }
      } else {
        setWishlistIds((prev) => {
          const exists = prev.includes(productId);
          showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
          return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        });
      }
    },
    [user, showToast]
  );

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        cart,
        cartCount,
        subtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartOpen,
        setCartOpen,
        wishlistIds,
        toggleWishlist,
        quickViewProduct,
        setQuickViewProduct,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] rounded-xl bg-[#0D1117] px-4 py-3 text-sm font-medium text-white shadow-2xl border border-white/10 animate-fade-up">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
