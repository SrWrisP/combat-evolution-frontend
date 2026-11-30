"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ShoppingBag, Boxes, ArrowLeft, Plus } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const rol = localStorage.getItem("rol");

    if (!token || !rol) {
      router.push("/");
      return;
    }

    const rolUpper = rol.toUpperCase();
    if (rolUpper === "CLIENTE") {
      router.push("/");
      return;
    }

    // Si es ADMIN o VENDEDOR, tiene acceso permitido
    if (rolUpper === "ADMIN" || rolUpper === "VENDEDOR") {
      setIsChecking(false);
    } else {
      // Por seguridad, ante cualquier rol no reconocido, redirigir
      router.push("/");
    }
  }, [router]);

  if (isChecking) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[60vh] text-center px-4 font-sans bg-neutral-950 text-white">
        <div className="relative flex items-center justify-center">
          {/* Spinner animado con gradiente premium */}
          <div className="w-16 h-16 rounded-full border-2 border-yellow-500 border-t-transparent animate-spin duration-700 shadow-[0_0_20px_rgba(234,179,8,0.2)]" />
          <div className="absolute flex items-center justify-center">
            <img
              src="/brand/logo-navbar.png"
              alt="CombatEvolution"
              className="h-9 w-auto object-contain"
            />
          </div>
        </div>
        <h3 className="text-base font-bold text-neutral-200 mt-6 uppercase tracking-widest font-mono">
          Verificando Credenciales
        </h3>
        <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed max-w-xs">
          Comprobando permisos de acceso al panel de administración de Combat Evolution...
        </p>
      </div>
    );
  }

  const isInventarioActive =
    pathname === "/admin/inventario" ||
    pathname?.startsWith("/admin/nuevo-producto") ||
    pathname?.startsWith("/admin/editar-producto");
  const isPedidosActive = pathname?.startsWith("/admin/pedidos");

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100 font-sans">
      {/* Header de Navegación del Panel Admin */}
      <header className="border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          {/* Identidad / Logo */}
          <div className="flex items-center gap-6">
            <Link
              href="/admin/inventario"
              className="flex items-center gap-3 group cursor-pointer shrink-0"
            >
              <img
                src="/brand/logo-navbar.png"
                alt="CombatEvolution"
                className="h-10 sm:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_0_12px_rgba(234,179,8,0.22)]"
              />
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-widest font-mono bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.1)]">
                ADMIN
              </span>
            </Link>

            {/* Enlaces del Panel con resaltado activo */}
            <nav className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/admin/inventario"
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 border ${
                  isInventarioActive
                    ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.1)]"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900/60 border-transparent"
                }`}
              >
                <Boxes className="w-4 h-4" />
                <span>Inventario</span>
              </Link>

              <Link
                href="/admin/pedidos"
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 border ${
                  isPedidosActive
                    ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.1)]"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900/60 border-transparent"
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Pedidos</span>
              </Link>
            </nav>
          </div>

          {/* Acciones del Panel */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-white border border-neutral-800 bg-neutral-900/40 px-3.5 py-2 rounded-xl transition-all duration-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Volver a Tienda</span>
            </Link>
            <Link
              href="/admin/nuevo-producto"
              className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-350 hover:to-amber-450 text-neutral-950 text-xs font-extrabold uppercase tracking-wider px-3.5 sm:px-4 py-2 rounded-xl transition-all duration-300 shadow-[0_4px_12px_rgba(234,179,8,0.2)] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nuevo Producto</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}
