/**
 * components/CartContext.tsx — Client-Side Cart State
 * =============================================================================
 *
 * This manages the shopping cart using React Context + localStorage.
 * The cart is stored client-side so it persists across page navigations
 * without needing a database.
 *
 * In a production app you'd sync the cart to the server (database) for:
 *  - Cart persistence across devices
 *  - Recovering abandoned carts
 *  - Real-time stock checking
 *
 * For this demo, localStorage is perfect to keep the focus on auth.
 *
 * NOTE: This is a "use client" component because it uses:
 *  - useState, useEffect (React hooks)
 *  - localStorage (browser API, not available on server)
 *  - createContext / useContext
 *
 * =============================================================================
 */

"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { CartItem, Product } from "@/lib/products";

// ---------------------------------------------------------------------------
// Cart Context Type
// ---------------------------------------------------------------------------

type CartContextType = {
  /** All items currently in the cart */
  items: CartItem[];
  /** Total number of individual items (sum of quantities) */
  itemCount: number;
  /** Total price of all cart items */
  total: number;
  /** Add a product to the cart (or increment quantity if already present) */
  addItem: (product: Product) => void;
  /** Remove an item completely from the cart */
  removeItem: (productId: number) => void;
  /** Update the quantity of a cart item */
  updateQuantity: (productId: number, quantity: number) => void;
  /** Clear all items from the cart */
  clearCart: () => void;
};

// ---------------------------------------------------------------------------
// Create the Context
// ---------------------------------------------------------------------------

const CartContext = createContext<CartContextType | null>(null);

// ---------------------------------------------------------------------------
// CartProvider Component
// ---------------------------------------------------------------------------

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  /**
   * Load cart from localStorage on mount.
   * We wait for hydration to avoid SSR/client mismatch.
   */
  useEffect(() => {
    try {
      const saved = localStorage.getItem("nextshop-cart");
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // localStorage may fail in private browsing — fail silently
    }
    setHydrated(true);
  }, []);

  /**
   * Save cart to localStorage whenever it changes.
   * Skip during initial hydration to avoid overwriting saved cart.
   */
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("nextshop-cart", JSON.stringify(items));
    } catch {
      // fail silently
    }
  }, [items, hydrated]);

  const addItem = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        // Increment quantity if already in cart
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      // Add new item
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setItems((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{ items, itemCount, total, addItem, removeItem, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// useCart Hook
// ---------------------------------------------------------------------------

/**
 * useCart() — access the cart from any client component.
 *
 * Must be used inside <CartProvider> (which is in the root layout).
 * Throws a helpful error if used outside of the provider.
 */
export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
