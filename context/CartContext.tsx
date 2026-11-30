"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";

export interface CartItem {
  productoId: string;
  varianteId: string;
  nombre: string;
  sku: string;
  etiquetaVariante: string;
  precio: number;
  stockMaximo: number;
  cantidad: number;
  imagenUrl: string | null;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (itemSinCantidad: Omit<CartItem, "cantidad">, cantidad?: number) => void;
  updateQuantity: (varianteId: string, nuevaCantidad: number) => void;
  removeItem: (varianteId: string) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = "combat_evolution_cart";

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Cargar carrito únicamente en el cliente después de montar para evitar errores de hidratación SSR
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (err) {
      console.error("Error leyendo el carrito de localStorage:", err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persistir cambios en localStorage solo tras completar la hidratación inicial
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error("Error guardando el carrito en localStorage:", err);
    }
  }, [items, isHydrated]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback(
    (itemSinCantidad: Omit<CartItem, "cantidad">, cantidad = 1) => {
      if (itemSinCantidad.stockMaximo <= 0 || cantidad <= 0) return;

      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.varianteId === itemSinCantidad.varianteId
        );

        if (existingIndex !== -1) {
          return prev.map((item, idx) => {
            if (idx !== existingIndex) return item;
            const maxStock = itemSinCantidad.stockMaximo;
            const nextCantidad = Math.min(item.cantidad + cantidad, maxStock);
            return {
              ...item,
              ...itemSinCantidad,
              stockMaximo: maxStock,
              cantidad: nextCantidad,
            };
          });
        }

        const initialCantidad = Math.min(cantidad, itemSinCantidad.stockMaximo);
        return [...prev, { ...itemSinCantidad, cantidad: initialCantidad }];
      });
    },
    []
  );

  const updateQuantity = useCallback((varianteId: string, nuevaCantidad: number) => {
    setItems((prev) => {
      if (nuevaCantidad <= 0) {
        return prev.filter((item) => item.varianteId !== varianteId);
      }
      return prev.map((item) => {
        if (item.varianteId !== varianteId) return item;
        const clamped = Math.min(nuevaCantidad, item.stockMaximo);
        return { ...item, cantidad: clamped };
      });
    });
  }, []);

  const removeItem = useCallback((varianteId: string) => {
    setItems((prev) => prev.filter((item) => item.varianteId !== varianteId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.cantidad, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe utilizarse dentro de un CartProvider");
  }
  return context;
}
