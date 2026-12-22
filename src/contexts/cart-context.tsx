"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  TAX_RATE,
} from "@/lib/products";

const CART_STORAGE_KEY = "brian-blog-cart-v1";

// Tipos para el carrito
export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  category?: string;
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// Acciones del carrito
type CartAction =
  | { type: "HYDRATE"; payload: CartItem[] }
  | {
      type: "ADD_ITEM";
      payload: { item: Omit<CartItem, "quantity">; quantity: number };
    }
  | { type: "REMOVE_ITEM"; payload: number }
  | { type: "UPDATE_QUANTITY"; payload: { id: number; quantity: number } }
  | { type: "CLEAR_CART" };

function calculateTotals(items: CartItem[]): CartState {
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, total, itemCount };
}

// Estado inicial
const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
};

// Reducer para manejar las acciones del carrito
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return calculateTotals(action.payload);

    case "ADD_ITEM": {
      const { item, quantity } = action.payload;
      const safeQty = Math.max(1, quantity);
      const existingItem = state.items.find((i) => i.id === item.id);

      const updatedItems = existingItem
        ? state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + safeQty } : i
          )
        : [...state.items, { ...item, quantity: safeQty }];

      return calculateTotals(updatedItems);
    }

    case "REMOVE_ITEM": {
      const updatedItems = state.items.filter(
        (item) => item.id !== action.payload
      );
      return calculateTotals(updatedItems);
    }

    case "UPDATE_QUANTITY": {
      const updatedItems = state.items
        .map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: Math.max(0, action.payload.quantity) }
            : item
        )
        .filter((item) => item.quantity > 0);

      return calculateTotals(updatedItems);
    }

    case "CLEAR_CART":
      return initialState;

    default:
      return state;
  }
}

interface AddItemOptions {
  quantity?: number;
  openDrawer?: boolean;
}

// Contexto del carrito
interface CartContextType {
  state: CartState;
  isHydrated: boolean;
  isCartOpen: boolean;
  lastAddedItem: CartItem | null;
  shippingCost: number;
  taxAmount: number;
  grandTotal: number;
  amountForFreeShipping: number;
  hasFreeShipping: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">, options?: AddItemOptions) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  isInCart: (id: number) => boolean;
  getItemQuantity: (id: number) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Provider del contexto
export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<CartItem | null>(null);

  // Cargar carrito desde localStorage al montar
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const validItems: CartItem[] = parsed.filter(
            (i) =>
              i &&
              typeof i.id === "number" &&
              typeof i.name === "string" &&
              typeof i.price === "number" &&
              typeof i.quantity === "number" &&
              i.quantity > 0
          );
          dispatch({ type: "HYDRATE", payload: validItems });
        }
      }
    } catch {
      // Ignorar errores de almacenamiento corrupto
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [state.items, isHydrated]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => setIsCartOpen((prev) => !prev), []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, options?: AddItemOptions) => {
      const quantity = options?.quantity ?? 1;
      const shouldOpen = options?.openDrawer ?? false;
      dispatch({ type: "ADD_ITEM", payload: { item, quantity } });
      setLastAddedItem({ ...item, quantity });
      if (shouldOpen) {
        setIsCartOpen(true);
      }
    },
    []
  );

  const removeItem = useCallback((id: number) => {
    dispatch({ type: "REMOVE_ITEM", payload: id });
  }, []);

  const updateQuantity = useCallback((id: number, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
    setLastAddedItem(null);
  }, []);

  const isInCart = useCallback(
    (id: number) => state.items.some((item) => item.id === id),
    [state.items]
  );

  const getItemQuantity = useCallback(
    (id: number) => {
      const item = state.items.find((i) => i.id === id);
      return item ? item.quantity : 0;
    },
    [state.items]
  );

  const hasFreeShipping = state.total >= FREE_SHIPPING_THRESHOLD;
  const shippingCost =
    state.items.length === 0 || hasFreeShipping ? 0 : STANDARD_SHIPPING_COST;
  const amountForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - state.total
  );
  const taxAmount = state.total * TAX_RATE;
  const grandTotal = state.total + shippingCost + taxAmount;

  const value: CartContextType = {
    state,
    isHydrated,
    isCartOpen,
    lastAddedItem,
    shippingCost,
    taxAmount,
    grandTotal,
    amountForFreeShipping,
    hasFreeShipping,
    openCart,
    closeCart,
    toggleCart,
    setCartOpen: setIsCartOpen,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    isInCart,
    getItemQuantity,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Hook para usar el contexto del carrito
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
