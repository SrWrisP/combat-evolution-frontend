"use client";

import { useEffect, useState } from "react";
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

export default function Inventario() {
  const [productos, setProductos] = useState<ApiProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProductos = async () => {
    setIsLoading(true);
    try {
      // Petición paginada por defecto (primeros 100 productos para prever DOS y optimizar)
      const response = await fetch("http://127.0.0.1:8000/productos?limit=100");
      if (response.ok) {
        const data = await response.json();
        setProductos(data);
      } else {
        console.error("Error al obtener inventario:", response.statusText);
      }
    } catch (error) {
      console.error("Error de conexión:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const handleDelete = async (id: string, nombre: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar el producto "${nombre}"? Esta acción eliminará permanentemente todas sus variantes y datos.`)) {
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/productos/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        // Refrescar la lista local filtrando el ID eliminado
        setProductos((prev) => prev.filter((p) => p.id !== id));
        alert("Producto eliminado correctamente.");
      } else {
        const errText = await response.text();
        alert(`No se pudo eliminar el producto: ${response.status} - ${errText}`);
      }
    } catch (error) {
      console.error("Error al eliminar producto:", error);
      alert("Error de red al intentar eliminar el producto.");
    }
  };

  const getStockTotal = (variantes: ApiVariante[]): number => {
    if (!variantes) return 0;
    return variantes.reduce((sum, v) => sum + v.stock, 0);
  };

  // Helper para obtener el precio representativo (el primero de sus variantes)
  const getPrecioRango = (variantes: ApiVariante[]): string => {
    if (!variantes || variantes.length === 0) return "Sin precio";
    const precios = variantes.map(v => v.precio);
    const min = Math.min(...precios);
    const max = Math.max(...precios);
    
    const formatCOP = (val: number) => {
      return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0,
      }).format(val);
    };

    if (min === max) {
      return formatCOP(min);
    }
    return `${formatCOP(min)} - ${formatCOP(max)}`;
  };

  return (
    <main className="flex-grow flex flex-col font-sans pb-20">
      {/* Header / Navbar */}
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
            <Link
              href="/admin/nuevo-producto"
              className="bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-350 hover:to-amber-450 text-neutral-950 text-xs font-extrabold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all duration-300 shadow-[0_4px_12px_rgba(234,179,8,0.2)]"
            >
              + Agregar Producto
            </Link>
          </div>
        </div>
      </header>

      {/* Control / Statistics Section */}
      <section className="relative z-10 py-12 px-6 max-w-7xl mx-auto w-full">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-neutral-900 pb-6 gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-[10px] font-bold tracking-widest uppercase mb-2">
                Panel de Administración
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white uppercase">
                Control de <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">Inventario</span>
              </h1>
              <p className="text-xs text-neutral-400 mt-1 max-w-xl">
                Visualiza todos los productos del catálogo, monitorea niveles de stock agregados y elimina o edita recursos en tiempo real.
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-neutral-900/35 border border-neutral-900 rounded-2xl p-5 backdrop-blur-md flex flex-col">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Total Productos</span>
              <span className="text-2xl font-black text-white font-mono mt-1">{productos.length}</span>
            </div>
            <div className="bg-neutral-900/35 border border-neutral-900 rounded-2xl p-5 backdrop-blur-md flex flex-col">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Stock Global</span>
              <span className="text-2xl font-black text-yellow-500 font-mono mt-1">
                {productos.reduce((sum, p) => sum + getStockTotal(p.variantes), 0)} unidades
              </span>
            </div>
            <div className="bg-neutral-900/35 border border-neutral-900 rounded-2xl p-5 backdrop-blur-md flex flex-col">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Sin Stock</span>
              <span className="text-2xl font-black text-red-500 font-mono mt-1">
                {productos.filter(p => getStockTotal(p.variantes) === 0).length} productos
              </span>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-neutral-900/20 border border-neutral-900 rounded-3xl overflow-hidden backdrop-blur-md">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <svg className="animate-spin h-8 w-8 text-yellow-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest font-mono">Cargando inventario...</span>
              </div>
            ) : productos.length === 0 ? (
              <div className="text-center py-20 space-y-4">
                <div className="w-16 h-16 rounded-full bg-neutral-950/60 border border-neutral-850 flex items-center justify-center text-neutral-500 mx-auto">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-neutral-300 uppercase tracking-wider">No hay productos en inventario</p>
                  <p className="text-xs text-neutral-500">Comienza agregando un producto nuevo al catálogo.</p>
                </div>
                <Link
                  href="/admin/nuevo-producto"
                  className="inline-block bg-neutral-900 border border-neutral-800 hover:border-yellow-500/20 text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-xl transition-all duration-300 text-yellow-500"
                >
                  Agregar Primer Producto
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-900 bg-neutral-950/40 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-mono">
                      <th className="py-5 px-6">Imagen</th>
                      <th className="py-5 px-6">Nombre</th>
                      <th className="py-5 px-6">Disciplina</th>
                      <th className="py-5 px-6">Categoría</th>
                      <th className="py-5 px-6">Precio Rango</th>
                      <th className="py-5 px-6 text-center">Stock Total</th>
                      <th className="py-5 px-6 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-900/60 text-sm">
                    {productos.map((producto) => {
                      const totalStock = getStockTotal(producto.variantes);
                      // Extraer disciplina del atributo de la primera variante
                      const disciplina = producto.variantes?.[0]?.atributos?.disciplina || "N/A";
                      
                      return (
                        <tr
                          key={producto.id}
                          className="hover:bg-neutral-900/10 transition-colors duration-200"
                        >
                          {/* Miniatura Imagen */}
                          <td className="py-4 px-6">
                            <div className="w-12 h-12 rounded-xl bg-neutral-950 border border-neutral-850 overflow-hidden flex items-center justify-center shrink-0 relative group">
                              {producto.imagen_url ? (
                                <img
                                  src={producto.imagen_url}
                                  alt={producto.nombre}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <svg className="w-5 h-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              )}
                            </div>
                          </td>

                          {/* Nombre / ID */}
                          <td className="py-4 px-6 font-semibold text-white">
                            <div className="flex flex-col">
                              <span>{producto.nombre}</span>
                              <span className="text-[10px] text-neutral-600 font-mono select-all mt-0.5">{producto.id}</span>
                            </div>
                          </td>

                          {/* Disciplina */}
                          <td className="py-4 px-6 text-neutral-300">
                            <span className="bg-yellow-500/5 border border-yellow-500/10 text-yellow-500/90 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-lg">
                              {disciplina}
                            </span>
                          </td>

                          {/* Categoría */}
                          <td className="py-4 px-6 text-neutral-300">
                            <span className="bg-amber-500/5 border border-amber-500/10 text-amber-500/90 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-lg">
                              {producto.categoria}
                            </span>
                          </td>

                          {/* Precio Rango */}
                          <td className="py-4 px-6 font-mono text-xs text-neutral-300">
                            {getPrecioRango(producto.variantes)}
                          </td>

                          {/* Stock Total */}
                          <td className="py-4 px-6 text-center font-mono font-semibold">
                            {totalStock === 0 ? (
                              <span className="text-red-500 font-bold">Sin Stock</span>
                            ) : totalStock <= 5 ? (
                              <span className="text-amber-500 font-bold">{totalStock} (Bajo)</span>
                            ) : (
                              <span className="text-green-400">{totalStock}</span>
                            )}
                          </td>

                          {/* Acciones */}
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              {/* Botón Editar */}
                              <Link
                                href={`/admin/editar-producto/${producto.id}`}
                                className="p-2 bg-neutral-950 border border-neutral-850 text-neutral-400 hover:text-yellow-500 hover:border-yellow-500/20 rounded-xl transition-all duration-200"
                                title="Editar producto"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </Link>
                              
                              {/* Botón Eliminar */}
                              <button
                                onClick={() => handleDelete(producto.id, producto.nombre)}
                                className="p-2 bg-neutral-950 border border-neutral-850 text-neutral-400 hover:text-red-500 hover:border-red-500/20 hover:bg-red-500/5 rounded-xl transition-all duration-200"
                                title="Eliminar producto"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
