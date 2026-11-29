"use client";

import { useState } from "react";
import Link from "next/link";

interface Variant {
  talla: string;
  precio: number;
  stock: number;
}

interface ProductData {
  nombre: string;
  descripcion: string;
  disciplina: string;
  categoria: string;
  imagen_url: string;
  variantes: Variant[];
}

export default function NuevoProducto() {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [disciplina, setDisciplina] = useState("Boxeo");
  const [categoria, setCategoria] = useState("Guantes");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [variantes, setVariantes] = useState<Variant[]>([
    { talla: "", precio: 0, stock: 0 },
  ]);

  const [showJsonModal, setShowJsonModal] = useState(false);
  const [generatedJson, setGeneratedJson] = useState<string>("");
  const [copySuccess, setCopySuccess] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const temporaryUrl = URL.createObjectURL(file);
      setImagePreview(temporaryUrl);
    }
  };

  const handleAddVariant = () => {
    setVariantes([...variantes, { talla: "", precio: 0, stock: 0 }]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variantes.length > 1) {
      setVariantes(variantes.filter((_, i) => i !== index));
    }
  };

  const handleVariantChange = (
    index: number,
    field: keyof Variant,
    value: string | number
  ) => {
    const updated = variantes.map((v, i) => {
      if (i === index) {
        return { ...v, [field]: value };
      }
      return v;
    });
    setVariantes(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageFile) {
      alert("Por favor, selecciona una imagen para el producto.");
      return;
    }

    const variantesPayload = variantes.map((v, index) => ({
      sku: `${nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${v.talla.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "unica"}-${Date.now()}-${index}`,
      precio: Number(v.precio),
      stock: Number(v.stock),
      atributos: {
        talla: v.talla,
        disciplina,
        categoria,
      },
    }));

    const formData = new FormData();
    formData.append("nombre", nombre);
    formData.append("descripcion", descripcion);
    formData.append("variantes", JSON.stringify(variantesPayload));
    formData.append("file", imageFile);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/productos", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        // Limpiar el formulario si la respuesta es exitosa
        setNombre("");
        setDescripcion("");
        setDisciplina("Boxeo");
        setCategoria("Guantes");
        setImagePreview(null);
        setImageFile(null);
        setVariantes([{ talla: "", precio: 0, stock: 0 }]);

        setGeneratedJson(JSON.stringify({ nombre, descripcion, variantes: variantesPayload }, null, 2));
        setShowJsonModal(true);
      } else {
        const errorText = await response.text();
        alert(`Error al guardar el producto: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Error al guardar el producto:", error);
      alert("Error de red o conexión al intentar guardar el producto.");
    }
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(generatedJson);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <main className="flex-grow flex flex-col font-sans">
      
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
          </div>
        </div>
      </header>

      {/* Main Admin Section */}
      <section className="relative z-10 flex-grow py-12 px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Header Panel */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-neutral-900 pb-6 gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-[10px] font-bold tracking-widest uppercase mb-2">
                Panel de Administración
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white uppercase">
                Agregar <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">Nuevo Producto</span>
              </h1>
              <p className="text-xs text-neutral-400 mt-1 max-w-xl">
                Crea un nuevo producto en el catálogo e inicializa sus variantes de talla, precio y stock.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* COLUMN 1: Base Data (Left) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-neutral-900/40 border border-neutral-900 rounded-2xl p-6 md:p-8 space-y-6 backdrop-blur-md">
                <div className="border-b border-neutral-800 pb-4">
                  <h2 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-yellow-500 rounded-full" />
                    Información Base del Producto
                  </h2>
                </div>

                {/* Product Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
                    Nombre del Producto
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Guantes de Muay Thai Tailandia Pro"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none placeholder-neutral-600"
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
                    Descripción
                  </label>
                  <textarea
                    required
                    placeholder="Describe los materiales, construcción, nivel de protección, ergonomía y uso recomendado del producto..."
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none resize-none h-32 placeholder-neutral-600"
                  />
                </div>

                {/* Grid for Discipline and Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Discipline Selector */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
                      Disciplina
                    </label>
                    <div className="relative">
                      <select
                        value={disciplina}
                        onChange={(e) => setDisciplina(e.target.value)}
                        className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none appearance-none cursor-pointer"
                      >
                        <option value="Boxeo">Boxeo</option>
                        <option value="Muay Thai">Muay Thai</option>
                        <option value="MMA">MMA</option>
                        <option value="BJJ">BJJ</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Category Selector */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
                      Categoría
                    </label>
                    <div className="relative">
                      <select
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                        className="w-full bg-neutral-950 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-xl px-4 py-3 text-sm transition-all duration-200 outline-none appearance-none cursor-pointer"
                      >
                        <option value="Guantes">Guantes</option>
                        <option value="Canilleras">Canilleras</option>
                        <option value="Ropa">Ropa</option>
                        <option value="Accesorios">Accesorios</option>
                        <option value="Gi">BJJ Gi</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Image Upload Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">
                    Imagen del Producto
                  </label>
                  <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-800 hover:border-yellow-500/40 bg-neutral-950/40 hover:bg-neutral-950/60 rounded-2xl p-6 min-h-[160px] cursor-pointer transition-all duration-300 relative group overflow-hidden"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      id="file-upload"
                      onChange={handleImageChange}
                    />
                    {imagePreview ? (
                      <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-neutral-950">
                        <img
                          src={imagePreview}
                          alt="Vista previa"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center space-y-2">
                          <svg className="w-8 h-8 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="text-xs font-bold text-white uppercase tracking-wider">Cambiar Imagen</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center space-y-3 text-center">
                        <div className="w-12 h-12 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 group-hover:text-yellow-500 group-hover:border-yellow-500/20 transition-all duration-300">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-neutral-300 uppercase tracking-wider">Haz clic para seleccionar imagen</p>
                          <p className="text-[10px] text-neutral-500">Formatos soportados: PNG, JPG, WEBP (Máx 5MB)</p>
                        </div>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>

            {/* COLUMN 2: Variants (Right) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-neutral-900/40 border border-neutral-900 rounded-2xl p-6 md:p-8 space-y-6 backdrop-blur-md">
                <div className="border-b border-neutral-800 pb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-amber-500 rounded-full" />
                    Variantes y Tallas
                  </h2>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {variantes.length} creadas
                  </span>
                </div>

                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                  {variantes.map((variante, index) => (
                    <div
                      key={index}
                      className="p-4 bg-neutral-950/60 border border-neutral-800/60 rounded-xl space-y-3 relative group/row hover:border-neutral-700/60 transition-colors duration-200"
                    >
                      {/* Variant Title / Remove Button */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-mono">
                          Variante #{index + 1}
                        </span>
                        {variantes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(index)}
                            className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                            title="Eliminar variante"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {/* Variant Fields Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Size / Ounces */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block">
                            Talla / Oz
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. M, XL, 14oz"
                            value={variante.talla}
                            onChange={(e) => handleVariantChange(index, "talla", e.target.value)}
                            className="w-full bg-neutral-900 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-lg px-3 py-2 text-xs font-mono transition-all outline-none"
                          />
                        </div>

                        {/* Price */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block">
                            Precio (COP)
                          </label>
                          <input
                            type="number"
                            required
                            min="0"
                            placeholder="Precio"
                            value={variante.precio || ""}
                            onChange={(e) => handleVariantChange(index, "precio", Number(e.target.value))}
                            className="w-full bg-neutral-900 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-lg px-3 py-2 text-xs font-mono transition-all outline-none"
                          />
                        </div>

                        {/* Stock */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block">
                            Stock
                          </label>
                          <input
                            type="number"
                            required
                            min="0"
                            placeholder="Stock"
                            value={variante.stock || ""}
                            onChange={(e) => handleVariantChange(index, "stock", Number(e.target.value))}
                            className="w-full bg-neutral-900 border border-neutral-800/80 focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/80 text-white rounded-lg px-3 py-2 text-xs font-mono transition-all outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Variant Button */}
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="w-full border border-dashed border-neutral-800 hover:border-yellow-500/40 bg-neutral-950/20 text-neutral-400 hover:text-yellow-500 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>+ Añadir otra variante</span>
                </button>
              </div>
            </div>

            {/* Bottom Actions Row */}
            <div className="lg:col-span-12 pt-4 flex flex-col sm:flex-row items-center justify-end gap-4 border-t border-neutral-900">
              <Link
                href="/"
                className="w-full sm:w-auto text-center border border-neutral-800 text-neutral-400 hover:text-white px-8 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                className="w-full sm:w-auto bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-350 hover:to-amber-450 text-neutral-950 px-10 py-3.5 rounded-xl text-sm font-extrabold uppercase tracking-wider shadow-[0_5px_20px_rgba(234,179,8,0.25)] hover:shadow-[0_5px_25px_rgba(234,179,8,0.35)] transition-all duration-350 transform hover:-translate-y-0.5"
              >
                Guardar Producto
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* JSON Viewer Modal (Aesthetic Wow Factor) */}
      {showJsonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-[0_25px_60px_rgba(0,0,0,0.8)] relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600" />
            
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                  Producto Guardado Exitosamente
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">El siguiente payload JSON fue enviado y registrado con éxito en el backend.</p>
              </div>
              <button
                onClick={() => setShowJsonModal(false)}
                className="text-neutral-500 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="relative">
              <pre className="bg-neutral-950 rounded-2xl p-5 text-xs font-mono text-green-400 overflow-x-auto max-h-[300px] border border-neutral-800/80 shadow-inner">
                {generatedJson}
              </pre>
              
              <button
                onClick={handleCopyJson}
                className="absolute top-4 right-4 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white p-2 rounded-lg text-xs transition-all flex items-center space-x-1.5"
              >
                {copySuccess ? (
                  <>
                    <svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-green-400 font-bold">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m-6 4h6m-6 4h6" />
                    </svg>
                    <span>Copiar JSON</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setShowJsonModal(false)}
                className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-colors duration-200"
              >
                Cerrar Ventana
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-neutral-900 bg-neutral-950 py-8 px-6 text-neutral-500 text-xs mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded bg-yellow-500 text-neutral-950 font-bold flex items-center justify-center text-[10px]">
              CE
            </div>
            <span className="font-bold text-white tracking-wider">COMBAT EVOLUTION</span>
          </div>
          <p className="text-center md:text-left">
            &copy; {new Date().getFullYear()} Combat Evolution. Panel Administrativo.
          </p>
        </div>
      </footer>
    </main>
  );
}
