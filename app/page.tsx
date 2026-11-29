"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Zap } from "lucide-react";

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

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  discipline: string;
  description: string;
  imageBg: string;
  rating: number;
  specs: string[];
}

// API response shape from backend
interface ApiVariante {
  id: number;
  talla: string;
  precio: number;
  stock: number;
  atributos?: Record<string, string>;
}

interface ApiProduct {
  id: number;
  nombre: string;
  descripcion: string;
  imagen_url: string;
  categoria: string;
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
    id: "Taekwondo",
    name: "Taekwondo",
    description: "El camino de los pies y las manos. Velocidad, agilidad y patadas de alto impacto.",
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

const MOCK_PRODUCTS: Product[] = [
  // Boxeo
  {
    id: 1,
    name: "Guantes Boxeo Apex Gold",
    price: 89.90,
    category: "Guantes",
    discipline: "Boxeo",
    description: "Cuero genuino, absorción de impacto de triple densidad y soporte ergonómico.",
    imageBg: "from-amber-600/25 to-neutral-900",
    rating: 4.9,
    specs: ["Cuero genuino", "Triple densidad"],
  },
  {
    id: 2,
    name: "Guantes Boxeo Challenger Black",
    price: 59.90,
    category: "Guantes",
    discipline: "Boxeo",
    description: "Ideal para sparring diario y trabajo en saco. Ajuste ceñido y cómodo.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.7,
    specs: ["Doble costura", "Protección de pulgar"],
  },
  {
    id: 3,
    name: "Shorts Boxeo Ring Ready",
    price: 35.00,
    category: "Ropa",
    discipline: "Boxeo",
    description: "Corte clásico de boxeo con pretina elástica ancha para máxima movilidad.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.7,
    specs: ["15% Elastano", "Ultra ligero"],
  },
  {
    id: 4,
    name: "Vendas Elastic-Wrap Pro (5m)",
    price: 15.00,
    category: "Accesorios",
    discipline: "Boxeo",
    description: "Vendas semi-elásticas para un soporte óptimo de muñecas y nudillos.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.8,
    specs: ["5 Metros", "Cierre de Velcro"],
  },
  {
    id: 5,
    name: "Protector Tibial Sparring Boxeo",
    price: 49.90,
    category: "Canilleras",
    discipline: "Boxeo",
    description: "Protección tibial flexible para sparrings complementarios en gimnasio.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.5,
    specs: ["Correas elásticas", "Espuma ligera"],
  },
  // Taekwondo
  {
    id: 6,
    name: "Guantes Muay Thai Chiang Mai",
    price: 95.00,
    category: "Guantes",
    discipline: "Taekwondo",
    description: "Diseño tailandés clásico con distribución de peso optimizada para clinch.",
    imageBg: "from-orange-600/25 to-neutral-900",
    rating: 4.9,
    specs: ["Hecho a mano", "Cuero Premium"],
  },
  {
    id: 7,
    name: "Canilleras Muay Thai Kick Armor",
    price: 79.99,
    category: "Canilleras",
    discipline: "Taekwondo",
    description: "Máxima protección tibial y de empeine. Ajuste seguro para pateo pesado.",
    imageBg: "from-orange-600/25 to-neutral-900",
    rating: 4.8,
    specs: ["Doble velcro", "Capa reforzada"],
  },
  {
    id: 8,
    name: "Shorts Muay Thai Retro Satín",
    price: 39.90,
    category: "Ropa",
    discipline: "Taekwondo",
    description: "Satén de alta calidad con aberturas laterales anchas para patadas altas.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.9,
    specs: ["100% Satín", "Corte tradicional"],
  },
  {
    id: 9,
    name: "Tobilleras Elásticas Muay Thai",
    price: 18.00,
    category: "Accesorios",
    discipline: "Taekwondo",
    description: "Protección y soporte articular para los tobillos durante pivotes y patadas.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.6,
    specs: ["Algodón elástico", "Soporte tobillo"],
  },
  // MMA
  {
    id: 10,
    name: "Guantes MMA Grappling Hybrid",
    price: 65.00,
    category: "Guantes",
    discipline: "MMA",
    description: "Palma abierta para transiciones rápidas entre golpeo y sumisión.",
    imageBg: "from-yellow-600/25 to-neutral-900",
    rating: 4.7,
    specs: ["Cuero sintético", "Palma abierta"],
  },
  {
    id: 11,
    name: "Canilleras MMA Shield Flex",
    price: 74.50,
    category: "Canilleras",
    discipline: "MMA",
    description: "Protección articulada ultra-flexible que permite grappling en el suelo.",
    imageBg: "from-yellow-600/25 to-neutral-900",
    rating: 4.8,
    specs: ["Neopreno stretch", "Espuma flexible"],
  },
  {
    id: 12,
    name: "Rashguard MMA Shield Edition",
    price: 45.00,
    category: "Ropa",
    discipline: "MMA",
    description: "Tejido de compresión que protege la piel contra raspaduras.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.8,
    specs: ["Costuras planas", "Antibacteriano"],
  },
  {
    id: 13,
    name: "Protector Bucal Gel-Fit Pro",
    price: 20.00,
    category: "Accesorios",
    discipline: "MMA",
    description: "Ajuste hervir-y-morder con revestimiento de gel para máxima protección.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.9,
    specs: ["Ajuste por calor", "Estuche ventilado"],
  },
  // BJJ
  {
    id: 14,
    name: "Kimono BJJ Vanuatu Weave",
    price: 149.99,
    category: "Gi",
    discipline: "BJJ",
    description: "Chaqueta Pearl Weave de 450 GSM con pantalones ripstop duraderos.",
    imageBg: "from-yellow-700/25 to-neutral-900",
    rating: 5.0,
    specs: ["450 GSM Pearl Weave", "IBJJF Aprobado"],
  },
  {
    id: 15,
    name: "Kimono BJJ Ronin Elements",
    price: 129.90,
    category: "Gi",
    discipline: "BJJ",
    description: "Kimono ligero ideal para climas cálidos y pesaje diario en competencia.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.8,
    specs: ["350 GSM Light Pearl", "Pantalones Ripstop"],
  },
  {
    id: 16,
    name: "Rashguard BJJ Grappler Elite",
    price: 48.00,
    category: "Ropa",
    discipline: "BJJ",
    description: "Corte entallado de compresión para entrenamiento No-Gi avanzado.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.9,
    specs: ["Diseño sublimado", "Banda de silicona"],
  },
  {
    id: 17,
    name: "Cinturón de BJJ Premium",
    price: 25.00,
    category: "Accesorios",
    discipline: "BJJ",
    description: "Cinturón de algodón 100% grueso con barra de rango reglamentaria.",
    imageBg: "from-neutral-800 to-neutral-900",
    rating: 4.9,
    specs: ["100% Algodón", "Barra de grado"],
  },
  {
    id: 18,
    name: "Guantes BJJ Vale Tudo Classic",
    price: 59.90,
    category: "Guantes",
    discipline: "BJJ",
    description: "Guantes ligeros de combate tradicionales para entrenamiento híbrido de grappling.",
    imageBg: "from-yellow-700/25 to-neutral-900",
    rating: 4.6,
    specs: ["Acolchado ligero", "Cierre rápido"],
  },
  {
    id: 19,
    name: "Canilleras Neopreno Grappling",
    price: 69.90,
    category: "Canilleras",
    discipline: "BJJ",
    description: "Diseño tubular de neopreno que se mantiene en su sitio al luchar en el tatami.",
    imageBg: "from-yellow-700/25 to-neutral-900",
    rating: 4.7,
    specs: ["Ajuste de manga", "Lavable a máquina"],
  }
];

// Beautiful inline SVG Icons
const BoxeoIcon = () => (
  <svg className="w-16 h-16 text-amber-500/90 drop-shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-transform duration-500 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14c2.5 0 4-1.5 4-4v-1a3 3 0 0 0-6 0v1c0 2.5 1.5 4 4 4z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 10c0-3.3-2.7-6-6-6s-6 2.7-6 6v3c0 2 1.5 4 4 4h4c2.5 0 4-2 4-4v-3z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17v3h10v-3H7z" />
  </svg>
);

const MuayThaiIcon = () => (
  <svg className="w-16 h-16 text-orange-500/90 drop-shadow-[0_0_15px_rgba(249,115,22,0.3)] transition-transform duration-500 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8M12 17v4" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 17v-4c0-3.866-3.134-7-7-7S5 9.134 5 13v4c0 1.105.895 2 2 2h10c1.105 0 2-.895 2-2z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3M9 4l1 2M15 4l-1 2" />
  </svg>
);

const MmaIcon = () => (
  <svg className="w-16 h-16 text-yellow-500/90 drop-shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-transform duration-500 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L4.63 5.16v6.33c0 4.54 3.14 8.79 7.37 9.84l.37.09.37-.09c4.23-1.05 7.37-5.3 7.37-9.84V5.16L12 2z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 10h6M12 7v6M10 14h4" />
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
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selections, setSelections] = useState<Selections>({
    disciplina: null,
    categoria: null,
  });
  const [cart, setCart] = useState<number[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // API data states
  const [productos, setProductos] = useState<ApiProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Estados de autenticación
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<string>("");
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const rol = localStorage.getItem("rol");
    if (token) {
      setIsLoggedIn(true);
      if (rol) {
        setUserRole(rol.toUpperCase());
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");
    setIsLoggedIn(false);
    setUserRole("");
    setShowDropdown(false);
    router.push("/login");
  };

  useEffect(() => {
    if (currentStep === 3) {
      setIsLoading(true);
      fetch(`http://127.0.0.1:8000/productos?disciplina=${selections.disciplina}&categoria=${selections.categoria}`)
        .then((res) => res.json())
        .then((data: ApiProduct[]) => {
          setProductos(data);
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

  const handleReset = () => {
    setSelections({
      disciplina: null,
      categoria: null,
    });
    setCurrentStep(1);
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

  const addToCart = (productId: number, productName: string) => {
    setCart((prev) => [...prev, productId]);
    setNotification(`¡${productName} añadido al carrito!`);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const getDisciplineIcon = (id: string) => {
    switch (id) {
      case "Boxeo":
        return <BoxeoIcon />;
      case "Taekwondo":
        return <Zap className="w-16 h-16 text-orange-500/90 drop-shadow-[0_0_15px_rgba(249,115,22,0.3)] transition-transform duration-500 group-hover:scale-110" strokeWidth={1.25} />;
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

  // Filter products matching BOTH discipline and category
  const filteredProducts = MOCK_PRODUCTS.filter(
    (product) =>
      product.discipline === selections.disciplina &&
      product.category === selections.categoria
  );

  return (
    <main className="flex-grow flex flex-col font-sans">

      {/* Navbar Superior Fijo */}
      <header className="border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div
            id="btn-navbar-logo"
            className="flex items-center space-x-3 group cursor-pointer"
            onClick={handleReset}
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center font-bold text-neutral-950 shadow-[0_0_15px_rgba(234,179,8,0.4)] transition-transform duration-300 group-hover:scale-105">
              CE
            </div>
            <span className="text-xl font-black tracking-wider text-white">
              COMBAT<span className="text-yellow-500">EVOLUTION</span>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            {!isLoggedIn ? (
              <Link
                href="/login"
                className="flex items-center space-x-2 border border-neutral-850 hover:border-yellow-500/35 bg-transparent hover:bg-neutral-800 text-neutral-300 hover:text-white px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 group"
              >
                <svg className="w-4 h-4 text-neutral-400 group-hover:text-yellow-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Iniciar Sesión</span>
              </Link>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-2 border border-neutral-850 hover:border-yellow-500/35 bg-transparent hover:bg-neutral-800 text-neutral-300 hover:text-white px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 group cursor-pointer"
                >
                  <svg className="w-4 h-4 text-neutral-400 group-hover:text-yellow-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Mi Cuenta</span>
                  <svg className={`w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-transform duration-300 ${showDropdown ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showDropdown && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowDropdown(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 rounded-xl border border-neutral-800 bg-neutral-950/95 backdrop-blur-md shadow-[0_10px_25px_rgba(0,0,0,0.5)] z-20 py-1.5 animate-fade-in overflow-hidden">
                      <div className="px-4 py-2 border-b border-neutral-900 text-left">
                        <p className="text-[10px] text-neutral-500 font-semibold uppercase tracking-wider">Rol actual</p>
                        <p className="text-xs font-bold text-yellow-500">{userRole}</p>
                      </div>
                      
                      {(userRole === "ADMIN" || userRole === "VENDEDOR") && (
                        <Link
                          href="/admin/inventario"
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-900/60 transition-colors"
                        >
                          <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
                          </svg>
                          <span>Panel de Control</span>
                        </Link>
                      )}

                      {userRole === "CLIENTE" && (
                        <button
                          onClick={() => {
                            setShowDropdown(false);
                            alert("Función 'Mis Pedidos' próximamente disponible.");
                          }}
                          className="w-full flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-900/60 transition-colors text-left cursor-pointer"
                        >
                          <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 002-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                          </svg>
                          <span>Mis Pedidos</span>
                        </button>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold text-red-400 hover:text-red-350 hover:bg-neutral-900/60 border-t border-neutral-900 transition-colors text-left cursor-pointer"
                      >
                        <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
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
              className="relative p-2.5 rounded-full border border-neutral-800 bg-neutral-900/50 text-neutral-300 hover:text-yellow-500 hover:border-yellow-500/30 transition-all duration-300 group"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-yellow-400 to-amber-500 text-neutral-950 font-bold text-xs flex items-center justify-center rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)] animate-pulse">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Floating Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-neutral-900 to-neutral-950 border border-yellow-500/40 text-white px-5 py-4 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex items-center space-x-3 animate-slide-in-right max-w-sm backdrop-blur-md">
          <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-100">{notification}</p>
            <p className="text-xs text-neutral-400">El producto se agregó a tu pedido.</p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-16 pb-8 px-6 z-10">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs font-semibold tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>
            <span>Ajustador Personalizado v1.2</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight uppercase">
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
                <h2 className="text-xl font-bold text-white uppercase tracking-tight">Selecciona tu Disciplina</h2>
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
                <h2 className="text-xl font-bold text-white uppercase tracking-tight">Selecciona tu Equipo</h2>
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
                  <h2 className="text-2xl font-black tracking-tight text-white uppercase">Resultados de Búsqueda</h2>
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
                    return (
                      <div
                        key={producto.id}
                        className="group relative bg-neutral-900 border border-neutral-800/60 rounded-2xl overflow-hidden flex flex-col h-full hover:scale-105 hover:border-yellow-500/40 hover:shadow-[0_0_30px_rgba(234,179,8,0.08)] transition-all duration-300"
                      >
                        {/* Categoría badge */}
                        <div className="absolute top-4 left-4 z-20">
                          <span className="text-[9px] uppercase tracking-widest bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2.5 py-1 rounded-full font-bold backdrop-blur-sm">
                            {producto.categoria}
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
                              onClick={() => addToCart(producto.id, producto.nombre)}
                              className="cursor-pointer bg-neutral-950 border border-neutral-800 text-neutral-200 hover:bg-yellow-500 hover:border-yellow-500 hover:text-neutral-950 font-bold text-xs uppercase px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition-all duration-300 shadow-sm"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                              </svg>
                              <span>Añadir</span>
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
                    No se encontraron productos para <strong className="text-neutral-400">{selections.disciplina} &gt; {selections.categoria}</strong>. Verifica que la API esté activa en <code className="text-yellow-500/80">127.0.0.1:8000</code>.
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
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded bg-yellow-500 text-neutral-950 font-bold flex items-center justify-center text-[10px]">
              CE
            </div>
            <span className="font-bold text-white tracking-wider">COMBAT EVOLUTION</span>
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