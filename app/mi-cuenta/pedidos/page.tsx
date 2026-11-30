"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  Calendar,
  MapPin,
  Phone,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShoppingBag,
  ArrowRight,
  Tag,
  CreditCard,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { formatCOP, formatFechaCO } from "@/lib/format";
import { iniciarPagoWompi, redirigirACheckoutWompi, WompiError } from "@/lib/wompi";

interface PedidoDetalle {
  id?: string;
  variante_id?: string;
  producto_nombre: string;
  sku?: string | null;
  atributos?: Record<string, string | number> | null;
  cantidad: number;
  precio_unitario: number | string;
  subtotal: number | string;
}

interface Pedido {
  id: string;
  estado: string;
  total: number | string;
  direccion_envio: string;
  ciudad: string;
  telefono: string;
  notas?: string | null;
  fecha_creacion?: string;
  created_at?: string;
  detalles?: PedidoDetalle[];
  items?: PedidoDetalle[];
}

const ESTADO_STYLES: Record<string, { label: string; classes: string }> = {
  pendiente: {
    label: "Pendiente",
    classes: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  },
  confirmado: {
    label: "Confirmado",
    classes: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  },
  enviado: {
    label: "Enviado",
    classes: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
  },
  entregado: {
    label: "Entregado",
    classes: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  },
  cancelado: {
    label: "Cancelado",
    classes: "bg-red-500/10 text-red-400 border-red-500/30",
  },
};

function getEstadoBadge(estado?: string) {
  const key = (estado || "pendiente").toLowerCase().trim();
  return (
    ESTADO_STYLES[key] ?? {
      label: estado || "Pendiente",
      classes: "bg-neutral-800 text-neutral-300 border-neutral-700",
    }
  );
}

function getShortId(id: string | number): string {
  const str = String(id);
  return str.length > 8 ? str.slice(0, 8).toUpperCase() : str.toUpperCase();
}

export default function MisPedidosPage() {
  const router = useRouter();

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [nuevoPedidoId, setNuevoPedidoId] = useState<string | null>(null);
  const [pagandoPedidoId, setPagandoPedidoId] = useState<string | null>(null);
  const [wompiAlertMsg, setWompiAlertMsg] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nuevo = params.get("nuevo");
    if (nuevo) {
      setNuevoPedidoId(nuevo);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    const fetchPedidos = async () => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`${API_URL}/pedidos/mios`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("rol");
          router.replace("/login");
          return;
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          setErrorMsg(
            errData?.detail || "No pudimos cargar tu historial de pedidos."
          );
          return;
        }

        const data = await res.json();
        setPedidos(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error cargando pedidos:", err);
        setErrorMsg("Error de conexión al consultar tus pedidos.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPedidos();
  }, [router]);

  const handlePagarConWompi = async (pedidoId: string) => {
    const tok = localStorage.getItem("token");
    if (!tok) {
      router.replace("/login");
      return;
    }
    setWompiAlertMsg(null);
    setPagandoPedidoId(pedidoId);
    try {
      const wompiData = await iniciarPagoWompi(pedidoId, tok);
      redirigirACheckoutWompi(wompiData);
    } catch (err: unknown) {
      const msg =
        err instanceof WompiError
          ? err.detail || err.message
          : "No se pudo iniciar el pago con Wompi. Inténtalo de nuevo.";
      setWompiAlertMsg(msg);
    } finally {
      setPagandoPedidoId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mt-4">
          Cargando tus pedidos...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner superior de confirmación cuando llega ?nuevo=... */}
      {nuevoPedidoId && (
        <div
          role="status"
          className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_10px_30px_rgba(16,185,129,0.08)]"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-emerald-300">
                ¡Pedido confirmado exitosamente!
              </h2>
              <p className="text-xs text-emerald-200/85 mt-1">
                Tu orden{" "}
                <span className="font-mono font-bold text-white">
                  #{getShortId(nuevoPedidoId)}
                </span>{" "}
                fue registrada y ya está disponible en tu historial.
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:text-white transition-colors shrink-0"
          >
            <span>Seguir comprando</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Error */}
      {errorMsg && (
        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 flex items-start gap-3 text-red-300"
        >
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Error al cargar pedidos
            </h2>
            <p className="text-xs text-red-200/80 mt-1">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Alerta Wompi */}
      {wompiAlertMsg && (
        <div
          role="alert"
          className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex items-start gap-3 text-amber-300"
        >
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-bold uppercase tracking-wide">
              No se pudo iniciar el pago con Wompi
            </h2>
            <p className="text-xs text-amber-200/80 mt-1 break-words">{wompiAlertMsg}</p>
          </div>
          <button
            onClick={() => setWompiAlertMsg(null)}
            className="shrink-0 text-amber-400/60 hover:text-amber-300 transition-colors text-lg leading-none"
            aria-label="Cerrar alerta"
          >
            ×
          </button>
        </div>
      )}

      {/* Estado vacío */}
      {!errorMsg && pedidos.length === 0 ? (
        <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-10 md:p-14 text-center space-y-5">
          <div className="w-20 h-20 mx-auto rounded-full bg-neutral-950 border border-neutral-800 flex items-center justify-center text-neutral-500">
            <ShoppingBag className="w-9 h-9" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-xl font-black uppercase tracking-tight text-white">
              Aún no tienes pedidos
            </h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Cuando realices tu primera compra en CombatEvolution, aquí podrás seguir el estado y el detalle de cada envío.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.2)] transition-all"
          >
            <span>Explorar la Tienda</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        /* Lista de tarjetas de pedidos */
        <div className="space-y-5">
          {pedidos.map((pedido) => {
            const badge = getEstadoBadge(pedido.estado);
            const detalles = pedido.detalles ?? pedido.items ?? [];
            const isHighlighted =
              nuevoPedidoId !== null && String(pedido.id) === String(nuevoPedidoId);
            const fecha = formatFechaCO(pedido.fecha_creacion ?? pedido.created_at);

            return (
              <article
                key={pedido.id}
                className={`bg-neutral-900/40 border rounded-3xl p-6 md:p-7 transition-all ${
                  isHighlighted
                    ? "border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.08)]"
                    : "border-neutral-800"
                }`}
              >
                {/* Cabecera del pedido */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-800/80">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-black font-mono text-white tracking-wider">
                          Pedido #{getShortId(pedido.id)}
                        </h3>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                        <span>{fecha}</span>
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right flex flex-col items-end gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                        Total del Pedido
                      </p>
                      <p className="text-xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                        {formatCOP(Number(pedido.total))}
                      </p>
                    </div>
                    {pedido.estado === "pendiente" && (
                      <button
                        onClick={() => handlePagarConWompi(pedido.id)}
                        disabled={pagandoPedidoId === pedido.id}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-[11px] uppercase tracking-wider shadow-[0_4px_15px_rgba(234,179,8,0.2)] transition-all disabled:opacity-50 disabled:pointer-events-none"
                      >
                        {pagandoPedidoId === pedido.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Iniciando...</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Pagar con Wompi</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Datos de envío y notas */}
                <div className="py-4 border-b border-neutral-800/60 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="flex items-start gap-2 text-neutral-300">
                    <MapPin className="w-4 h-4 text-yellow-500/80 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-neutral-500 font-semibold uppercase tracking-wider block text-[10px]">
                        Dirección de envío
                      </span>
                      <span>
                        {pedido.direccion_envio} — {pedido.ciudad}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-neutral-300">
                    <Phone className="w-4 h-4 text-yellow-500/80 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-neutral-500 font-semibold uppercase tracking-wider block text-[10px]">
                        Teléfono de contacto
                      </span>
                      <span className="font-mono">{pedido.telefono}</span>
                    </div>
                  </div>

                  {pedido.notas && pedido.notas.trim() && (
                    <div className="md:col-span-2 flex items-start gap-2 text-neutral-300 bg-neutral-950/60 border border-neutral-800/70 rounded-xl px-3.5 py-2.5">
                      <FileText className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-neutral-500 font-semibold uppercase tracking-wider block text-[10px]">
                          Notas
                        </span>
                        <p className="text-neutral-300 mt-0.5">{pedido.notas}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Desglose de ítems */}
                <div className="pt-4 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Productos incluidos ({detalles.length})
                  </p>
                  <div className="space-y-2">
                    {detalles.map((detalle, idx) => {
                      const atributosEntries = detalle.atributos
                        ? Object.entries(detalle.atributos).filter(
                            ([, v]) => v !== null && v !== undefined && String(v).trim() !== ""
                          )
                        : [];

                      return (
                        <div
                          key={detalle.id ?? `${pedido.id}-${idx}`}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-neutral-950/70 border border-neutral-800/70"
                        >
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-bold text-white">
                              {detalle.producto_nombre}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              {detalle.sku && (
                                <span className="font-mono text-neutral-400 bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded">
                                  SKU: {detalle.sku}
                                </span>
                              )}
                              {atributosEntries.map(([attrKey, attrVal]) => (
                                <span
                                  key={attrKey}
                                  className="inline-flex items-center gap-1 font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                                >
                                  <Tag className="w-3 h-3" />
                                  <span>
                                    {attrKey}: {String(attrVal)}
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 shrink-0 font-mono">
                            <span className="text-xs text-neutral-400">
                              {detalle.cantidad} x {formatCOP(Number(detalle.precio_unitario))}
                            </span>
                            <span className="text-sm font-extrabold text-yellow-400">
                              {formatCOP(Number(detalle.subtotal))}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
