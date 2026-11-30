"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  AlertCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  FileText,
  DollarSign,
  TrendingUp,
  Tag,
  CreditCard,
  User,
  Mail,
  Loader2,
  Calendar,
  AlertTriangle,
  X,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { formatCOP, formatFechaCO } from "@/lib/format";

export interface PedidoDetalle {
  id?: string;
  producto_id?: string;
  variante_id?: string;
  producto_nombre: string;
  sku?: string | null;
  atributos?: Record<string, any> | null;
  atributos_variante?: Record<string, any> | null;
  cantidad: number;
  precio_unitario: number | string;
  subtotal: number | string;
}

export interface Pedido {
  id: string;
  usuario_id?: string;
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
  // Campos opcionales si vienen del backend o relaciones
  destinatario?: string;
  nombre_destinatario?: string;
  usuario_nombre?: string;
  usuario_email?: string;
  email?: string;
  referencia_pago?: string;
  referencia?: string;
}

const ESTADOS_CONFIG: Record<
  string,
  { label: string; badgeClasses: string; dotClass: string; icon: any }
> = {
  pendiente: {
    label: "Pendiente",
    badgeClasses: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    dotClass: "bg-amber-400",
    icon: Clock,
  },
  confirmado: {
    label: "Confirmado",
    badgeClasses: "bg-green-500/10 text-green-400 border-green-500/30",
    dotClass: "bg-green-400",
    icon: CheckCircle2,
  },
  enviado: {
    label: "Enviado",
    badgeClasses: "bg-sky-500/10 text-sky-400 border-sky-500/30",
    dotClass: "bg-sky-400",
    icon: Truck,
  },
  entregado: {
    label: "Entregado",
    badgeClasses: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-400",
    icon: CheckCircle,
  },
  cancelado: {
    label: "Cancelado",
    badgeClasses: "bg-red-500/10 text-red-400 border-red-500/30",
    dotClass: "bg-red-400",
    icon: XCircle,
  },
};

const ESTADOS_LISTA = [
  "pendiente",
  "confirmado",
  "enviado",
  "entregado",
  "cancelado",
] as const;

function getEstadoConfig(estado?: string) {
  const key = (estado || "pendiente").toLowerCase().trim();
  return (
    ESTADOS_CONFIG[key] ?? {
      label: estado || "Desconocido",
      badgeClasses: "bg-neutral-800 text-neutral-300 border-neutral-700",
      dotClass: "bg-neutral-400",
      icon: Clock,
    }
  );
}

function getShortId(id: string | number): string {
  const str = String(id);
  return str.length > 8 ? str.slice(0, 8).toUpperCase() : str.toUpperCase();
}

export default function AdminPedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAuthError, setIsAuthError] = useState<boolean>(false);

  // Filtros y búsqueda
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");
  const [busqueda, setBusqueda] = useState<string>("");

  // Control de estado de edición individual por pedido
  const [selectedEstados, setSelectedEstados] = useState<Record<string, string>>({});
  const [actualizandoId, setActualizandoId] = useState<string | null>(null);

  // Acordeón de detalles expandidos
  const [expandedPedidos, setExpandedPedidos] = useState<Record<string, boolean>>({});

  // Feedback de copiado y notificaciones
  const [copiadoId, setCopiadoId] = useState<string | null>(null);
  const [toastSuccess, setToastSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchPedidos = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setIsAuthError(false);
    setActionError(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setIsAuthError(true);
      setIsLoading(false);
      return;
    }

    try {
      // Solicitar los pedidos con límite de 100 para administración
      const res = await fetch(`${API_URL}/pedidos?limit=100`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        setIsAuthError(true);
        setErrorMsg("No cuentas con permisos suficientes o tu sesión ha expirado.");
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        const detail = errData?.detail || `Error del servidor (${res.status} ${res.statusText})`;
        setErrorMsg(detail);
        return;
      }

      const data = await res.json();
      setPedidos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error al cargar pedidos:", err);
      setErrorMsg("Error de red o conexión al servidor al consultar pedidos.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  // Notificación de éxito con auto-ocultado a los 4 segundos
  useEffect(() => {
    if (!toastSuccess) return;
    const timer = setTimeout(() => {
      setToastSuccess(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toastSuccess]);

  // Actualizar estado mediante PATCH /pedidos/{id}/estado
  const handleGuardarEstado = async (pedido: Pedido) => {
    const pedidoId = pedido.id;
    const nuevoEstado = selectedEstados[pedidoId] || pedido.estado;

    if (nuevoEstado === pedido.estado) return;

    if (nuevoEstado === "cancelado") {
      const confirmacion = window.confirm(
        `¿Estás seguro de que deseas marcar el pedido #${getShortId(pedidoId)} como CANCELADO? Esta acción registrará la anulación del pedido.`
      );
      if (!confirmacion) return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setIsAuthError(true);
      return;
    }

    setActualizandoId(pedidoId);
    setActionError(null);

    try {
      const res = await fetch(`${API_URL}/pedidos/${pedidoId}/estado`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const detail =
          data?.detail || "No fue posible actualizar el estado del pedido.";
        setActionError(`Error al actualizar pedido #${getShortId(pedidoId)}: ${detail}`);
        return;
      }

      // Actualizar el pedido en memoria
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? { ...p, ...data, estado: nuevoEstado } : p))
      );

      // Limpiar selección temporal
      setSelectedEstados((prev) => {
        const next = { ...prev };
        delete next[pedidoId];
        return next;
      });

      setToastSuccess(
        `Estado del pedido #${getShortId(pedidoId)} actualizado a "${getEstadoConfig(nuevoEstado).label}" correctamente.`
      );
    } catch (err) {
      console.error("Error en PATCH pedido estado:", err);
      setActionError("Error de red al intentar actualizar el estado del pedido.");
    } finally {
      setActualizandoId(null);
    }
  };

  // Copiar UUID al portapapeles
  const handleCopiarUUID = (uuid: string) => {
    navigator.clipboard.writeText(uuid);
    setCopiadoId(uuid);
    setTimeout(() => {
      setCopiadoId(null);
    }, 2000);
  };

  // Toggle acordeón
  const toggleDetalle = (pedidoId: string) => {
    setExpandedPedidos((prev) => ({
      ...prev,
      [pedidoId]: !prev[pedidoId],
    }));
  };

  // Métricas KPI
  const kpis = useMemo(() => {
    const totalRegistrados = pedidos.length;
    const pendientesPago = pedidos.filter(
      (p) => p.estado?.toLowerCase() === "pendiente"
    ).length;
    const porDespachar = pedidos.filter(
      (p) => p.estado?.toLowerCase() === "confirmado"
    ).length;
    const ingresosValidos = pedidos
      .filter((p) =>
        ["confirmado", "enviado", "entregado"].includes(p.estado?.toLowerCase())
      )
      .reduce((sum, p) => sum + Number(p.total || 0), 0);

    return {
      totalRegistrados,
      pendientesPago,
      porDespachar,
      ingresosValidos,
    };
  }, [pedidos]);

  // Conteos por estado para pastillas
  const conteosPorEstado = useMemo(() => {
    const counts: Record<string, number> = {
      todos: pedidos.length,
      pendiente: 0,
      confirmado: 0,
      enviado: 0,
      entregado: 0,
      cancelado: 0,
    };
    for (const p of pedidos) {
      const est = (p.estado || "pendiente").toLowerCase();
      if (counts[est] !== undefined) {
        counts[est] += 1;
      }
    }
    return counts;
  }, [pedidos]);

  // Filtrado reactivo en tiempo real
  const pedidosFiltrados = useMemo(() => {
    const query = busqueda.toLowerCase().trim();

    return pedidos.filter((p) => {
      // Filtro por estado
      if (filtroEstado !== "todos" && p.estado?.toLowerCase() !== filtroEstado) {
        return false;
      }

      // Filtro por texto
      if (!query) return true;

      const camposABuscar = [
        p.id,
        p.ciudad,
        p.telefono,
        p.direccion_envio,
        p.destinatario,
        p.nombre_destinatario,
        p.usuario_nombre,
        p.usuario_email,
        p.email,
        p.referencia_pago,
        p.referencia,
        p.notas,
      ];

      return camposABuscar.some(
        (campo) => campo && String(campo).toLowerCase().includes(query)
      );
    });
  }, [pedidos, filtroEstado, busqueda]);

  return (
    <main className="flex-grow flex flex-col font-sans pb-20 bg-neutral-950 text-neutral-100">
      <section className="relative z-10 py-10 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-8">
        {/* Encabezado Principal */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-neutral-900 pb-6 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-[10px] font-bold tracking-widest uppercase mb-2 font-mono">
              Panel Administrativo
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white uppercase font-display">
              Gestión de{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                Pedidos
              </span>
            </h1>
            <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
              Supervisa las órdenes de compra de los clientes, despacha envíos y actualiza el ciclo de vida de cada pedido en tiempo real.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={fetchPedidos}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-800 text-neutral-300 hover:text-white text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-sm"
              title="Refrescar lista de pedidos"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-yellow-500 ${
                  isLoading ? "animate-spin" : ""
                }`}
              />
              <span>Actualizar</span>
            </button>
          </div>
        </div>

        {/* Notificación de Éxito Flotante / Superior */}
        {toastSuccess && (
          <div
            role="status"
            className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between gap-3 text-emerald-300 shadow-[0_10px_30px_rgba(16,185,129,0.1)] animate-in fade-in slide-in-from-top-2 duration-300"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-xs font-bold">{toastSuccess}</p>
            </div>
            <button
              onClick={() => setToastSuccess(null)}
              className="text-emerald-400 hover:text-emerald-200 transition-colors p-1"
              aria-label="Cerrar notificación"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Alerta de Error de Acción (sin romper la tabla) */}
        {actionError && (
          <div
            role="alert"
            className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-start justify-between gap-3 text-red-300 shadow-[0_10px_30px_rgba(239,68,68,0.1)]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide">
                  No se pudo completar la operación
                </p>
                <p className="text-xs text-red-200/80 mt-0.5">{actionError}</p>
              </div>
            </div>
            <button
              onClick={() => setActionError(null)}
              className="text-red-400 hover:text-red-200 transition-colors p-1"
              aria-label="Cerrar alerta"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Alerta de Error de Autenticación (401 / 403) */}
        {isAuthError && (
          <div
            role="alert"
            className="bg-amber-500/10 border border-amber-500/30 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-[0_10px_30px_rgba(245,158,11,0.08)]"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-bold text-white uppercase tracking-tight">
                Acceso no autorizado o sesión vencida
              </h2>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Debes iniciar sesión con una cuenta de Administrador o Vendedor para consultar el registro de pedidos.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-350 hover:to-amber-450 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_4px_15px_rgba(234,179,8,0.2)] transition-all"
            >
              Iniciar Sesión
            </Link>
          </div>
        )}

        {/* Error General Descartable */}
        {!isAuthError && errorMsg && (
          <div
            role="alert"
            className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 flex items-start justify-between gap-4 text-red-300"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide">
                  Error al cargar pedidos
                </h3>
                <p className="text-xs text-red-200/80 mt-1">{errorMsg}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={fetchPedidos}
                className="text-xs font-bold uppercase tracking-wider bg-red-500/20 hover:bg-red-500/30 text-red-200 px-3 py-1.5 rounded-lg transition-colors"
              >
                Reintentar
              </button>
              <button
                onClick={() => setErrorMsg(null)}
                className="text-red-400 hover:text-white p-1"
                aria-label="Cerrar error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tarjetas KPI Superiores (4 métricas compactas) */}
        <section aria-label="Métricas de pedidos" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Total Pedidos */}
          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:border-neutral-700 transition-colors">
            <div className="flex items-center justify-between text-neutral-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Total Registrados
              </span>
              <div className="w-8 h-8 rounded-lg bg-neutral-800/80 border border-neutral-700 flex items-center justify-center text-neutral-300">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                {kpis.totalRegistrados}
              </span>
              <span className="text-[11px] font-medium text-neutral-500">
                pedidos
              </span>
            </div>
          </div>

          {/* KPI 2: Pendientes de Pago */}
          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:border-amber-500/30 transition-colors">
            <div className="flex items-center justify-between text-neutral-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/90">
                Pendientes de Pago
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black font-mono text-amber-400">
                {kpis.pendientesPago}
              </span>
              <span className="text-[11px] font-medium text-neutral-500">
                por verificar
              </span>
            </div>
          </div>

          {/* KPI 3: Por Despachar */}
          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:border-green-500/30 transition-colors">
            <div className="flex items-center justify-between text-neutral-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-green-400/90">
                Por Despachar
              </span>
              <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                <Truck className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black font-mono text-green-400">
                {kpis.porDespachar}
              </span>
              <span className="text-[11px] font-medium text-neutral-500">
                confirmados
              </span>
            </div>
          </div>

          {/* KPI 4: Ingresos Válidos */}
          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:border-yellow-500/30 transition-colors">
            <div className="flex items-center justify-between text-neutral-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-400/90">
                Ingresos Válidos
              </span>
              <div className="w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                {formatCOP(kpis.ingresosValidos)}
              </span>
              <p className="text-[10px] text-neutral-500 mt-0.5">
                Confirmados, enviados y entregados
              </p>
            </div>
          </div>
        </section>

        {/* Filtros por Estado y Buscador en Tiempo Real */}
        <section aria-label="Filtros y búsqueda" className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Pastillas de filtro por estado */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setFiltroEstado("todos")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                  filtroEstado === "todos"
                    ? "bg-yellow-500 text-neutral-950 border-yellow-400 shadow-[0_2px_10px_rgba(234,179,8,0.2)]"
                    : "bg-neutral-900/60 text-neutral-400 border-neutral-800 hover:text-white hover:border-neutral-700"
                }`}
              >
                Todos ({conteosPorEstado.todos})
              </button>

              {ESTADOS_LISTA.map((est) => {
                const conf = getEstadoConfig(est);
                const isSelected = filtroEstado === est;
                const count = conteosPorEstado[est] || 0;
                return (
                  <button
                    key={est}
                    onClick={() => setFiltroEstado(est)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                      isSelected
                        ? `${conf.badgeClasses} shadow-sm font-black`
                        : "bg-neutral-900/60 text-neutral-400 border-neutral-800 hover:text-white hover:border-neutral-700"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${conf.dotClass}`} />
                    <span>{conf.label}</span>
                    <span className="text-[10px] opacity-75 font-mono">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Buscador en Tiempo Real */}
            <div className="relative w-full lg:w-80 shrink-0">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por ID, nombre, ciudad, tel..."
                className="w-full bg-neutral-900/60 border border-neutral-800 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/30 transition-all font-sans"
              />
              {busqueda && (
                <button
                  onClick={() => setBusqueda("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Estado de Carga (Spinner) */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4 bg-neutral-900/20 border border-neutral-850 rounded-3xl">
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border-2 border-yellow-500 border-t-transparent animate-spin duration-700" />
              <ShoppingBag className="w-5 h-5 text-yellow-500/80 absolute" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-300 font-mono">
                Cargando historial de pedidos...
              </p>
              <p className="text-[11px] text-neutral-500">
                Sincronizando información de órdenes con el servidor
              </p>
            </div>
          </div>
        ) : pedidosFiltrados.length === 0 ? (
          /* Estado Vacío */
          <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-12 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-neutral-950 border border-neutral-800 flex items-center justify-center text-neutral-500">
              <Package className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="text-lg font-bold uppercase tracking-tight text-white">
                No se encontraron pedidos
              </h2>
              <p className="text-xs text-neutral-400 leading-relaxed">
                {busqueda || filtroEstado !== "todos"
                  ? "No hay pedidos que coincidan con los filtros o el término de búsqueda actual. Intenta cambiar de filtro o limpiar la barra de búsqueda."
                  : "Aún no se han registrado pedidos en el sistema."}
              </p>
            </div>
            {(busqueda || filtroEstado !== "todos") && (
              <button
                onClick={() => {
                  setBusqueda("");
                  setFiltroEstado("todos");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold uppercase tracking-wider text-neutral-200 transition-colors"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          /* Listado de Pedidos con Detalle Desplegable */
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
              <span>
                Mostrando <strong className="text-white font-mono">{pedidosFiltrados.length}</strong>{" "}
                {pedidosFiltrados.length === 1 ? "pedido" : "pedidos"}
              </span>
              {(busqueda || filtroEstado !== "todos") && (
                <span className="text-[11px] text-yellow-500/80">
                  Filtro activo: {filtroEstado !== "todos" ? getEstadoConfig(filtroEstado).label : "Todos"}
                  {busqueda ? ` • "${busqueda}"` : ""}
                </span>
              )}
            </div>

            {pedidosFiltrados.map((pedido) => {
              const currentEstado = pedido.estado?.toLowerCase() || "pendiente";
              const badge = getEstadoConfig(currentEstado);
              const BadgeIcon = badge.icon;
              const detalles = pedido.detalles ?? pedido.items ?? [];
              const isExpanded = !!expandedPedidos[pedido.id];
              const fecha = formatFechaCO(pedido.fecha_creacion ?? pedido.created_at);
              const selectedEstado = selectedEstados[pedido.id] ?? currentEstado;
              const isModified = selectedEstado !== currentEstado;
              const isUpdating = actualizandoId === pedido.id;
              const isCopied = copiadoId === pedido.id;

              const destinatarioNombre =
                pedido.destinatario ||
                pedido.nombre_destinatario ||
                pedido.usuario_nombre ||
                "Cliente";

              return (
                <article
                  key={pedido.id}
                  className="bg-neutral-900/50 border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700/80 transition-all shadow-sm"
                >
                  {/* Fila Principal / Cabecera de la Tarjeta */}
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Lado Izquierdo: ID, Fecha, Badge */}
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 shrink-0">
                          <Package className="w-5 h-5" />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-black font-mono text-white tracking-wider">
                              Pedido #{getShortId(pedido.id)}
                            </h2>

                            {/* Botón copiar UUID completo */}
                            <button
                              type="button"
                              onClick={() => handleCopiarUUID(pedido.id)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-950 border border-neutral-800 hover:border-yellow-500/40 text-[10px] text-neutral-400 hover:text-yellow-400 transition-colors font-mono cursor-pointer"
                              title="Copiar UUID completo"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>UUID</span>
                                </>
                              )}
                            </button>

                            {/* Badge de Estado */}
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${badge.badgeClasses}`}
                            >
                              <BadgeIcon className="w-3 h-3" />
                              <span>{badge.label}</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-1">
                            <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                            <span>{fecha}</span>
                          </div>
                        </div>
                      </div>

                      {/* Lado Derecho: Total e Interacción de Estado */}
                      <div className="flex flex-wrap items-center lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-neutral-800/60">
                        {/* Total */}
                        <div className="text-left lg:text-right">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                            Total Pedido
                          </span>
                          <span className="text-lg sm:text-xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                            {formatCOP(Number(pedido.total))}
                          </span>
                        </div>

                        {/* Control de Cambio de Estado */}
                        <div className="flex items-center gap-2 bg-neutral-950/70 border border-neutral-800 rounded-xl p-1.5">
                          <label htmlFor={`estado-${pedido.id}`} className="sr-only">
                            Cambiar estado del pedido
                          </label>
                          <select
                            id={`estado-${pedido.id}`}
                            value={selectedEstado}
                            disabled={isUpdating}
                            onChange={(e) =>
                              setSelectedEstados((prev) => ({
                                ...prev,
                                [pedido.id]: e.target.value,
                              }))
                            }
                            className="bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-yellow-500 font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmado">Confirmado</option>
                            <option value="enviado">Enviado</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => handleGuardarEstado(pedido)}
                            disabled={!isModified || isUpdating}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-350 hover:to-amber-450 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_2px_10px_rgba(234,179,8,0.2)] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                            title={isModified ? "Guardar nuevo estado" : "Selecciona un estado distinto"}
                          >
                            {isUpdating ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Guardando...</span>
                              </>
                            ) : (
                              <span>Guardar</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Resumen de Envío y Contacto */}
                    <div className="pt-3 border-t border-neutral-800/60 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                      {/* Destinatario */}
                      <div className="flex items-start gap-2 text-neutral-300">
                        <User className="w-4 h-4 text-yellow-500/80 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-neutral-500 font-semibold uppercase tracking-wider block text-[10px]">
                            Destinatario
                          </span>
                          <span className="truncate block font-medium">
                            {destinatarioNombre}
                          </span>
                          {(pedido.usuario_email || pedido.email) && (
                            <span className="text-[11px] text-neutral-400 truncate block">
                              {pedido.usuario_email || pedido.email}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Dirección y Ciudad */}
                      <div className="flex items-start gap-2 text-neutral-300">
                        <MapPin className="w-4 h-4 text-yellow-500/80 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-neutral-500 font-semibold uppercase tracking-wider block text-[10px]">
                            Envío / Destino
                          </span>
                          <span className="font-medium">
                            {pedido.direccion_envio}
                          </span>
                          <span className="block text-neutral-400 font-mono text-[11px]">
                            {pedido.ciudad}
                          </span>
                        </div>
                      </div>

                      {/* Teléfono y Referencia */}
                      <div className="flex items-start gap-2 text-neutral-300">
                        <Phone className="w-4 h-4 text-yellow-500/80 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-neutral-500 font-semibold uppercase tracking-wider block text-[10px]">
                            Teléfono de Contacto
                          </span>
                          <span className="font-mono font-medium">{pedido.telefono}</span>
                          {(pedido.referencia_pago || pedido.referencia) && (
                            <span className="block text-[10px] text-neutral-500 font-mono truncate">
                              Ref: {pedido.referencia_pago || pedido.referencia}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Botón para Desplegar / Colapsar Detalle */}
                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleDetalle(pedido.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-yellow-400 hover:text-yellow-300 transition-colors py-1 cursor-pointer"
                      >
                        <span>
                          {isExpanded ? "Ocultar detalle" : `Ver detalle (${detalles.length} productos)`}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      {pedido.notas && !isExpanded && (
                        <span className="text-[11px] text-neutral-500 italic truncate max-w-xs hidden sm:inline">
                          Nota: {pedido.notas}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Detalle Desplegable */}
                  {isExpanded && (
                    <div className="border-t border-neutral-800 bg-neutral-950/60 p-5 sm:p-6 space-y-4 animate-in fade-in duration-200">
                      {/* Notas de Envío */}
                      {pedido.notas && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-300">
                          <FileText className="w-4 h-4 text-yellow-500/80 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                              Notas de Entrega del Cliente
                            </span>
                            <p className="mt-0.5 text-neutral-200">{pedido.notas}</p>
                          </div>
                        </div>
                      )}

                      {/* Datos de Pago / Referencia si existen */}
                      {(pedido.referencia_pago || pedido.referencia) && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-neutral-900/40 border border-neutral-800 text-xs">
                          <CreditCard className="w-4 h-4 text-neutral-400 shrink-0" />
                          <span className="text-neutral-400">Referencia de Pago:</span>
                          <span className="font-mono text-white font-bold">
                            {pedido.referencia_pago || pedido.referencia}
                          </span>
                        </div>
                      )}

                      {/* Desglose de Productos */}
                      <div className="space-y-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block">
                          Productos Incluidos en la Orden ({detalles.length})
                        </span>

                        {detalles.length === 0 ? (
                          <p className="text-xs text-neutral-500 italic py-2">
                            No se encontraron detalles para este pedido.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {detalles.map((detalle, idx) => {
                              const attrs =
                                detalle.atributos_variante || detalle.atributos || {};
                              const attrEntries = Object.entries(attrs).filter(
                                ([, v]) => v !== null && v !== undefined && String(v).trim() !== ""
                              );

                              return (
                                <div
                                  key={detalle.id ?? `${pedido.id}-item-${idx}`}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-neutral-900/70 border border-neutral-800/80"
                                >
                                  {/* Info del Producto */}
                                  <div className="space-y-1 min-w-0">
                                    <p className="text-xs sm:text-sm font-bold text-white">
                                      {detalle.producto_nombre}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2 text-[10px]">
                                      {detalle.sku && (
                                        <span className="font-mono text-neutral-400 bg-neutral-950 border border-neutral-800 px-2 py-0.5 rounded">
                                          SKU: {detalle.sku}
                                        </span>
                                      )}
                                      {attrEntries.map(([k, v]) => (
                                        <span
                                          key={k}
                                          className="inline-flex items-center gap-1 font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                                        >
                                          <Tag className="w-2.5 h-2.5" />
                                          <span>
                                            {k}: {String(v)}
                                          </span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Cantidad y Subtotal */}
                                  <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 shrink-0 font-mono">
                                    <span className="text-xs text-neutral-400">
                                      {detalle.cantidad} x {formatCOP(Number(detalle.precio_unitario))}
                                    </span>
                                    <span className="text-xs sm:text-sm font-black text-yellow-400">
                                      {formatCOP(Number(detalle.subtotal))}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}