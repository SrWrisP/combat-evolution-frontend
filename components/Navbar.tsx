"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openCart } = useCart();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [ordersNotice, setOrdersNotice] = useState(false);

  // Sincronizar token y rol cada vez que cambia la ruta (ej. tras login -> /)
  useEffect(() => {
    const syncAuth = () => {
      const token = localStorage.getItem("token");
      const rol = localStorage.getItem("rol");
      if (token) {
        setIsLoggedIn(true);
        setUserRole(rol ? rol.toUpperCase() : "");
      } else {
        setIsLoggedIn(false);
        setUserRole("");
      }
    };

    syncAuth();
    setShowDropdown(false);
    setOrdersNotice(false);

    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, [pathname]);

  // No renderizar en pantallas de autenticación o panel administrativo
  if (
    pathname === "/login" ||
    pathname === "/registro" ||
    pathname?.startsWith("/admin")
  ) {
    return null;
  }

  const handleLogoClick = () => {
    if (pathname === "/") {
      window.dispatchEvent(new Event("ce:reset-home"));
    } else {
      router.push("/");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");
    setIsLoggedIn(false);
    setUserRole("");
    setShowDropdown(false);
    setOrdersNotice(false);
    router.push("/login");
  };

  return (
    <header className="border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <button
          id="btn-navbar-logo"
          type="button"
          onClick={handleLogoClick}
          className="flex items-center space-x-3 group cursor-pointer text-left"
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center font-bold text-neutral-950 shadow-[0_0_15px_rgba(234,179,8,0.4)] transition-transform duration-300 group-hover:scale-105">
            CE
          </div>
          <span className="text-xl font-black tracking-wider text-white">
            COMBAT<span className="text-yellow-500">EVOLUTION</span>
          </span>
        </button>

        <div className="flex items-center space-x-4">
          {!isLoggedIn ? (
            <Link
              href="/login"
              className="flex items-center space-x-2 border border-neutral-800 hover:border-yellow-500/35 bg-transparent hover:bg-neutral-800 text-neutral-300 hover:text-white px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 group"
            >
              <svg
                className="w-4 h-4 text-neutral-400 group-hover:text-yellow-500 transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span>Iniciar Sesión</span>
            </Link>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowDropdown((prev) => !prev);
                  setOrdersNotice(false);
                }}
                className="flex items-center space-x-2 border border-neutral-800 hover:border-yellow-500/35 bg-transparent hover:bg-neutral-800 text-neutral-300 hover:text-white px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 group cursor-pointer"
              >
                <svg
                  className="w-4 h-4 text-neutral-400 group-hover:text-yellow-500 transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span>Mi Cuenta</span>
                <svg
                  className={`w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-transform duration-300 ${
                    showDropdown ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute right-0 mt-2 w-52 rounded-xl border border-neutral-800 bg-neutral-950/95 backdrop-blur-md shadow-[0_10px_25px_rgba(0,0,0,0.5)] z-20 py-1.5 overflow-hidden">
                    <div className="px-4 py-2 border-b border-neutral-900 text-left">
                      <p className="text-[10px] text-neutral-500 font-semibold uppercase tracking-wider">
                        Rol actual
                      </p>
                      <p className="text-xs font-bold text-yellow-500">
                        {userRole || "USUARIO"}
                      </p>
                    </div>

                    {(userRole === "ADMIN" || userRole === "VENDEDOR") && (
                      <Link
                        href="/admin/inventario"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-900/60 transition-colors"
                      >
                        <svg
                          className="w-4 h-4 text-neutral-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z"
                          />
                        </svg>
                        <span>Panel de Control</span>
                      </Link>
                    )}

                    {userRole === "CLIENTE" && (
                      <div className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => setOrdersNotice(true)}
                          className="w-full flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-900/60 transition-colors text-left cursor-pointer"
                        >
                          <svg
                            className="w-4 h-4 text-neutral-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                            />
                          </svg>
                          <span>Mis Pedidos</span>
                        </button>
                        {ordersNotice && (
                          <p className="px-4 pb-2 text-[11px] text-amber-400/90 leading-snug">
                            Disponible próximamente en el módulo de pedidos.
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-neutral-900/60 border-t border-neutral-900 transition-colors text-left cursor-pointer"
                    >
                      <svg
                        className="w-4 h-4 text-red-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            id="btn-navbar-cart"
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito de compras"
            className="relative p-2.5 rounded-full border border-neutral-800 bg-neutral-900/50 text-neutral-300 hover:text-yellow-500 hover:border-yellow-500/30 transition-all duration-300 group cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-gradient-to-r from-yellow-400 to-amber-500 text-neutral-950 font-bold text-xs flex items-center justify-center rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
