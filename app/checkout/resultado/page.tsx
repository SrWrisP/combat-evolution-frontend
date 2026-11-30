"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  RefreshCw,
  ShoppingBag,
  ArrowLeft,
  CreditCard,
  Hash,
  LogIn,
  XCircle,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import { formatCOP } from "@/lib/format";
import type { PagoVerificacion } from "@/lib/wompi";

type UIEstado =
  | { type: "loading_params" }
  | { type: "no_id" }
  | { type: "no_token" }
  | { type: "verifying" }
  | { type: "success"; data: PagoVerificacion }
  | { type: "error"; code: number; msg: string };

export default function ResultadoPagoPage() {
  const [transaccionId, setTransaccionId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [estado, setEstado] = useState<UIEstado>({ type: "loading_params" });

  // Lee params del cliente para evitar Suspense requirement de useSearchParams
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const storedToken = localStorage.getItem("token");

    setTransaccionId(id);
    setToken(storedToken);

    if (!id) {
      setEstado({ type: "no_id" });
    } else if (!storedToken) {
      setEstado({ type: "no_token" });
    } else {
      setEstado({ type: "verifying" });
    }
  }, []);

  const verificar = useCallback(async (id: string, tok: string) => {
    setEstado({ type: "verifying" });
    try {
      const res = await fetch(`${API_URL}/pagos/wompi/verificar/${id}`, {
        headers: { Authorization: `Bearer ${tok}` },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("rol");
        setEstado({ type: "error", code: 401, msg: "Tu sesión expiró. Inicia sesión para consultar el estado del pago." });
        return;
      }

      if (res.status === 403 || res.status === 404) {
        const data = await res.json().catch(() => null);
        setEstado({
          type: "error",
          code: res.status,
          msg: data?.detail || (res.status === 404 ? "Transacción no encontrada." : "No tienes permiso para consultar esta transacción."),
        });
        return;
      }

      if (res.status === 502 || !res.ok) {
        const data = await res.json().catch(() => null);
        setEstado({
          type: "error",
          code: res.status,
          msg: data?.detail || `Error al consultar el pago (HTTP ${res.status}).`,
        });
        return;
      }

      const data: PagoVerificacion = await res.json();
      setEstado({ type: "success", data });
    } catch {
      setEstado({ type: "error", code: 0, msg: "Error de conexión al verificar el pago. Verifica tu red e inténtalo de nuevo." });
    }
  }, []);

  // Dispara la verificación cuando tengamos id y token listos
  useEffect(() => {
    if (transaccionId && token) {
      verificar(transaccionId, token);
    }
  }, [transaccionId, token, verificar]);

  // ── Render: cargando parámetros ───────────────────────────────────────────
  if (estado.type === "loading_params" || estado.type === "verifying") {
    return (
      <main className="flex-grow flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
        <Loader2 className="w-10 h-10 text-yellow-500 animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mt-5">
          {estado.type === "loading_params" ? "Iniciando..." : "Verificando estado del pago..."}
        </p>
      </main>
    );
  }

  // ── Render: sin ID en URL ─────────────────────────────────────────────────
  if (estado.type === "no_id") {
    return (
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
        <Card>
          <IconBox color="amber">
            <AlertCircle className="w-8 h-8" />
          </IconBox>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white">
            Resultado no disponible
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            No se encontró el identificador de la transacción en la URL. Es posible que hayas llegado aquí directamente.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
            <Link href="/mi-cuenta/pedidos" className={btnGold}>
              <ShoppingBag className="w-4 h-4" />
              <span>Ver mis pedidos</span>
            </Link>
            <Link href="/" className={btnOutline}>
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a la tienda</span>
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  // ── Render: sin token ─────────────────────────────────────────────────────
  if (estado.type === "no_token") {
    return (
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
        <Card>
          <IconBox color="yellow">
            <LogIn className="w-8 h-8" />
          </IconBox>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white">
            Inicia sesión para ver el estado
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Para consultar el resultado de tu pago necesitas estar autenticado.
          </p>
          <Link href="/login" className={`${btnGold} w-full justify-center`}>
            <LogIn className="w-4 h-4" />
            <span>Iniciar Sesión</span>
          </Link>
        </Card>
      </main>
    );
  }

  // ── Render: error HTTP ────────────────────────────────────────────────────
  if (estado.type === "error") {
    const is401 = estado.code === 401;
    return (
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
        <Card>
          <IconBox color="red">
            <AlertCircle className="w-8 h-8" />
          </IconBox>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white">
            Error al verificar el pago
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed">{estado.msg}</p>
          {!is401 && transaccionId && token && (
            <button
              onClick={() => verificar(transaccionId, token)}
              className={`${btnGold} w-full justify-center`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reintentar</span>
            </button>
          )}
          {is401 && (
            <Link href="/login" className={`${btnGold} w-full justify-center`}>
              <LogIn className="w-4 h-4" />
              <span>Iniciar Sesión</span>
            </Link>
          )}
          <Link href="/mi-cuenta/pedidos" className={`${btnOutline} w-full justify-center`}>
            <span>Ver mis pedidos</span>
          </Link>
        </Card>
      </main>
    );
  }

  // ── Render: resultado exitoso ─────────────────────────────────────────────
  const { data } = estado;
  const estadoPago = (data.estado_pago || "").toUpperCase();

  if (estadoPago === "APPROVED") {
    return (
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
        <Card>
          <IconBox color="green">
            <CheckCircle2 className="w-8 h-8" />
          </IconBox>
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-block mb-2">
              Pago Aprobado
            </span>
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">
              ¡Pago Aprobado!
            </h1>
            <p className="text-sm text-neutral-400 mt-1 leading-relaxed">
              Tu compra fue procesada exitosamente. Pronto recibirás la confirmación de tu pedido.
            </p>
          </div>

          <dl className="w-full space-y-3 text-left">
            <InfoRow icon={<Hash className="w-4 h-4 text-yellow-500" />} label="Referencia de pago" value={data.referencia} mono />
            {data.wompi_transaccion_id && (
              <InfoRow icon={<Hash className="w-4 h-4 text-yellow-500" />} label="ID Transacción Wompi" value={data.wompi_transaccion_id} mono />
            )}
            {data.metodo_pago && (
              <InfoRow icon={<CreditCard className="w-4 h-4 text-yellow-500" />} label="Método de pago" value={data.metodo_pago} />
            )}
            <InfoRow
              icon={<ShoppingBag className="w-4 h-4 text-yellow-500" />}
              label="Total pagado"
              value={formatCOP(Number(data.total))}
              highlight
            />
          </dl>

          <Link href="/mi-cuenta/pedidos" className={`${btnGold} w-full justify-center`}>
            <ShoppingBag className="w-4 h-4" />
            <span>Ver mis pedidos</span>
          </Link>
        </Card>
      </main>
    );
  }

  if (estadoPago === "PENDING") {
    return (
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
        <Card>
          <IconBox color="amber">
            <Clock className="w-8 h-8" />
          </IconBox>
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-block mb-2">
              En Verificación
            </span>
            <h1 className="text-2xl font-black uppercase tracking-tight text-white">
              Pago en Verificación
            </h1>
            <p className="text-sm text-neutral-400 mt-1 leading-relaxed">
              El banco o Wompi están procesando tu transacción. Esto puede tomar unos minutos. No es necesario volver a pagar.
            </p>
          </div>

          <dl className="w-full space-y-3 text-left">
            <InfoRow icon={<Hash className="w-4 h-4 text-yellow-500" />} label="Referencia" value={data.referencia} mono />
          </dl>

          {transaccionId && token && (
            <button
              onClick={() => verificar(transaccionId, token)}
              className={`${btnGold} w-full justify-center`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Volver a verificar estado</span>
            </button>
          )}
          <Link href="/mi-cuenta/pedidos" className={`${btnOutline} w-full justify-center`}>
            <span>Ver mis pedidos</span>
          </Link>
        </Card>
      </main>
    );
  }

  // DECLINED, VOIDED, ERROR u otro estado fallido
  return (
    <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 text-center">
      <Card>
        <IconBox color="red">
          <XCircle className="w-8 h-8" />
        </IconBox>
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-red-500/10 text-red-400 border border-red-500/20 inline-block mb-2">
            {estadoPago || "Error"}
          </span>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white">
            Pago No Completado
          </h1>
          <p className="text-sm text-neutral-400 mt-1 leading-relaxed">
            El pago fue rechazado o cancelado. El pedido fue marcado como cancelado y el stock fue restaurado automáticamente.
          </p>
        </div>

        <dl className="w-full space-y-3 text-left">
          <InfoRow icon={<Hash className="w-4 h-4 text-neutral-500" />} label="Referencia" value={data.referencia} mono />
        </dl>

        <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
          <Link href="/" className={btnGold}>
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la tienda</span>
          </Link>
          <Link href="/mi-cuenta/pedidos" className={btnOutline}>
            <span>Ver mis pedidos</span>
          </Link>
        </div>
      </Card>
    </main>
  );
}

// ── Componentes auxiliares ────────────────────────────────────────────────────

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-md w-full bg-neutral-900/40 border border-neutral-800 rounded-3xl p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-6 mx-auto text-left">
      {children}
    </div>
  );
}

function IconBox({
  color,
  children,
}: {
  color: "green" | "amber" | "red" | "yellow";
  children: React.ReactNode;
}) {
  const colorMap = {
    green: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    amber: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    red: "bg-red-500/10 border-red-500/20 text-red-400",
    yellow: "bg-yellow-500/10 border-yellow-500/20 text-yellow-400",
  };
  return (
    <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center ${colorMap[color]}`}>
      {children}
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
  mono,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
      <div className="shrink-0 mt-0.5">{icon}</div>
      <div className="min-w-0">
        <dt className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">{label}</dt>
        <dd
          className={`text-sm mt-0.5 break-all ${mono ? "font-mono" : ""} ${
            highlight ? "font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500" : "text-white font-semibold"
          }`}
        >
          {value}
        </dd>
      </div>
    </div>
  );
}

const btnGold =
  "inline-flex items-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.25)] transition-all";

const btnOutline =
  "inline-flex items-center gap-2 py-3.5 px-5 rounded-xl border border-neutral-800 bg-neutral-950 hover:bg-neutral-900 hover:border-yellow-500/40 text-neutral-200 font-bold text-xs uppercase tracking-wider transition-all";
