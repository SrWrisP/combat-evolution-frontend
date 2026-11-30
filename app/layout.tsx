import type { Metadata } from "next";
import { Geist, Geist_Mono, Chakra_Petch } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const chakraPetch = Chakra_Petch({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "CombatEvolution — Equipamiento de Deportes de Contacto",
  description:
    "Tienda especializada en equipamiento de alto rendimiento para Boxeo, Taekwondo, MMA y Brazilian Jiu-Jitsu. Configura tu equipo ideal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${chakraPetch.variable} h-full antialiased`}
    >
      <body className="bg-neutral-950 text-white antialiased min-h-screen flex flex-col">
        <CartProvider>
          <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col">
            {/* Fondo global difuminado/glow responsivo para monitores ultra-wide */}
            <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1600px] h-[600px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(234,179,8,0.12),rgba(255,255,255,0))]" />
              <div className="absolute top-[30%] -right-[200px] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.03),transparent_75%)]" />
              <div className="absolute bottom-[10%] -left-[200px] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(202,138,4,0.02),transparent_75%)]" />
            </div>
            <Navbar />
            {children}
            <Footer />
            <WhatsAppButton />
            <CartDrawer />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
