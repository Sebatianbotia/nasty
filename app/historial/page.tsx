"use client";

import { useState, useEffect, useCallback } from "react";
import { History, Search, Loader2, ChevronLeft, ChevronRight, Eye, X, Clock, Receipt, ShoppingBag, Filter } from "lucide-react";

interface ProductoAgregado {
  idProducto: string;
  nombre: string;
  precio: number;
  cantidad?: number;
}

interface RegistroHistorial {
  _id: string;
  nombre: string;
  horaCierre: string;
  horaApertura?: string;
  total: number;
  productosAgregados?: ProductoAgregado[];
}

interface Metadata {
  totalRegistros: number;
  paginaActual: number;
  totalPaginas: number;
}

function formatearFechaHora(isoString: string): string {
  return new Date(isoString).toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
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

export default function PaginaHistorial() {
  const [registros, setRegistros] = useState<RegistroHistorial[]>([]);
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);

  // Filtros
  const [busqueda, setBusqueda] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  // Modal Detalle
  const [detalleId, setDetalleId] = useState<string | null>(null);
  const [detalleMesa, setDetalleMesa] = useState<RegistroHistorial | null>(null);

  const cargarHistorial = useCallback(async (page: number, b: string = busqueda, i: string = fechaInicio, f: string = fechaFin) => {
    setCargando(true);
    try {
      const params = new URLSearchParams({ page: page.toString() });
      if (b) params.append("search", b);
      if (i) params.append("start", i);
      if (f) params.append("end", f);

      const res = await fetch(`/api/historial?${params.toString()}`);
      const json = await res.json();
      setRegistros(json.data ?? []);
      setMetadata(json.metadata ?? null);
    } catch {
      console.error("Error al cargar historial.");
    } finally {
      setCargando(false);
    }
  }, [busqueda, fechaInicio, fechaFin]);

  useEffect(() => {
    cargarHistorial(pagina);
  }, [pagina, cargarHistorial]);

  function aplicarFiltros(e: React.FormEvent) {
    e.preventDefault();
    setPagina(1);
    cargarHistorial(1, busqueda, fechaInicio, fechaFin);
  }

  function limpiarFiltros() {
    setBusqueda("");
    setFechaInicio("");
    setFechaFin("");
    setPagina(1);
    cargarHistorial(1, "", "", "");
  }

  function irPagina(nueva: number) {
    if (!metadata) return;
    if (nueva < 1 || nueva > metadata.totalPaginas) return;
    setPagina(nueva);
  }

  async function abrirDetalle(id: string) {
    setDetalleId(id);
    setDetalleMesa(null); // Loading state
    try {
      const res = await fetch(`/api/historial/${id}`);
      const data = await res.json();
      setDetalleMesa(data);
    } catch {
      console.error("Error al cargar detalles del historial.");
    }
  }

  function cerrarDetalle() {
    setDetalleId(null);
    setDetalleMesa(null);
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-10 bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-800/80 px-4 py-4 md:px-8 md:py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
              <History className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-100">Historial</h1>
              <p className="text-sm text-zinc-500 mt-0.5">
                Registro inmutable de todas las mesas cerradas
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 md:px-8 md:py-8 space-y-6 md:space-y-8">
        
        {/* Filtros */}
        <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 md:p-6 shadow-sm">
          <form onSubmit={aplicarFiltros} className="flex flex-col md:flex-row gap-4 items-stretch md:items-end">
            <div className="w-full md:flex-1 space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider px-1">Mesa</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Buscar por nombre..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-4 h-[44px] text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                />
              </div>
            </div>
            
            <div className="w-full md:w-auto grid grid-cols-2 md:flex gap-4 flex-shrink-0">
              <div className="space-y-1.5 md:w-48">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider px-1">Desde</label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 h-[44px] text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner [color-scheme:dark]"
                />
              </div>
              
              <div className="space-y-1.5 md:w-48">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider px-1">Hasta</label>
                <input
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 h-[44px] text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner [color-scheme:dark]"
                />
              </div>
            </div>

            <div className="w-full md:w-auto flex gap-2 pt-2 md:pt-0">
              <button
                type="submit"
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 h-[44px] rounded-xl transition-all shadow-lg shadow-indigo-500/20 cursor-pointer"
              >
                <Filter className="w-4 h-4" />
                Filtrar
              </button>
              
              {(busqueda || fechaInicio || fechaFin) && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="flex items-center justify-center h-[44px] w-[44px] rounded-xl bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-700/50 transition-colors shrink-0 cursor-pointer"
                  title="Limpiar filtros"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>
        </div>
        {cargando ? (
          <div className="flex flex-col items-center justify-center py-32 text-zinc-500">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
            <p className="text-sm">Recuperando registros...</p>
          </div>
        ) : registros.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 px-4 bg-zinc-900/30 border border-zinc-800/50 border-dashed rounded-2xl">
            <div className="bg-zinc-800/50 p-5 rounded-full mb-5">
              <Search className="w-10 h-10 text-zinc-600" />
            </div>
            <h3 className="text-lg font-medium text-zinc-300 mb-2">No hay registros</h3>
            <p className="text-sm text-zinc-500 text-center max-w-md">
              El historial está vacío. Cuando cierres una mesa en el Panel Principal, aparecerá registrada aquí de forma permanente.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-zinc-900/80 border-b border-zinc-800/60">
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-[0.1em]">
                        Mesa
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-[0.1em]">
                        Fecha y Hora
                      </th>
                      <th className="text-right px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-[0.1em]">
                        Ingreso Total
                      </th>
                      <th className="text-center px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-[0.1em]">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40">
                    {registros.map((r) => (
                      <tr
                        key={r._id}
                        className="hover:bg-zinc-800/30 transition-colors group"
                      >
                        <td className="px-6 py-4 font-semibold text-zinc-200">
                          {r.nombre}
                        </td>
                        <td className="px-6 py-4 text-zinc-400 group-hover:text-zinc-300 transition-colors">
                          {formatearFechaHora(r.horaCierre)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-bold text-emerald-400 tabular-nums">
                            {formatearMoneda(r.total)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => abrirDetalle(r._id)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800/50 hover:bg-indigo-500/10 text-zinc-400 hover:text-indigo-400 border border-zinc-700/50 hover:border-indigo-500/30 transition-colors text-xs font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Ver Detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Paginador */}
            {metadata && metadata.totalPaginas > 1 && (
              <div className="flex items-center justify-between pt-2">
                <p className="text-sm text-zinc-500 font-medium">
                  Página <span className="text-zinc-200">{metadata.paginaActual}</span> de <span className="text-zinc-200">{metadata.totalPaginas}</span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => irPagina(pagina - 1)}
                    disabled={pagina === 1}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:text-white hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-900/50 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    onClick={() => irPagina(pagina + 1)}
                    disabled={pagina === metadata.totalPaginas}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:text-white hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-900/50 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal de Detalle */}
      {detalleId && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm">
          {/* Panel Lateral */}
          <div className="bg-zinc-950 border-l border-zinc-800 w-full max-w-md h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-indigo-400" />
                Detalle de Cuenta
              </h3>
              <button
                onClick={cerrarDetalle}
                className="text-zinc-500 hover:text-zinc-300 p-1.5 rounded-md hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido */}
            <div className="flex-1 overflow-y-auto p-6">
              {!detalleMesa ? (
                <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
                  <p className="text-sm">Cargando detalles...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Info General */}
                  <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Nombre Mesa</p>
                      <p className="text-lg font-bold text-zinc-100">{detalleMesa.nombre}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1 flex items-center gap-1.5"><Clock className="w-3 h-3"/> Apertura</p>
                        <p className="text-sm text-zinc-300">{detalleMesa.horaApertura ? formatearFechaHora(detalleMesa.horaApertura) : "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1 flex items-center gap-1.5"><Clock className="w-3 h-3"/> Cierre</p>
                        <p className="text-sm text-zinc-300">{formatearFechaHora(detalleMesa.horaCierre)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Productos */}
                  <div>
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-zinc-500" />
                      Productos Consumidos
                    </h4>
                    
                    <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-xl overflow-hidden divide-y divide-zinc-800/50">
                      {detalleMesa.productosAgregados && detalleMesa.productosAgregados.length > 0 ? (
                        detalleMesa.productosAgregados.map((item, idx) => {
                          const cantidad = item.cantidad || 1;
                          return (
                            <div key={idx} className="flex items-center justify-between p-4 hover:bg-zinc-800/30 transition-colors">
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded flex items-center justify-center bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-bold text-indigo-400">
                                  {cantidad}x
                                </span>
                                <span className="text-zinc-200 text-sm font-medium">{item.nombre}</span>
                              </div>
                              <span className="text-zinc-300 text-sm font-medium tabular-nums">
                                {formatearMoneda(item.precio * cantidad)}
                              </span>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-6 text-center text-zinc-500 text-sm">
                          No hay productos registrados.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Total */}
            {detalleMesa && (
              <div className="p-6 bg-zinc-950 border-t border-zinc-800">
                <div className="flex items-end justify-between">
                  <p className="text-sm font-semibold text-zinc-500 uppercase tracking-widest">Total Facturado</p>
                  <p className="text-3xl font-extrabold text-emerald-400 tracking-tight">
                    {formatearMoneda(detalleMesa.total)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
