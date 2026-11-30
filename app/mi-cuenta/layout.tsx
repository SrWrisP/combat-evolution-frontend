"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User, Package, ArrowLeft } from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/mi-cuenta",
    label: "Mi Perfil",
    icon: User,
  },
  {
    href: "/mi-cuenta/pedidos",
    label: "Mis Pedidos",
    icon: Package,
  },
];

export default function MiCuentaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    setIsChecking(false);
  }, [router]);

  if (isChecking) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[60vh] text-center px-4 font-sans bg-neutral-950 text-white">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-2 border-yellow-500 border-t-transparent animate-spin duration-700 shadow-[0_0_20px_rgba(234,179,8,0.2)]" />
          <div className="absolute w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center font-bold text-neutral-950 text-xs shadow-[0_0_15px_rgba(234,179,8,0.4)] animate-pulse">
            CE
          </div>
        </div>
        <h3 className="text-base font-bold text-neutral-200 mt-6 uppercase tracking-widest font-mono">
          Cargando Tu Cuenta
        </h3>
        <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed max-w-xs">
          Verificando tu sesión de usuario en CombatEvolution...
        </p>
      </div>
    );
  }

  return (
    <div className="flex-grow w-full max-w-6xl mx-auto px-6 py-10">
      {/* Cabecera y navegación del portal */}
      <div className="mb-8 flex flex-col gap-5 border-b border-neutral-800/80 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Portal de{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                Usuario
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Gestiona tu información personal y consulta el estado de tus pedidos.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-yellow-400 transition-colors self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a la tienda</span>
          </Link>
        </div>

        {/* Pestañas de navegación */}
        <nav aria-label="Navegación de Mi Cuenta" className="flex flex-wrap items-center gap-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                  isActive
                    ? "bg-yellow-500/10 border-yellow-500/40 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.1)]"
                    : "bg-neutral-900/40 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {children}
    </div>
  );
}
