"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import TurnstileWidget from "@/components/TurnstileWidget";

export default function Registro() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [resetCaptcha, setResetCaptcha] = useState(0);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validaciones básicas del lado del cliente
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (!turnstileToken) {
      setError("Por favor, completa la verificación de seguridad.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/registro`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Turnstile-Token": turnstileToken,
        },
        body: JSON.stringify({
          nombre,
          email,
          password,
        }),
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/login");
        }, 2500);
      } else {
        setTurnstileToken(null);
        setResetCaptcha((prev) => prev + 1);
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.detail || "Error al crear la cuenta. Inténtalo de nuevo.");
      }
    } catch (err) {
      console.error("Error al registrarse:", err);
      setTurnstileToken(null);
      setResetCaptcha((prev) => prev + 1);
      setError("No se pudo conectar con el servidor. Verifica que esté activo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-grow flex flex-col justify-center items-center font-sans px-4 py-10">
      {/* Contenedor de tarjeta */}
      <div className="w-full max-w-md bg-neutral-900/40 border border-neutral-900 rounded-3xl p-8 md:p-10 backdrop-blur-md z-10 relative shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Línea superior degradada */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600" />
        
        {/* Logo y título */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-3 mb-6 group cursor-pointer">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center font-bold text-neutral-950 shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105">
              CE
            </div>
            <span className="text-xl font-black tracking-wider text-white">
              COMBAT<span className="text-yellow-500">EVOLUTION</span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-white tracking-tight uppercase">
            Crear <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">Cuenta</span>
          </h1>
          <p className="text-xs text-neutral-400 mt-2">
            Regístrate para realizar compras y gestionar tus pedidos de combate.
          </p>
        </div>

        {/* Mensaje de Éxito */}
        {success && (
          <div className="mb-6 bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>¡Registro exitoso! Redirigiendo al inicio de sesión...</span>
          </div>
        )}

        {/* Notificación de Error */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2 animate-pulse">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Formulario de registro */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Input Nombre */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
              Nombre Completo
            </label>
            <input
              type="text"
              required
              placeholder="Ej. John Doe"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none placeholder-neutral-600 font-sans"
            />
          </div>

          {/* Input Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
              Correo Electrónico
            </label>
            <input
              type="email"
              required
              placeholder="ejemplo@combatevolution.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none placeholder-neutral-600 font-sans"
            />
          </div>

          {/* Input Contraseña */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
              Contraseña (mínimo 8 caracteres)
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none placeholder-neutral-600 font-sans"
            />
          </div>

          {/* Confirmar Contraseña */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
              Confirmar Contraseña
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none placeholder-neutral-600 font-sans"
            />
          </div>

          {/* Turnstile Widget */}
          <TurnstileWidget
            onVerify={(token) => setTurnstileToken(token)}
            onExpire={() => setTurnstileToken(null)}
            onError={() => setTurnstileToken(null)}
            resetSignal={resetCaptcha}
          />

          {/* Botón de envío */}
          <button
            type="submit"
            disabled={isLoading || success || !turnstileToken}
            className="w-full bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-350 hover:to-amber-450 text-neutral-950 py-3.5 rounded-xl text-sm font-extrabold uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.2)] hover:shadow-[0_5px_25px_rgba(234,179,8,0.3)] transition-all duration-350 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-neutral-950" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Registrando...</span>
              </>
            ) : (
              <span>Registrarse</span>
            )}
          </button>
        </form>

        <div className="text-center mt-6 space-y-2">
          <p className="text-xs text-neutral-500">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="text-yellow-500 hover:text-yellow-400 transition-colors font-bold">
              Inicia sesión aquí
            </Link>
          </p>
          <div className="pt-2 border-t border-neutral-900">
            <Link href="/" className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors uppercase font-bold tracking-wider">
              ← Volver a la Tienda
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
