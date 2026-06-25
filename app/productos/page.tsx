"use client";

import { useState, useEffect, useCallback } from "react";
import { Package, Search, Plus, Edit2, Trash2, X, Loader2, Layers } from "lucide-react";

interface Producto {
  _id: string;
  nombre: string;
  precio: number;
}

function formatearMoneda(valor: number): string {
  return valor.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  });
}

export default function PaginaProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");

  // Form
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [guardando, setGuardando] = useState(false);
  
  // Edit
  const [editando, setEditando] = useState<Producto | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editPrecio, setEditPrecio] = useState("");
  const [guardandoEdit, setGuardandoEdit] = useState(false);

  // Delete
  const [eliminando, setEliminando] = useState<string | null>(null);

  const cargarProductos = useCallback(async () => {
    setCargando(true);
    try {
      const res = await fetch("/api/productos");
      const data = await res.json();
      setProductos(data);
    } catch {
      console.error("Error al cargar productos.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  async function agregarProducto(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim() || !precio) return;
    setGuardando(true);
    try {
      await fetch("/api/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          precio: parseFloat(precio),
        }),
      });
      setNombre("");
      setPrecio("");
      await cargarProductos();
    } catch {
      console.error("Error al agregar producto.");
    } finally {
      setGuardando(false);
    }
  }

  function abrirEdicion(producto: Producto) {
    setEditando(producto);
    setEditNombre(producto.nombre);
    setEditPrecio(String(producto.precio));
  }

  function cerrarEdicion() {
    setEditando(null);
    setEditNombre("");
    setEditPrecio("");
  }

  async function guardarEdicion(e: React.FormEvent) {
    e.preventDefault();
    if (!editando || !editNombre.trim() || !editPrecio) return;
    setGuardandoEdit(true);
    try {
      await fetch(`/api/productos/${editando._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: editNombre.trim(),
          precio: parseFloat(editPrecio),
        }),
      });
      cerrarEdicion();
      await cargarProductos();
    } catch {
      console.error("Error al actualizar producto.");
    } finally {
      setGuardandoEdit(false);
    }
  }

  async function eliminarProducto(id: string, nombreProducto: string) {
    if (!confirm(`¿Estás seguro de eliminar "${nombreProducto}" del catálogo?`)) return;
    setEliminando(id);
    try {
      await fetch(`/api/productos/${id}`, { method: "DELETE" });
      await cargarProductos();
    } catch {
      console.error("Error al eliminar producto.");
    } finally {
      setEliminando(null);
    }
  }

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col relative">
      <header className="sticky top-0 z-10 bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-800/80 px-4 py-4 md:px-8 md:py-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
            <Package className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-100">Catálogo de Productos</h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              Administra los ítems y precios disponibles para las mesas
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        
        {/* Formulario Lateral */}
        <section className="lg:col-span-4 bg-zinc-900/50 border border-zinc-800/60 rounded-2xl p-6 shadow-sm lg:sticky lg:top-32">
          <h2 className="text-base font-semibold text-zinc-200 mb-5 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-400" />
            Nuevo Ítem
          </h2>
          <form onSubmit={agregarProducto} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                Nombre del Producto
              </label>
              <input
                type="text"
                placeholder="Ej. Cerveza Artesanal"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                Precio Unitario
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">$</span>
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  step="1"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-8 pr-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                />
              </div>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={guardando || !nombre.trim() || !precio}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-3 rounded-xl transition-all shadow-md shadow-indigo-900/20"
              >
                {guardando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Guardar Ítem
              </button>
            </div>
          </form>
        </section>

        {/* Lista Central */}
        <section className="lg:col-span-8">
          <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-zinc-800/60 bg-zinc-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center justify-between sm:justify-start gap-4">
                <h2 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-zinc-400" />
                  Listado General
                </h2>
                <span className="bg-zinc-800 px-2.5 py-0.5 rounded-md text-xs font-medium text-zinc-400 border border-zinc-700">
                  {productosFiltrados.length} ítems
                </span>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Buscar producto..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                />
              </div>
            </div>

            {cargando ? (
              <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500 mb-3" />
                <p className="text-sm">Cargando catálogo...</p>
              </div>
            ) : productos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-4">
                <Package className="w-10 h-10 text-zinc-700 mb-4" />
                <h3 className="text-base font-medium text-zinc-300 mb-1">Catálogo vacío</h3>
                <p className="text-sm text-zinc-500 text-center">
                  Usa el formulario de la izquierda para comenzar a añadir productos.
                </p>
              </div>
            ) : productosFiltrados.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-4">
                <Search className="w-8 h-8 text-zinc-600 mb-3" />
                <p className="text-sm text-zinc-400 text-center">
                  No se encontraron productos para "{busqueda}".
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {productosFiltrados.map((producto) => {
                  const inicial = producto.nombre.charAt(0).toUpperCase();
                  return (
                    <div
                      key={producto._id}
                      className="flex items-center justify-between px-5 py-4 bg-zinc-900/50 hover:bg-zinc-800/80 border border-zinc-800/60 hover:border-indigo-500/30 rounded-2xl transition-all duration-300 group shadow-sm hover:shadow-md"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-lg shadow-inner group-hover:scale-105 transition-transform">
                          {inicial}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-zinc-100 group-hover:text-white transition-colors">
                            {producto.nombre}
                          </span>
                          <span className="text-xs text-zinc-500 font-medium mt-0.5">
                            REF: {producto._id.slice(-6).toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 sm:gap-6">
                        <div className="px-3.5 py-1.5 bg-zinc-950 rounded-lg border border-zinc-800/80 shadow-inner">
                          <span className="text-sm font-bold text-indigo-400 tabular-nums">
                            {formatearMoneda(producto.precio)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => abrirEdicion(producto)}
                            className="w-9 h-9 flex items-center justify-center text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl border border-transparent hover:border-indigo-500/20 transition-all active:scale-95"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => eliminarProducto(producto._id, producto.nombre)}
                            disabled={eliminando === producto._id}
                            className="w-9 h-9 flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl border border-transparent hover:border-red-500/20 transition-all disabled:opacity-50 active:scale-95"
                            title="Eliminar"
                          >
                            {eliminando === producto._id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-red-400" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Modal Edición */}
      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-indigo-400" />
                Editar Producto
              </h3>
              <button
                onClick={cerrarEdicion}
                className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={guardarEdicion} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Nombre
                </label>
                <input
                  type="text"
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Precio Unitario
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={editPrecio}
                  onChange={(e) => setEditPrecio(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={cerrarEdicion}
                  className="flex-1 py-2.5 rounded-xl border border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-sm font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardandoEdit || !editNombre.trim() || !editPrecio}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 flex items-center justify-center gap-2 text-white text-sm font-semibold transition-colors shadow-md"
                >
                  {guardandoEdit && <Loader2 className="w-4 h-4 animate-spin" />}
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
