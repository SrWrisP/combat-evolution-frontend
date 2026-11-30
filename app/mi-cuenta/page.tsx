"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Shield,
  Package,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
} from "lucide-react";
import { API_URL } from "@/lib/api";

interface UserProfile {
  id: string;
  email: string;
  nombre: string;
  rol: string;
}

export default function MiCuentaPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [nombre, setNombre] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const clearSessionAndRedirect = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");
    router.replace("/login");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    const fetchProfile = async () => {
      setIsLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          clearSessionAndRedirect();
          return;
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          setFetchError(
            errData?.detail || "No se pudo cargar la información de tu perfil."
          );
          return;
        }

        const data: UserProfile = await res.json();
        setProfile(data);
        setNombre(data.nombre ?? "");
      } catch (err) {
        console.error("Error cargando perfil:", err);
        setFetchError("Error de conexión al cargar los datos de tu cuenta.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      clearSessionAndRedirect();
      return;
    }

    const trimmedName = nombre.trim();
    if (!trimmedName) {
      setSaveError("El nombre no puede estar vacío.");
      return;
    }

    setSaveError(null);
    setSaveSuccess(null);
    setIsSaving(true);

    try {
      const res = await fetch(`${API_URL}/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nombre: trimmedName }),
      });

      if (res.status === 401) {
        clearSessionAndRedirect();
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        setSaveError(
          errData?.detail || "No se pudieron guardar los cambios en tu perfil."
        );
        return;
      }

      const updated: UserProfile = await res.json();
      setProfile(updated);
      setNombre(updated.nombre ?? trimmedName);
      setSaveSuccess("Tu nombre ha sido actualizado correctamente.");
    } catch (err) {
      console.error("Error actualizando perfil:", err);
      setSaveError("Error de conexión al guardar los cambios.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mt-4">
          Cargando perfil...
        </p>
      </div>
    );
  }

  if (fetchError || !profile) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 flex items-start gap-3 text-red-300">
        <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide">
            Error al obtener perfil
          </h2>
          <p className="text-xs text-red-200/80 mt-1">
            {fetchError || "No se pudo obtener la información de tu cuenta."}
          </p>
        </div>
      </div>
    );
  }

  const roleUpper = (profile.rol || "CLIENTE").toUpperCase();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Tarjeta principal de perfil */}
      <section className="lg:col-span-8 bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600" />

        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-800/80">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold uppercase tracking-wider text-white">
                Información de la Cuenta
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                Mantén tu nombre actualizado para tus envíos y reseñas.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">
            <Shield className="w-3.5 h-3.5" />
            <span>{roleUpper}</span>
          </span>
        </div>

        <form onSubmit={handleUpdateProfile} className="mt-6 space-y-5">
          {saveSuccess && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {saveError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-neutral-500" />
              <span>Correo Electrónico (solo lectura)</span>
            </label>
            <input
              id="email"
              type="email"
              readOnly
              disabled
              value={profile.email}
              className="w-full bg-neutral-950/70 border border-neutral-800/80 text-neutral-400 rounded-xl px-4 py-3 text-sm outline-none cursor-not-allowed"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="nombre"
              className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-yellow-500/80" />
              <span>Nombre Completo</span>
            </label>
            <input
              id="nombre"
              type="text"
              required
              disabled={isSaving}
              placeholder="Tu nombre completo"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all outline-none placeholder-neutral-600 disabled:opacity-50"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.2)] transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Guardar Cambios</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Acceso directo tipo tarjeta hacia Mis Pedidos */}
      <aside className="lg:col-span-4 space-y-4">
        <Link
          href="/mi-cuenta/pedidos"
          className="group block bg-neutral-900/40 hover:bg-neutral-900/70 border border-neutral-800 hover:border-yellow-500/40 rounded-3xl p-6 transition-all duration-300 shadow-[0_15px_35px_rgba(0,0,0,0.4)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 group-hover:scale-105 transition-transform">
              <Package className="w-6 h-6" />
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-500 group-hover:text-yellow-400 group-hover:translate-x-1 transition-all" />
          </div>

          <h3 className="text-base font-extrabold uppercase tracking-wider text-white mt-5">
            Mis Pedidos
          </h3>
          <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
            Revisa el historial de tus compras, estados de envío, direcciones y el desglose de tus productos.
          </p>

          <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-bold uppercase tracking-wider text-yellow-400">
            <span>Ver historial</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </aside>
    </div>
  );
}
