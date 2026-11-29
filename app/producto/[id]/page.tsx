"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface ApiVariante {
  id: string;
  sku: string;
  precio: number;
  stock: number;
  atributos?: Record<string, string>;
}

interface ApiProduct {
  id: string;
  nombre: string;
  descripcion: string;
  imagen_url: string | null;
  categoria: string;
  variantes: ApiVariante[];
}

export default function ProductoDetalle() {
  const { id } = useParams();
  const [producto, setProducto] = useState<ApiProduct | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ApiVariante | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchProducto = async () => {
      setIsLoading(true);
      setError(false);
      try {
        const res = await fetch(`http://127.0.0.1:8000/productos/${id}`);
        if (!res.ok) {
          setError(true);
          return;
        }
        const data: ApiProduct = await res.json();
        setProducto(data);
        if (data.variantes && data.variantes.length > 0) {
          setSelectedVariant(data.variantes[0]);
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducto();
  }, [id]);

  const handleAddToCart = () => {
    if (!producto || !selectedVariant) return;
    setCartCount((prev) => prev + 1);
    setNotification(`¡${producto.nombre} (${selectedVariant.atributos?.talla || "Talla Única"}) añadido al carrito!`);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const formatCOP = (val: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(val);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-center items-center font-sans relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[500px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(234,179,8,0.1),rgba(255,255,255,0))] pointer-events-none z-0" />
        <div className="flex flex-col items-center space-y-4 z-10 animate-pulse">
          <svg className="animate-spin h-10 w-10 text-yellow-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Cargando Producto...</span>
        </div>
      </main>
    );
  }

  if (error || !producto) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-center items-center font-sans relative overflow-hidden px-6 text-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[500px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(239,68,68,0.05),rgba(255,255,255,0))] pointer-events-none z-0" />
        <div className="z-10 space-y-6 max-w-md bg-neutral-900/40 border border-neutral-900 rounded-3xl p-8 backdrop-blur-md">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mx-auto">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold uppercase tracking-tight text-white">Producto no Encontrado</h1>
          <p className="text-xs text-neutral-400 leading-relaxed">Producto no disponible</p>
          <Link
            href="/"
            className="inline-block w-full bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl transition-all duration-300"
          >
            Volver a la Tienda
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-grow flex flex-col font-sans pb-20">

      {/* Header */}
      <header className="border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center font-bold text-neutral-950 shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-300 group-hover:scale-105">
              CE
            </div>
            <span className="text-xl font-black tracking-wider text-white">
              COMBAT<span className="text-yellow-500">EVOLUTION</span>
            </span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link
              href="/"
              className="text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-white border border-neutral-800 bg-neutral-900/40 px-4 py-2.5 rounded-xl transition-all duration-300"
            >
              Volver a Tienda
            </Link>
            <button className="relative p-2.5 rounded-full border border-neutral-800 bg-neutral-900/50 text-neutral-300 group">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-yellow-400 to-amber-500 text-neutral-950 font-bold text-xs flex items-center justify-center rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Floating Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-neutral-900 to-neutral-950 border border-yellow-500/40 text-white px-5 py-4 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex items-center space-x-3 animate-slide-in-right max-w-sm backdrop-blur-md animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-100">{notification}</p>
            <p className="text-xs text-neutral-400">El artículo se agregó a tu pedido.</p>
          </div>
        </div>
      )}

      {/* Product Details Section */}
      <section className="relative z-10 py-12 px-6 max-w-7xl mx-auto w-full flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* LEFT COLUMN: Image display */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full aspect-square bg-neutral-900 border border-neutral-900 rounded-3xl overflow-hidden relative group flex items-center justify-center">
              {producto.imagen_url ? (
                <img
                  src={producto.imagen_url}
                  alt={producto.nombre}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex flex-col items-center text-neutral-600 select-none">
                  <svg className="w-24 h-24 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">Sin Imagen Disponible</span>
                </div>
              )}
              <div className="absolute top-4 left-4">
                <span className="text-[10px] uppercase font-bold tracking-widest bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-3 py-1 rounded-full backdrop-blur-md">
                  {producto.categoria}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Product Info & Actions */}
          <div className="lg:col-span-6 space-y-8 bg-neutral-900/20 border border-neutral-900 rounded-3xl p-8 backdrop-blur-md">
            <div>
              <span className="text-xs font-bold text-yellow-500 uppercase tracking-widest block mb-2">
                {selectedVariant?.atributos?.disciplina || "Combat Evolution"}
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight uppercase leading-tight">
                {producto.nombre}
              </h1>
              
              <div className="mt-4 flex items-center space-x-2">
                <div className="flex text-yellow-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <svg key={s} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-xs font-bold text-neutral-400">(5.0)</span>
              </div>
            </div>

            <div className="border-t border-neutral-900 pt-6">
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">Descripción del Producto</h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {producto.descripcion || "Este producto no cuenta con descripción detallada en este momento."}
              </p>
            </div>

            {/* Price display */}
            <div className="border-t border-neutral-900 pt-6">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block">Precio</span>
              <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500 font-mono">
                {selectedVariant ? formatCOP(selectedVariant.precio) : "Sin variantes"}
              </span>
            </div>

            {/* Variant selector */}
            {producto.variantes && producto.variantes.length > 0 && (
              <div className="border-t border-neutral-900 pt-6 space-y-3">
                <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
                  Selecciona Variante / Talla
                </span>
                <div className="flex flex-wrap gap-3">
                  {producto.variantes.map((v) => {
                    const isSelected = selectedVariant?.id === v.id;
                    const label = v.atributos?.talla || v.sku || "Talla Única";
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v)}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-bold font-mono transition-all duration-300 ${
                          isSelected
                            ? "border-yellow-500 bg-yellow-500/10 text-yellow-400 shadow-[0_0_10px_rgba(234,179,8,0.15)]"
                            : "border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700 hover:text-white"
                        }`}
                      >
                        {label} {v.stock === 0 && <span className="text-red-500 ml-1">(Sin Stock)</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add to Cart button */}
            <div className="pt-4">
              <button
                onClick={handleAddToCart}
                disabled={!selectedVariant || selectedVariant.stock === 0}
                className="w-full bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-350 hover:to-amber-450 text-neutral-950 py-4 rounded-2xl text-sm font-extrabold uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.25)] hover:shadow-[0_5px_25px_rgba(234,179,8,0.35)] transition-all duration-350 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span>Añadir al Carrito</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto w-full px-6 border-t border-neutral-900 pt-16">
        <div className="max-w-3xl space-y-8">
          <div>
            <h2 className="text-2xl font-extrabold text-white uppercase tracking-tight flex items-center gap-2">
              <span className="w-1.5 h-6 bg-yellow-500 rounded-full" />
              Reseñas del Producto
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              Opiniones y comentarios de peleadores que han comprado este equipamiento.
            </p>
          </div>

          <div className="bg-neutral-900/40 border border-neutral-900 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-850 pb-6 gap-4">
              <div className="flex items-center space-x-4">
                <div className="text-4xl font-black text-white font-mono">5.0</div>
                <div>
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <svg key={s} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Basado en opiniones locales</span>
                </div>
              </div>
            </div>

            {/* List of reviews */}
            <div className="space-y-6">
              <div className="border-b border-neutral-850 pb-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-sm font-bold text-white block">Esteban R.</span>
                    <span className="text-[10px] text-neutral-500">Peleador Amateur</span>
                  </div>
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <svg key={s} className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Excelente calidad de costuras, muy cómodo en la zona del puño y con un ajuste de muñeca espectacular para evitar lesiones. Recomendado 100%.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-sm font-bold text-white block">Valentina M.</span>
                    <span className="text-[10px] text-neutral-500">Practicante de Muay Thai</span>
                  </div>
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <svg key={s} className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Me encanta el diseño estético de la marca. Además, la amortiguación del impacto es muy buena para sparring duro.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
