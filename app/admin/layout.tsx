"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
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
          <div className="absolute w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center font-bold text-neutral-950 text-xs shadow-[0_0_15px_rgba(234,179,8,0.4)] animate-pulse">
            CE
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

  return <>{children}</>;
}
