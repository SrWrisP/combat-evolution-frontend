"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  MapPin,
  Phone,
  Building2,
  FileText,
  Lock,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Package,
  ShieldCheck,
  Loader2,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { API_URL } from "@/lib/api";
import { formatCOP } from "@/lib/format";
import { iniciarPagoWompi, redirigirACheckoutWompi, WompiError } from "@/lib/wompi";

function extractErrorDetail(data: unknown, fallback: string): string {
  if (data && typeof data === "object" && "detail" in data) {
    const detail = (data as { detail?: unknown }).detail;
    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0];
      if (first && typeof first === "object" && "msg" in first) {
        return String((first as { msg: unknown }).msg);
      }
    }
  }
  return fallback;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, totalItems, clearCart } = useCart();

  const [token, setToken] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [direccionEnvio, setDireccionEnvio] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [telefono, setTelefono] = useState("");
  const [notas, setNotas] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Estado si el pedido se creó pero Wompi falló (ej. 503 por credenciales faltantes)
  const [pedidoPendienteId, setPedidoPendienteId] = useState<string | null>(null);
  const [wompiErrorMsg, setWompiErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const readAuth = () => {
      setToken(localStorage.getItem("token"));
      setAuthChecked(true);
    };
    readAuth();
    window.addEventListener("storage", readAuth);
    return () => window.removeEventListener("storage", readAuth);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || items.length === 0) return;

    const dir = direccionEnvio.trim();
    const city = ciudad.trim();
    const phone = telefono.trim();

    if (!dir || !city || !phone) {
      setErrorMsg("Completa dirección de envío, ciudad y teléfono para continuar.");
      return;
    }

    setErrorMsg(null);
    setSessionExpired(false);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          direccion_envio: dir,
          ciudad: city,
          telefono: phone,
          notas: notas.trim() || null,
          items: items.map((i) => ({
            variante_id: i.varianteId,
            cantidad: i.cantidad,
          })),
        }),
      });

      if (response.status === 201) {
        const pedidoCreado = await response.json();
        clearCart();

        try {
          const wompiData = await iniciarPagoWompi(String(pedidoCreado.id), token);
          redirigirACheckoutWompi(wompiData);
          return;
        } catch (wompiErr: unknown) {
          console.error("Error iniciando pago Wompi:", wompiErr);
          const detail =
            wompiErr instanceof WompiError
              ? wompiErr.detail || wompiErr.message
              : "No se pudo iniciar automáticamente la pasarela de pagos. Tu pedido ya fue guardado como pendiente.";
          setPedidoPendienteId(String(pedidoCreado.id));
          setWompiErrorMsg(detail);
          return;
        }
      }

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("rol");
        setSessionExpired(true);
        setErrorMsg("Tu sesión ha expirado. Inicia sesión nuevamente para confirmar tu pedido.");
        return;
      }

      const errorData = await response.json().catch(() => null);
      if (response.status === 409 || response.status === 404) {
        setErrorMsg(
          extractErrorDetail(
            errorData,
            response.status === 409
              ? "Uno o más productos no cuentan con stock suficiente."
              : "No se encontró una de las variantes solicitadas."
          )
        );
        return;
      }

      setErrorMsg(
        extractErrorDetail(
          errorData,
          "No se pudo procesar tu pedido. Verifica tus datos e inténtalo de nuevo."
        )
      );
    } catch (err) {
      console.error("Error enviando pedido:", err);
      setErrorMsg("No se pudo conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!authChecked) {
    return (
      <main className="flex-grow flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mt-4">
          Preparando Checkout...
        </p>
      </main>
    );
  }

  // Vista en caso de que el pedido fue creado pero el pago con Wompi falló
  if (pedidoPendienteId) {
    return (
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="max-w-lg w-full bg-neutral-900/40 border border-neutral-800 rounded-3xl p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-6 text-left">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-block">
              Pedido Registrado — Pago Pendiente
            </span>
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">
              Tu pedido fue registrado con éxito
            </h1>
            <p className="text-sm text-neutral-300 leading-relaxed">
              El pedido <span className="font-mono font-bold text-white">#{pedidoPendienteId.slice(0, 8).toUpperCase()}</span> fue creado correctamente en nuestro sistema. Sin embargo, no se pudo iniciar automáticamente la pasarela de pagos Wompi:
            </p>
          </div>

          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-amber-300/90 font-mono leading-relaxed">
            {wompiErrorMsg || "Error al conectar con la pasarela de pago Wompi."}
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed">
            Tus productos han quedado apartados. Puedes ingresar a tu sección de pedidos para reintentar el pago en cualquier momento.
          </p>

          <Link
            href="/mi-cuenta/pedidos"
            className="flex items-center justify-center gap-2 w-full py-4 px-6 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.25)] transition-all"
          >
            <span>Ir a Mis Pedidos</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  // Vista carrito vacío
  if (items.length === 0) {
    return (
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="max-w-md w-full bg-neutral-900/40 border border-neutral-800 rounded-3xl p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-neutral-950 border border-neutral-800 flex items-center justify-center text-yellow-500">
            <ShoppingBag className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">
              Tu carrito está vacío
            </h1>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Agrega guantes, protecciones o equipamiento de combate antes de proceder al checkout.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.25)] transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la tienda</span>
          </Link>
        </div>
      </main>
    );
  }

  // Vista usuario no autenticado (conservando carrito intacto)
  if (!token && !sessionExpired) {
    return (
      <main className="flex-grow max-w-4xl mx-auto w-full px-6 py-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-lg bg-neutral-900/40 border border-neutral-800 rounded-3xl p-8 md:p-10 relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.75)]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600" />
          <div className="w-14 h-14 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 mb-6">
            <Lock className="w-6 h-6" />
          </div>

          <h1 className="text-2xl font-black uppercase tracking-tight text-white">
            Inicia sesión para confirmar tu pedido
          </h1>
          <p className="text-sm text-neutral-400 mt-2 leading-relaxed">
            Para proteger tu compra y permitirte hacer seguimiento de tus envíos, necesitas acceder a tu cuenta. Tu carrito ({totalItems}{" "}
            {totalItems === 1 ? "artículo" : "artículos"} por{" "}
            <span className="text-yellow-400 font-mono font-bold">
              {formatCOP(subtotal)}
            </span>
            ) permanecerá guardado intacto.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.25)] transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Iniciar Sesión</span>
            </Link>
            <Link
              href="/registro"
              className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-neutral-800 bg-neutral-950 hover:bg-neutral-900 hover:border-yellow-500/40 text-neutral-200 font-bold text-xs uppercase tracking-wider transition-all"
            >
              <UserPlus className="w-4 h-4 text-yellow-500" />
              <span>Crear Cuenta</span>
            </Link>
          </div>

          <div className="mt-6 pt-5 border-t border-neutral-800/80 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-yellow-400 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Seguir explorando la tienda</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-grow max-w-6xl mx-auto w-full px-6 py-10">
      {/* Cabecera */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-yellow-400 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al catálogo</span>
          </Link>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white">
            Finalizar <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">Compra</span>
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Completa los datos de envío para confirmar tu orden en CombatEvolution.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-300 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-yellow-500" />
          <span>Compra segura y verificada</span>
        </div>
      </div>

      {/* Aviso de sesión expirada */}
      {sessionExpired && (
        <div className="mb-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-300 uppercase tracking-wide">
                Sesión expirada
              </h2>
              <p className="text-xs text-amber-200/80 mt-1">
                Tu sesión ha caducado. Tu carrito sigue intacto; inicia sesión nuevamente para confirmar el pedido.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Iniciar Sesión</span>
          </Link>
        </div>
      )}

      {/* Alerta roja de error (ej. 409 stock insuficiente / 404) */}
      {errorMsg && !sessionExpired && (
        <div
          role="alert"
          className="mb-6 bg-red-500/10 border border-red-500/30 text-red-300 rounded-2xl px-5 py-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-sm leading-relaxed">
            <p className="font-bold text-red-300">No pudimos confirmar tu pedido</p>
            <p className="text-red-200/90 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Layout de 2 columnas en escritorio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Columna izquierda: Formulario de envío */}
        <section className="lg:col-span-7 bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600" />
          <h2 className="text-lg font-extrabold uppercase tracking-wider text-white mb-6 flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-yellow-500" />
            <span>Datos de Envío</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="direccion_envio"
                className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-yellow-500/80" />
                <span>Dirección de envío *</span>
              </label>
              <input
                id="direccion_envio"
                type="text"
                required
                disabled={isSubmitting || sessionExpired}
                placeholder="Ej. Calle 45 # 12-34, Apto 502"
                value={direccionEnvio}
                onChange={(e) => setDireccionEnvio(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all outline-none placeholder-neutral-600 disabled:opacity-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="ciudad"
                  className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5"
                >
                  <Building2 className="w-3.5 h-3.5 text-yellow-500/80" />
                  <span>Ciudad *</span>
                </label>
                <input
                  id="ciudad"
                  type="text"
                  required
                  disabled={isSubmitting || sessionExpired}
                  placeholder="Ej. Bogotá"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all outline-none placeholder-neutral-600 disabled:opacity-50"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="telefono"
                  className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-yellow-500/80" />
                  <span>Teléfono de contacto *</span>
                </label>
                <input
                  id="telefono"
                  type="tel"
                  required
                  disabled={isSubmitting || sessionExpired}
                  placeholder="Ej. 300 123 4567"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all outline-none placeholder-neutral-600 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="notas"
                  className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-yellow-500/80" />
                  <span>Notas de entrega (opcional)</span>
                </label>
                <span className="text-[11px] font-mono text-neutral-500">
                  {notas.length}/500
                </span>
              </div>
              <textarea
                id="notas"
                rows={3}
                maxLength={500}
                disabled={isSubmitting || sessionExpired}
                placeholder="Indicaciones para el repartidor, portería, horario preferido..."
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all outline-none placeholder-neutral-600 resize-none disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || sessionExpired}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_25px_rgba(234,179,8,0.25)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Preparando pago seguro...</span>
                </>
              ) : (
                <>
                  <span>Continuar al Pago con Wompi</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-1 text-center">
              <p className="text-[11px] text-neutral-400 flex items-center justify-center gap-1.5 leading-tight">
                <ShieldCheck className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                <span>
                  El pago se procesa de forma segura a través de Wompi con PSE, Nequi, Bancolombia o tarjeta.
                </span>
              </p>
            </div>
          </form>
        </section>

        {/* Columna derecha: Resumen del pedido */}
        <aside className="lg:col-span-5 bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
            <h2 className="text-lg font-extrabold uppercase tracking-wider text-white flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-yellow-500" />
              <span>Resumen del Pedido</span>
            </h2>
            <span className="text-xs font-mono text-neutral-400">
              {totalItems} {totalItems === 1 ? "ítem" : "ítems"}
            </span>
          </div>

          <div className="space-y-3.5 max-h-[420px] overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.varianteId}
                className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-neutral-950/80 border border-neutral-800/80"
              >
                <div className="w-14 h-14 rounded-xl bg-neutral-900 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.imagenUrl ? (
                    <img
                      src={item.imagenUrl}
                      alt={item.nombre}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-6 h-6 text-neutral-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">
                    {item.nombre}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                      {item.etiquetaVariante}
                    </span>
                    <span className="text-xs font-mono text-neutral-400">
                      x{item.cantidad}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold font-mono text-yellow-400">
                    {formatCOP(item.precio * item.cantidad)}
                  </p>
                  <p className="text-[11px] font-mono text-neutral-500 mt-0.5">
                    {formatCOP(item.precio)} c/u
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-neutral-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Subtotal productos</span>
              <span className="font-mono text-neutral-200">{formatCOP(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-neutral-800/70">
              <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                Total a pagar
              </span>
              <span className="text-2xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                {formatCOP(subtotal)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
