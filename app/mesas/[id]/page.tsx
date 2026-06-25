"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Lock, Plus, ShoppingBag, Receipt, Armchair, Clock, Loader2, ArrowLeft, Package, Minus, X, Search } from "lucide-react";
import Link from "next/link";

interface ProductoAgregado {
  idProducto: string;
  nombre: string;
  precio: number;
  cantidad?: number;
}

interface Mesa {
  _id: string;
  nombre: string;
  estado: "abierta" | "cerrada";
  horaApertura: string;
  productosAgregados: ProductoAgregado[];
  total: number;
}

interface Producto {
  _id: string;
  nombre: string;
  precio: number;
}

function formatearHora(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatearMoneda(valor: number): string {
  return valor.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  });
}

export default function DetalleMesa({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();

  const [id, setId] = useState<string>("");
  const [mesa, setMesa] = useState<Mesa | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);

  const [agregando, setAgregando] = useState<Set<string>>(new Set());
  const [restando, setRestando] = useState<Set<string>>(new Set());
  const [cerrando, setCerrando] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    params.then(({ id }) => setId(id));
  }, [params]);

  const cargarDatos = useCallback(async (mesaId: string) => {
    setCargando(true);
    try {
      const [resMesa, resProductos] = await Promise.all([
        fetch(`/api/mesas/${mesaId}`),
        fetch("/api/productos"),
      ]);
      const [dataMesa, dataProductos] = await Promise.all([
        resMesa.json(),
        resProductos.json(),
      ]);
      setMesa(dataMesa);
      setProductos(dataProductos);
    } catch {
      console.error("Error al cargar datos de la mesa.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (id) cargarDatos(id);
  }, [id, cargarDatos]);

  async function agregarProducto(producto: Producto) {
    if (!mesa) return;
    setAgregando((prev) => new Set(prev).add(producto._id));
    try {
      await fetch(`/api/mesas/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idProducto: producto._id,
          nombre: producto.nombre,
          precio: producto.precio,
        }),
      });

      setMesa((prev) => {
        if (!prev) return prev;
        
        const index = prev.productosAgregados.findIndex(p => p.idProducto === producto._id);
        const nuevosProductos = [...prev.productosAgregados];
        
        if (index >= 0) {
          nuevosProductos[index] = {
            ...nuevosProductos[index],
            cantidad: (nuevosProductos[index].cantidad || 1) + 1
          };
        } else {
          nuevosProductos.push({
            idProducto: producto._id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
          });
        }
        
        return {
          ...prev,
          productosAgregados: nuevosProductos,
          total: prev.total + producto.precio,
        };
      });
    } catch {
      console.error("Error al agregar producto.");
    } finally {
      setAgregando((prev) => {
        const siguiente = new Set(prev);
        siguiente.delete(producto._id);
        return siguiente;
      });
    }
  }

  async function restarProducto(idProducto: string, precio: number) {
    if (!mesa) return;
    setRestando((prev) => new Set(prev).add(idProducto));
    
    try {
      await fetch(`/api/mesas/${id}/restar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idProducto, precio }),
      });

      setMesa((prev) => {
        if (!prev) return prev;
        
        const index = prev.productosAgregados.findIndex(p => p.idProducto === idProducto);
        let nuevosProductos = [...prev.productosAgregados];
        
        if (index >= 0) {
          const nuevaCantidad = (nuevosProductos[index].cantidad || 1) - 1;
          if (nuevaCantidad <= 0) {
            nuevosProductos.splice(index, 1);
          } else {
            nuevosProductos[index] = {
              ...nuevosProductos[index],
              cantidad: nuevaCantidad
            };
          }
        }
        
        return {
          ...prev,
          productosAgregados: nuevosProductos,
          total: Math.max(0, prev.total - precio),
        };
      });
    } catch {
      console.error("Error al restar producto.");
    } finally {
      setRestando((prev) => {
        const siguiente = new Set(prev);
        siguiente.delete(idProducto);
        return siguiente;
      });
    }
  }

  async function cerrarMesa() {
    if (!confirm("¿Confirma el cierre definitivo de esta mesa?")) return;
    setCerrando(true);
    try {
      await fetch(`/api/mesas/${id}/cerrar`, { method: "POST" });
      router.push("/");
    } catch {
      console.error("Error al cerrar la mesa.");
      setCerrando(false);
    }
  }

  async function cancelarMesa() {
    if (!confirm("¿Estás seguro de cancelar esta mesa? Se eliminará por completo sin registrarse en el historial.")) return;
    setCancelando(true);
    try {
      await fetch(`/api/mesas/${id}`, { method: "DELETE" });
      router.push("/");
    } catch {
      console.error("Error al cancelar la mesa.");
      setCancelando(false);
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-zinc-400">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
          <p className="text-sm font-medium">Conectando con la mesa...</p>
        </div>
      </div>
    );
  }

  if (!mesa) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-zinc-100">
        <div className="text-center space-y-5 bg-zinc-900/50 p-10 rounded-3xl border border-zinc-800">
          <Armchair className="w-12 h-12 text-zinc-600 mx-auto" />
          <div>
            <p className="text-xl font-bold text-zinc-200">Mesa No Encontrada</p>
            <p className="text-sm text-zinc-500 mt-1">La mesa fue cerrada o no existe.</p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold rounded-xl transition-colors mt-2"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al Panel
          </Link>
        </div>
      </div>
    );
  }

  const productosFiltrados = productos.filter((p: Producto) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-10 bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-800/80 px-4 py-4 md:px-8 md:py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link 
              href="/" 
              className="p-2 sm:-ml-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              title="Volver atrás"
            >
              <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </Link>
            <div className="hidden sm:flex p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Armchair className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
                {mesa.nombre}
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-1 rounded-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                  Activa
                </span>
              </h1>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium mt-1">
                <Clock className="w-3.5 h-3.5" />
                Abierta hoy a las {formatearHora(mesa.horaApertura)}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto w-full px-4 py-6 md:px-8 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        
        {/* Columna Izquierda: Cuenta Activa */}
        <section className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-32">
          {/* Card Cuenta */}
          <div className="bg-zinc-900/50 border border-zinc-800/60 rounded-2xl flex-1 flex flex-col shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-zinc-900/80 border-b border-zinc-800/60 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-zinc-400" />
                Resumen de Cuenta
              </h2>
              <span className="text-xs font-medium text-zinc-500 bg-zinc-950 px-2 py-1 rounded-md border border-zinc-800">
                {mesa.productosAgregados.length} items
              </span>
            </div>

            <div className="p-6 flex-1 max-h-[40vh] overflow-y-auto custom-scrollbar">
              {mesa.productosAgregados.length === 0 ? (
                <div className="text-center py-10 flex flex-col items-center">
                  <div className="bg-zinc-800/50 p-4 rounded-full mb-3">
                    <ShoppingBag className="w-6 h-6 text-zinc-600" />
                  </div>
                  <p className="text-sm text-zinc-400 font-medium">Cuenta en cero</p>
                  <p className="text-xs text-zinc-600 mt-1">Agrega productos del catálogo.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {mesa.productosAgregados.map((item, index) => {
                    const cantidad = item.cantidad || 1;
                    return (
                      <div
                        key={`${item.idProducto}-${index}`}
                        className="flex items-center justify-between py-3.5 border-b border-zinc-800/50 last:border-0 group"
                      >
                        <div className="flex items-center gap-4">
                          {/* Stepper UX */}
                          <div className="flex items-center gap-1 bg-zinc-900/80 rounded-lg p-1 border border-zinc-700/50 shadow-inner">
                            <button
                              onClick={() => restarProducto(item.idProducto, item.precio)}
                              disabled={restando.has(item.idProducto)}
                              className="w-7 h-7 flex items-center justify-center rounded-md text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors disabled:opacity-50 active:scale-95"
                              title="Restar unidad"
                            >
                              {restando.has(item.idProducto) ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-red-400" />
                              ) : (
                                <Minus className="w-4 h-4" />
                              )}
                            </button>
                            <span className="text-base font-black text-indigo-400 min-w-[28px] text-center select-none">
                              {cantidad}
                            </span>
                            <button
                              onClick={() => agregarProducto({ _id: item.idProducto, nombre: item.nombre, precio: item.precio })}
                              disabled={agregando.has(item.idProducto)}
                              className="w-7 h-7 flex items-center justify-center rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-colors disabled:opacity-50 active:scale-95"
                              title="Sumar unidad"
                            >
                              {agregando.has(item.idProducto) ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                              ) : (
                                <Plus className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                          
                          <span className="text-zinc-200 text-sm font-medium">{item.nombre}</span>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <span className="text-zinc-300 text-sm font-semibold tabular-nums">
                            {formatearMoneda(item.precio * cantidad)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Total Footer */}
            <div className="p-6 bg-zinc-950 border-t border-zinc-800/60">
              <div className="flex items-end justify-between">
                <p className="text-sm font-semibold text-zinc-500 uppercase tracking-widest">Total a Pagar</p>
                <p className="text-4xl font-extrabold text-emerald-400 tracking-tight drop-shadow-[0_0_10px_rgba(52,211,153,0.15)]">
                  {formatearMoneda(mesa.total)}
                </p>
              </div>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="space-y-3">
            <button
              onClick={cerrarMesa}
              disabled={cerrando || cancelando}
              className="group relative w-full flex items-center justify-center gap-3 bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-bold text-lg py-5 rounded-2xl transition-all shadow-lg shadow-red-900/20 overflow-hidden"
            >
              {cerrando ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Procesando Pago...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Cerrar y Facturar Mesa
                </>
              )}
              {!cerrando && (
                <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              )}
            </button>

            <button
              onClick={cancelarMesa}
              disabled={cerrando || cancelando}
              className="group w-full flex items-center justify-center gap-2 bg-transparent hover:bg-zinc-900 disabled:bg-zinc-950 disabled:text-zinc-700 disabled:border-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 font-semibold text-sm py-3.5 rounded-xl transition-all"
            >
              {cancelando ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Cancelando...
                </>
              ) : (
                <>
                  <X className="w-4 h-4 group-hover:scale-110 transition-transform text-red-500/70 group-hover:text-red-400" />
                  Cancelar Mesa (Descartar)
                </>
              )}
            </button>
          </div>
        </section>

        {/* Columna Derecha: Catálogo interactivo */}
        <section className="lg:col-span-7 bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-4 md:p-8 shadow-sm flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Catálogo de Productos
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Buscar para agregar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
              />
            </div>
          </div>

          {productos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-zinc-900/50 rounded-xl border border-dashed border-zinc-700">
              <Package className="w-10 h-10 text-zinc-600 mb-3" />
              <p className="text-sm font-medium text-zinc-300">Catálogo Vacío</p>
              <p className="text-xs text-zinc-500 mb-4 text-center px-4">Agrega productos desde la sección de Catálogo.</p>
              <Link href="/productos" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 px-4 py-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors">
                Configurar Productos
              </Link>
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-center bg-zinc-900/20 border border-zinc-800/40 border-dashed rounded-2xl">
              <Search className="w-8 h-8 text-zinc-600 mb-3" />
              <p className="text-zinc-400 text-sm">No se encontraron productos para "{busqueda}".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productosFiltrados.map((producto: Producto) => {
                const estaAgregando = agregando.has(producto._id);
                return (
                  <button
                    key={producto._id}
                    onClick={() => agregarProducto(producto)}
                    disabled={estaAgregando}
                    className="
                      group relative flex flex-col items-start gap-2
                      bg-zinc-800/40 hover:bg-zinc-800 active:scale-95
                      disabled:opacity-60 disabled:cursor-not-allowed
                      border border-zinc-800/60 hover:border-indigo-500/50
                      rounded-xl p-4 text-left shadow-sm
                      transition-all duration-200 overflow-hidden
                    "
                  >
                    {estaAgregando && (
                      <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm z-10">
                        <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                      </div>
                    )}
                    
                    <div className="bg-zinc-900 p-2 rounded-lg border border-zinc-800 group-hover:border-indigo-500/30 transition-colors">
                      <Plus className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    
                    <div className="mt-1">
                      <h3 className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors leading-tight mb-1 line-clamp-2">
                        {producto.nombre}
                      </h3>
                      <p className="text-xs text-indigo-300 font-bold tabular-nums">
                        {formatearMoneda(producto.precio)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
