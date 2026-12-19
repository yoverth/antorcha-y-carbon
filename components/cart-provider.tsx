"use client";

import { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  id: string;
  name: string;
  dishName?: string;
  preparation?: string;
  price: number;
  image?: string;
  quantity: number;
}

export type AddCartItemInput = Omit<CartItem, "quantity">;

interface CartContextValue {
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  addToCart: (item: AddCartItemInput, quantity?: number) => void;
  updateQuantity: (id: string, nextQuantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = "antorcha_cart_items";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCartItems(
            parsed.filter(
              (item): item is CartItem =>
                item &&
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                typeof item.price === "number" &&
                typeof item.quantity === "number" &&
                item.quantity > 0,
            ),
          );
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems, hydrated]);

  const addToCart = (item: AddCartItemInput, quantity = 1) => {
    const safeQuantity = Math.max(1, Math.floor(quantity));
    setCartItems((current) => {
      const existingIndex = current.findIndex((entry) => entry.id === item.id);
      if (existingIndex === -1) {
        return [...current, { ...item, quantity: safeQuantity }];
      }
      return current.map((entry, idx) =>
        idx === existingIndex
          ? { ...entry, quantity: entry.quantity + safeQuantity }
          : entry,
      );
    });
  };

  const updateQuantity = (id: string, nextQuantity: number) => {
    const safeQuantity = Math.floor(nextQuantity);
    if (safeQuantity <= 0) {
      setCartItems((current) => current.filter((entry) => entry.id !== id));
      return;
    }
    setCartItems((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, quantity: safeQuantity } : entry,
      ),
    );
  };

  const removeFromCart = (id: string) => {
    setCartItems((current) => current.filter((entry) => entry.id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        totalPrice,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
