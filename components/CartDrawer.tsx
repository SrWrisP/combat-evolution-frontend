"use client";

import { useEffect, useState } from "react";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Package,
  ArrowRight,
  Info,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

function formatCOP(val: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
}

export default function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [checkoutNotice, setCheckoutNotice] = useState(false);

  // Limpiar aviso al cerrar/abrir y permitir cerrar con tecla Escape
  useEffect(() => {
    if (!isCartOpen) {
      setCheckoutNotice(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      {/* Fondo oscurecido con backdrop-blur */}
      <div
        className="fixed inset-0 bg-neutral-950/75 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      {/* Panel deslizable lateral derecho */}
      <aside className="relative z-10 w-full max-w-md bg-neutral-950 border-l border-neutral-800 shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col h-full text-neutral-100">
        {/* Cabecera del drawer */}
        <div className="px-6 py-5 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold uppercase tracking-wider text-white">
                Tu Carrito
              </h2>
              <p className="text-[11px] text-neutral-400 font-mono">
                {totalItems} {totalItems === 1 ? "artículo" : "artículos"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="p-2 rounded-xl border border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido principal */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-500">
              <ShoppingBag className="w-9 h-9" />
            </div>
            <div className="space-y-1.5 max-w-xs">
              <h3 className="text-base font-bold uppercase tracking-wide text-white">
                Tu carrito está vacío
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Explora nuestro catálogo y agrega guantes, protecciones o indumentaria para tu entrenamiento.
              </p>
            </div>
            <button
              type="button"
              onClick={closeCart}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(234,179,8,0.2)] transition-all cursor-pointer"
            >
              Seguir Explorando
            </button>
          </div>
        ) : (
          <>
            {/* Lista de ítems */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.map((item) => {
                const isAtMax = item.cantidad >= item.stockMaximo;
                return (
                  <div
                    key={item.varianteId}
                    className="flex gap-4 p-3.5 rounded-2xl bg-neutral-900/60 border border-neutral-800/80"
                  >
                    {/* Miniatura o fallback */}
                    <div className="w-20 h-20 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.imagenUrl ? (
                        <img
                          src={item.imagenUrl}
                          alt={item.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-7 h-7 text-neutral-600" />
                      )}
                    </div>

                    {/* Info y controles */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">
                            {item.nombre}
                          </h4>
                          <span className="inline-block mt-1 text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                            {item.etiquetaVariante}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.varianteId)}
                          aria-label={`Eliminar ${item.nombre}`}
                          className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-neutral-800/60">
                        <span className="text-sm font-extrabold text-yellow-500 font-mono">
                          {formatCOP(item.precio * item.cantidad)}
                        </span>

                        <div className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-800 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.varianteId, item.cantidad - 1)
                            }
                            aria-label="Disminuir cantidad"
                            className="w-7 h-7 rounded-md flex items-center justify-center text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-mono font-bold text-white">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.varianteId, item.cantidad + 1)
                            }
                            disabled={isAtMax}
                            aria-label="Aumentar cantidad"
                            title={
                              isAtMax
                                ? `Stock máximo disponible: ${item.stockMaximo}`
                                : "Aumentar cantidad"
                            }
                            className="w-7 h-7 rounded-md flex items-center justify-center text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pie del drawer */}
            <div className="px-6 py-5 border-t border-neutral-800 bg-neutral-950 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Subtotal
                </span>
                <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500 font-mono">
                  {formatCOP(subtotal)}
                </span>
              </div>

              {checkoutNotice && (
                <div className="flex items-start gap-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3.5 py-3 rounded-xl text-xs leading-relaxed">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    El módulo de checkout y confirmación de pedidos se habilitará en el siguiente paso. Tu carrito permanecerá guardado.
                  </span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setCheckoutNotice(true)}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.25)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Finalizar Compra</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full py-2 rounded-lg text-[11px] font-semibold uppercase tracking-wider text-neutral-500 hover:text-red-400 hover:bg-neutral-900/60 transition-colors cursor-pointer"
                >
                  Vaciar carrito
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
