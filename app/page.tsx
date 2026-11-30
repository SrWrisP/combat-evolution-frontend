"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { useCart } from "@/context/CartContext";

interface Selections {
  disciplina: string | null;
  categoria: string | null;
}

// Data structures for step selectors
interface Discipline {
  id: string;
  name: string;
  description: string;
  iconBg: string;
  accentColor: string;
}

interface EquipmentCategory {
  id: string;
  name: string;
  description: string;
  iconBg: string;
}

// API response shape from backend
interface ApiVariante {
  id: string;
  sku: string;
  talla?: string;
  precio: number | string;
  stock: number;
  atributos?: Record<string, string>;
}

interface ApiProduct {
  id: string;
  nombre: string;
  descripcion: string;
  imagen_url: string | null;
  categoria?: string;
  variantes: ApiVariante[];
}

const DISCIPLINES: Discipline[] = [
  {
    id: "Boxeo",
    name: "Boxeo",
    description: "El arte clásico del golpeo de puños, juego de piernas y esquivas rápidas.",
    iconBg: "from-amber-500/20 to-neutral-950",
    accentColor: "border-amber-500/30 hover:border-amber-500",
  },
  {
    id: "Kickboxing",
    name: "Kickboxing",
    description: "El arte del golpeo híbrido de puños, patadas y rodillazos de alto impacto.",
    iconBg: "from-orange-500/20 to-neutral-950",
    accentColor: "border-orange-500/30 hover:border-orange-500",
  },
  {
    id: "MMA",
    name: "MMA",
    description: "Artes Marciales Mixtas. Transición perfecta entre golpeo de pie y grappling.",
    iconBg: "from-yellow-500/20 to-neutral-950",
    accentColor: "border-yellow-500/30 hover:border-yellow-500",
  },
  {
    id: "BJJ",
    name: "BJJ",
    description: "Brazilian Jiu-Jitsu. El arte suave enfocado en derribos, control y sumisiones.",
    iconBg: "from-yellow-600/20 to-neutral-950",
    accentColor: "border-yellow-600/30 hover:border-yellow-600",
  },
];

const CATEGORIES: EquipmentCategory[] = [
  {
    id: "Guantes",
    name: "Guantes",
    description: "Protección de nudillos superior y soporte muñeca ergonómico.",
    iconBg: "from-amber-500/15 to-neutral-950",
  },
  {
    id: "Canilleras",
    name: "Canilleras",
    description: "Espuma inyectada de triple capa para impactos pesados.",
    iconBg: "from-orange-500/15 to-neutral-950",
  },
  {
    id: "Ropa",
    name: "Ropa",
    description: "Shorts de compresión, rashguards y remeras ultra livianas.",
    iconBg: "from-yellow-500/15 to-neutral-950",
  },
  {
    id: "Gi",
    name: "Gi",
    description: "Kimonos reforzados de alta calidad para jiu-jitsu.",
    iconBg: "from-yellow-600/15 to-neutral-950",
  },
  {
    id: "Accesorios",
    name: "Accesorios",
    description: "Vendas, protectores bucales, gorros y bolsos de gimnasio.",
    iconBg: "from-amber-600/10 to-neutral-950",
  },
];

// Beautiful inline SVG Icons
const BoxeoIcon = () => (
  <svg className="w-16 h-16 text-amber-500/90 drop-shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-transform duration-500 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14c2.5 0 4-1.5 4-4v-1a3 3 0 0 0-6 0v1c0 2.5 1.5 4 4 4z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 10c0-3.3-2.7-6-6-6s-6 2.7-6 6v3c0 2 1.5 4 4 4h4c2.5 0 4-2 4-4v-3z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17v3h10v-3H7z" />
  </svg>
);

const KickboxingIcon = () => (
  <svg className="w-16 h-16 text-orange-500/90 drop-shadow-[0_0_15px_rgba(249,115,22,0.3)] transition-transform duration-500 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
    {/* Cabeza del atleta */}
    <circle cx="12" cy="3.5" r="1.4" strokeLinecap="round" />
    {/* Torso en posición de guardia */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 5l-1 4.5" />
    {/* Brazo derecho extendido con puño (guante) */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 6.5l-4.5 2.5" />
    <rect x="4.5" y="8" width="2.2" height="1.5" rx="0.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Brazo izquierdo en guardia */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.5 7l3 1.5" />
    <rect x="14" y="7.5" width="1.8" height="1.3" rx="0.4" strokeLinecap="round" strokeLinejoin="round" />
    {/* Pierna de apoyo */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 9.5l-1 5.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 15l-1 3.5" />
    {/* Pierna de patada circular elevada (roundhouse) */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 9.5l2 3" />
    {/* Espinillera / tibia en el impacto */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M13 12.5l4.5-2" />
    <rect x="16.5" y="9.5" width="1.5" height="2.5" rx="0.5" transform="rotate(-25 16.5 9.5)" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MmaIcon = () => (
  <svg className="w-16 h-16 text-yellow-500/90 drop-shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-500 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
    {/* Octágono MMA */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 2.5h7l4 4v7l-4 4h-7l-4-4v-7l4-4z" />
    {/* Guante/puño central */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 11.5c0-1.1.9-2 2-2h2c1.1 0 2 .9 2 2v1.5c0 .8-.7 1.5-1.5 1.5h-3c-.8 0-1.5-.7-1.5-1.5v-1.5z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 9.5V8M13 9.5V8" />
  </svg>
);

const BjjIcon = () => (
  <svg className="w-16 h-16 text-yellow-600/90 drop-shadow-[0_0_15px_rgba(202,138,4,0.3)] transition-transform duration-500 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12h12M12 6v12" strokeDasharray="1 2" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l3 3 3-3M9 15l3-3 3 3" />
  </svg>
);

const GloveIcon = () => (
  <svg className="w-12 h-12 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14c2.5 0 4-1.5 4-4v-1a3 3 0 0 0-6 0v1c0 2.5 1.5 4 4 4z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 10c0-3.3-2.7-6-6-6s-6 2.7-6 6v3c0 2 1.5 4 4 4h4c2.5 0 4-2 4-4v-3z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17v3h10v-3H7z" />
  </svg>
);

const ShinIcon = () => (
  <svg className="w-12 h-12 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="7" y="2" width="10" height="15" rx="2" strokeLinecap="round" strokeLinejoin="round" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17l-2 5h14l-2-5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6h4M10 10h4" />
  </svg>
);

const ClothingIcon = () => (
  <svg className="w-12 h-12 text-yellow-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4L4 7v3c0 5.25 3.42 10.15 8 11.5 4.58-1.35 8-6.25 8-11.5V7l-8-3z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l2 2 4-4" />
  </svg>
);

const GiIcon = () => (
  <svg className="w-12 h-12 text-yellow-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3h14l3 7h-4l-2-4-2 4h-4l-2-4-2 4H2l3-7z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 10v11h10V10" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v11" />
  </svg>
);

const AccessoryIcon = () => (
  <svg className="w-12 h-12 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
  </svg>
);

export default function Home() {
  const { addItem, openCart } = useCart();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selections, setSelections] = useState<Selections>({
    disciplina: null,
    categoria: null,
  });
  const [notification, setNotification] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // API data states
  const [productos, setProductos] = useState<ApiProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleReset = useCallback(() => {
    setSelections({
      disciplina: null,
      categoria: null,
    });
    setCurrentStep(1);
  }, []);

  useEffect(() => {
    const onResetHome = () => handleReset();
    window.addEventListener("ce:reset-home", onResetHome);
    return () => window.removeEventListener("ce:reset-home", onResetHome);
  }, [handleReset]);

  useEffect(() => {
    if (currentStep === 3) {
      setIsLoading(true);
      fetch(
        `${API_URL}/productos?disciplina=${encodeURIComponent(
          selections.disciplina ?? ""
        )}&categoria=${encodeURIComponent(selections.categoria ?? "")}`
      )
        .then((res) => res.json())
        .then((data: ApiProduct[]) => {
          setProductos(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          console.error("Error fetching productos:", err);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [currentStep, selections]);

  const handleSelectDiscipline = (disciplineId: string) => {
    setSelections({
      disciplina: disciplineId,
      categoria: null,
    });
    setCurrentStep(2);
  };

  const handleSelectCategory = (categoryId: string) => {
    setSelections((prev) => ({
      ...prev,
      categoria: categoryId,
    }));
    setCurrentStep(3);
  };

  const handleGoBack = () => {
    if (currentStep === 2) {
      setSelections((prev) => ({ ...prev, disciplina: null }));
      setCurrentStep(1);
    } else if (currentStep === 3) {
      setSelections((prev) => ({ ...prev, categoria: null }));
      setCurrentStep(2);
    }
  };

  const handleAddProduct = (producto: ApiProduct) => {
    const variante = producto.variantes?.find((v) => v.stock > 0);
    if (!variante) return;

    const etiquetaVariante =
      variante.atributos?.onzas ||
      variante.atributos?.talla ||
      variante.talla ||
      variante.sku ||
      "Única";

    addItem({
      productoId: producto.id,
      varianteId: variante.id,
      nombre: producto.nombre,
      sku: variante.sku,
      etiquetaVariante,
      precio: Number(variante.precio),
      stockMaximo: variante.stock,
      imagenUrl: producto.imagen_url,
    });

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setNotification(`¡${producto.nombre} (${etiquetaVariante}) añadido al carrito!`);
    toastTimerRef.current = setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  const getDisciplineIcon = (id: string) => {
    switch (id) {
      case "Boxeo":
        return <BoxeoIcon />;
      case "Kickboxing":
        return <KickboxingIcon />;
      case "MMA":
        return <MmaIcon />;
      case "BJJ":
        return <BjjIcon />;
      default:
        return <BoxeoIcon />;
    }
  };

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case "Guantes":
        return <GloveIcon />;
      case "Canilleras":
        return <ShinIcon />;
      case "Ropa":
        return <ClothingIcon />;
      case "Gi":
        return <GiIcon />;
      case "Accesorios":
        return <AccessoryIcon />;
      default:
        return <AccessoryIcon />;
    }
  };

  // Filter category options based on discipline (Gi only visible for BJJ)
  const filteredCategories = CATEGORIES.filter((category) => {
    if (category.id === "Gi") {
      return selections.disciplina === "BJJ";
    }
    return true;
  });

  return (
    <main className="flex-grow flex flex-col font-sans">

      {/* Floating Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-neutral-900 to-neutral-950 border border-yellow-500/40 text-white px-5 py-4 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex items-center space-x-3 max-w-sm backdrop-blur-md">
          <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-neutral-100">{notification}</p>
            <button
              type="button"
              onClick={() => {
                setNotification(null);
                openCart();
              }}
              className="text-xs font-bold text-yellow-400 hover:text-yellow-300 underline cursor-pointer mt-0.5"
            >
              Ver carrito
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-16 pb-8 px-6 z-10">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs font-semibold tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>
            <span>Tienda Oficial · Club de Artes Marciales</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight uppercase font-display" style={{ fontFamily: "var(--font-display)" }}>
            ARMA TU <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 drop-shadow-[0_0_20px_rgba(234,179,8,0.2)]">EQUIPO DE PELEA</span>
          </h1>

          <p className="text-sm md:text-base text-neutral-400 max-w-xl mx-auto leading-relaxed">
            Completa nuestro flujo inteligente en dos pasos para configurar la armadura ideal según tu disciplina y estilo de combate.
          </p>

          {/* Subtítulo limpio y elegante centrado indicando el paso */}
          <div className="pt-4">
            <span className="inline-block bg-neutral-900 border border-neutral-800 text-yellow-500 font-extrabold text-sm uppercase tracking-widest px-8 py-2.5 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.05)] font-mono">
              {currentStep === 1 && "Paso 1: Disciplina"}
              {currentStep === 2 && "Paso 2: Categoría"}
              {currentStep === 3 && "Paso 3: Resultados"}
            </span>
          </div>
        </div>
      </section>

      {/* Active Selections breadcrumbs bar (only if there are active selections) */}
      {(selections.disciplina || selections.categoria) && (
        <section className="py-2 px-6 z-10">
          <div className="max-w-3xl mx-auto bg-neutral-900/40 border border-neutral-900 px-5 py-3.5 rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 text-neutral-400">
              <span className="font-semibold text-[10px] uppercase tracking-wider text-neutral-500">Selección:</span>
              {selections.disciplina && (
                <span className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-bold px-2 py-0.5 rounded uppercase tracking-wider text-[10px]">
                  {selections.disciplina}
                </span>
              )}
              {selections.categoria && (
                <>
                  <span className="text-neutral-600">&gt;</span>
                  <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded uppercase tracking-wider text-[10px]">
                    {selections.categoria}
                  </span>
                </>
              )}
            </div>

            <div className="flex space-x-3">
              {currentStep > 1 && (
                <button
                  id="btn-go-back"
                  onClick={handleGoBack}
                  className="cursor-pointer text-neutral-400 hover:text-white flex items-center space-x-1 transition-colors py-1 px-2.5 rounded hover:bg-neutral-800"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Atrás</span>
                </button>
              )}
              <button
                id="btn-reset-selections"
                onClick={handleReset}
                className="cursor-pointer text-red-400/80 hover:text-red-400 transition-colors py-1 px-2.5 rounded hover:bg-red-500/10"
              >
                <span>Reiniciar</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Main Selection Form Flow & Results Section */}
      <section className="pb-28 px-6 z-10 flex-grow">
        <div className="max-w-7xl mx-auto">

          {/* STEP 1: DISCIPLINES */}
          {currentStep === 1 && (
            <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
              <div className="text-center">
                <p className="text-yellow-500 text-xs font-bold tracking-widest uppercase mb-1">Elige tu disciplina principal</p>
                <h2 className="text-xl font-bold text-white uppercase tracking-tight font-display" style={{ fontFamily: "var(--font-display)" }}>Selecciona tu Disciplina</h2>
                <div className="w-12 h-[2px] bg-yellow-500 mx-auto mt-3" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {DISCIPLINES.map((discipline) => (
                  <button
                    key={discipline.id}
                    id={`discipline-${discipline.id}`}
                    onClick={() => handleSelectDiscipline(discipline.id)}
                    className={`group cursor-pointer bg-neutral-900 border rounded-2xl p-6 flex flex-col items-center text-center space-y-4 hover:scale-105 hover:shadow-[0_0_30px_rgba(234,179,8,0.06)] transition-all duration-300 w-full ${discipline.accentColor}`}
                  >
                    {/* Visual Aura & Icon */}
                    <div className={`w-28 h-28 rounded-full bg-gradient-to-b ${discipline.iconBg} border border-neutral-800/40 flex items-center justify-center relative overflow-hidden transition-all duration-300 group-hover:border-yellow-500/20`}>
                      <div className="absolute w-14 h-14 rounded-full bg-yellow-500/5 filter blur-xl group-hover:bg-yellow-500/15 transition-colors duration-500" />
                      {getDisciplineIcon(discipline.id)}
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-extrabold text-xl text-white group-hover:text-yellow-500 transition-colors duration-300">
                        {discipline.name}
                      </h3>
                      <p className="text-xs text-neutral-400 max-w-xs leading-relaxed">
                        {discipline.description}
                      </p>
                    </div>

                    <div className="pt-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-yellow-500/80 bg-yellow-500/5 border border-yellow-500/10 px-3 py-1 rounded-full group-hover:bg-yellow-500 group-hover:text-neutral-950 group-hover:border-yellow-500 transition-all duration-300">
                        Seleccionar
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: CATEGORIES */}
          {currentStep === 2 && (
            <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
              <div className="text-center">
                <p className="text-yellow-500 text-xs font-bold tracking-widest uppercase mb-1">Elige el tipo de equipamiento</p>
                <h2 className="text-xl font-bold text-white uppercase tracking-tight font-display" style={{ fontFamily: "var(--font-display)" }}>Selecciona tu Equipo</h2>
                <div className="w-12 h-[2px] bg-yellow-500 mx-auto mt-3" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-center">
                {filteredCategories.map((category) => (
                  <button
                    key={category.id}
                    id={`category-${category.id}`}
                    onClick={() => handleSelectCategory(category.name)}
                    className="group cursor-pointer bg-neutral-900 border border-neutral-800/80 hover:border-yellow-500/50 rounded-2xl p-6 flex flex-col items-center text-center space-y-4 hover:scale-105 hover:shadow-[0_0_25px_rgba(234,179,8,0.06)] transition-all duration-300 w-full"
                  >
                    {/* Visual Aura & Icon */}
                    <div className={`w-20 h-20 rounded-full bg-gradient-to-b ${category.iconBg} border border-neutral-800 flex items-center justify-center relative overflow-hidden transition-all duration-300 group-hover:border-yellow-500/30`}>
                      <div className="absolute w-10 h-10 rounded-full bg-yellow-500/5 filter blur-lg" />
                      {getCategoryIcon(category.id)}
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-extrabold text-lg text-white group-hover:text-yellow-500 transition-colors duration-300">
                        {category.name}
                      </h3>
                      <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2 min-h-[2.5rem]">
                        {category.description}
                      </p>
                    </div>

                    <div className="pt-1">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-yellow-500/80 bg-yellow-500/5 border border-yellow-500/10 px-2.5 py-1 rounded-full group-hover:bg-yellow-500 group-hover:text-neutral-950 group-hover:border-yellow-500 transition-all duration-300">
                        Configurar
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: RESULTS (PRODUCT GRID RESTORED) */}
          {currentStep === 3 && (
            <div className="space-y-10 animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-neutral-900 pb-6">
                <div>
                  <p className="text-yellow-500 text-xs font-bold tracking-widest uppercase mb-1">
                    Equipamiento filtrado para {selections.disciplina} &gt; {selections.categoria}
                  </p>
                  <h2 className="text-2xl font-black tracking-tight text-white uppercase font-display" style={{ fontFamily: "var(--font-display)" }}>Resultados de Búsqueda</h2>
                </div>
                <div className="flex space-x-3 mt-4 md:mt-0">
                  <button
                    id="btn-volver-atras"
                    onClick={handleGoBack}
                    className="cursor-pointer border border-neutral-800 bg-neutral-900 hover:bg-neutral-800/80 text-neutral-300 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center space-x-1.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    <span>Volver atrás</span>
                  </button>
                  <button
                    id="btn-reiniciar-filtro"
                    onClick={handleReset}
                    className="cursor-pointer bg-gradient-to-r from-yellow-400 to-amber-500 text-neutral-950 font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider shadow-[0_2px_10px_rgba(234,179,8,0.2)] hover:scale-105 transition-all duration-300"
                  >
                    Reiniciar filtro
                  </button>
                </div>
              </div>

              {/* Products CSS Grid — datos reales de la API */}
              {isLoading ? (
                /* Skeleton loader mientras carga la API */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="bg-neutral-900 border border-neutral-800/60 rounded-2xl overflow-hidden animate-pulse">
                      <div className="h-52 bg-neutral-800" />
                      <div className="p-5 space-y-3">
                        <div className="h-4 bg-neutral-800 rounded w-3/4" />
                        <div className="h-3 bg-neutral-800 rounded w-full" />
                        <div className="h-3 bg-neutral-800 rounded w-2/3" />
                        <div className="flex justify-between items-center pt-2">
                          <div className="h-6 bg-neutral-800 rounded w-16" />
                          <div className="h-8 bg-neutral-800 rounded w-20" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : productos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {productos.map((producto) => {
                    const precio = producto.variantes?.[0]?.precio;
                    const tieneVariantes = producto.variantes && producto.variantes.length > 0;
                    const varianteDisponible = producto.variantes?.find((v) => v.stock > 0);
                    const categoriaLabel =
                      producto.variantes?.[0]?.atributos?.categoria ||
                      selections.categoria ||
                      "Equipamiento";
                    return (
                      <div
                        key={producto.id}
                        className="group relative bg-neutral-900 border border-neutral-800/60 rounded-2xl overflow-hidden flex flex-col h-full hover:scale-105 hover:border-yellow-500/40 hover:shadow-[0_0_30px_rgba(234,179,8,0.08)] transition-all duration-300"
                      >
                        {/* Categoría badge */}
                        <div className="absolute top-4 left-4 z-20">
                          <span className="text-[9px] uppercase tracking-widest bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2.5 py-1 rounded-full font-bold backdrop-blur-sm">
                            {categoriaLabel}
                          </span>
                        </div>

                        {/* Imagen real del producto — enlaza a detalle */}
                        <Link href={`/producto/${producto.id}`} className="block h-48 w-full relative overflow-hidden border-b border-neutral-800/50 bg-neutral-950">
                          {producto.imagen_url ? (
                            <img
                              src={producto.imagen_url}
                              alt={producto.nombre}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            /* Fallback SVG si no hay imagen */
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="absolute w-28 h-28 rounded-full bg-yellow-500/5 filter blur-2xl group-hover:bg-yellow-500/10 transition-colors duration-500" />
                              <div className="z-10 opacity-60">
                                {getCategoryIcon(selections.categoria ?? "Accesorios")}
                              </div>
                            </div>
                          )}
                        </Link>

                        {/* Detalles del producto */}
                        <div className="p-5 flex flex-col flex-grow space-y-3">
                          <div className="space-y-1">
                            <Link
                              href={`/producto/${producto.id}`}
                              className="font-bold text-base text-white hover:text-yellow-500 transition-colors duration-300 line-clamp-2 block"
                            >
                              {producto.nombre}
                            </Link>

                            {/* Badge de variantes/tallas */}
                            {tieneVariantes && (
                              <p className="inline-flex items-center space-x-1 text-[10px] text-amber-400 font-semibold">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                                <span>{producto.variantes.length} Variante{producto.variantes.length !== 1 ? "s" : ""}/Talla{producto.variantes.length !== 1 ? "s" : ""} disponible{producto.variantes.length !== 1 ? "s" : ""}</span>
                              </p>
                            )}

                            <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2 min-h-[2rem]">
                              {producto.descripcion}
                            </p>
                          </div>

                          {/* Chips de variantes/tallas */}
                          {tieneVariantes && (
                            <div className="flex flex-wrap gap-1.5 py-1.5 border-t border-neutral-800/40">
                              {producto.variantes.map((v) => {
                                const label =
                                  v.atributos?.onzas ||
                                  v.atributos?.talla ||
                                  v.talla ||
                                  "—";
                                return (
                                  <button
                                    key={v.id}
                                    type="button"
                                    className="bg-neutral-800 hover:bg-neutral-700 text-white px-2 py-1 rounded text-xs font-mono transition-colors duration-200"
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Precio y acción */}
                          <div className="flex items-center justify-between pt-1.5 mt-auto border-t border-neutral-800/40">
                            <div className="flex flex-col">
                              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-semibold">Precio</span>
                              {precio != null ? (
                                <span className="text-lg font-extrabold text-yellow-500">
                                  {new Intl.NumberFormat('es-CO', {
                                    style: 'currency',
                                    currency: 'COP',
                                    maximumFractionDigits: 0,
                                  }).format(Number(precio))}
                                </span>
                              ) : (
                                <span className="text-sm font-semibold text-neutral-500">Consultar</span>
                              )}
                            </div>

                            <button
                              id={`add-to-cart-${producto.id}`}
                              type="button"
                              disabled={!varianteDisponible}
                              onClick={() => handleAddProduct(producto)}
                              className="cursor-pointer bg-neutral-950 border border-neutral-800 text-neutral-200 hover:bg-yellow-500 hover:border-yellow-500 hover:text-neutral-950 font-bold text-xs uppercase px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition-all duration-300 shadow-sm disabled:opacity-45 disabled:pointer-events-none"
                            >
                              {varianteDisponible ? (
                                <>
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                  </svg>
                                  <span>Añadir</span>
                                </>
                              ) : (
                                <span>Agotado</span>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-20 bg-neutral-900/20 border border-neutral-900 rounded-2xl max-w-lg mx-auto">
                  <svg className="w-12 h-12 text-neutral-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="text-lg font-semibold text-neutral-300">Sin productos disponibles</h3>
                  <p className="text-sm text-neutral-500 mt-1">
                    No se encontraron productos para <strong className="text-neutral-400">{selections.disciplina} &gt; {selections.categoria}</strong>. Verifica que la API esté activa en <code className="text-yellow-500/80">{API_URL}</code>.
                  </p>
                  <button
                    onClick={handleReset}
                    className="cursor-pointer mt-6 px-5 py-2.5 bg-yellow-500 text-neutral-950 font-bold text-xs uppercase rounded-lg hover:bg-yellow-400 transition-colors"
                  >
                    Volver a empezar
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-900 bg-neutral-950 py-10 px-6 mt-auto text-neutral-500 text-xs z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center">
            <img
              src="/brand/logo-full-dark.png"
              alt="CombatEvolution"
              className="h-10 w-auto object-contain"
            />
          </div>

          <p className="text-center md:text-left">
            &copy; {new Date().getFullYear()} Combat Evolution. Configurador personalizado de equipo para luchadores de élite.
          </p>

          <div className="flex space-x-6">
            <a href="#" className="hover:text-yellow-500 transition-colors duration-300">Términos</a>
            <a href="#" className="hover:text-yellow-500 transition-colors duration-300">Privacidad</a>
          </div>
        </div>
      </footer>
    </main>
  );
}