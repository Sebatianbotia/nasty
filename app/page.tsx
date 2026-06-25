"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Coffee, Armchair, Clock, LayoutGrid, Loader2, Info } from "lucide-react";

interface Mesa {
  _id: string;
  nombre: string;
  horaApertura: string;
}

function formatearHora(isoString: string): string {
  const fecha = new Date(isoString);
  return fecha.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function PanelPrincipal() {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [nombreMesa, setNombreMesa] = useState("");
  const [creando, setCreando] = useState(false);

  const cargarMesas = useCallback(async () => {
    setCargando(true);
    try {
      const res = await fetch("/api/mesas");
      const data = await res.json();
      setMesas(data);
    } catch {
      console.error("Error al cargar mesas.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarMesas();
  }, [cargarMesas]);

  async function crearMesa(e: React.FormEvent) {
    e.preventDefault();
    if (!nombreMesa.trim()) return;
    setCreando(true);
    try {
      await fetch("/api/mesas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: nombreMesa.trim() }),
      });
      setNombreMesa("");
      await cargarMesas();
    } catch {
      console.error("Error al crear mesa.");
    } finally {
      setCreando(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-800/80 px-4 py-4 md:px-8 md:py-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
            <LayoutGrid className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-100">Panel de Mesas</h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              Supervisa y gestiona el estado de las mesas activas
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 md:px-8 space-y-8">
        {/* Acciones Superiores */}
        <section className="bg-zinc-900/50 border border-zinc-800/60 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-200 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                Apertura Rápida
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                Ingresa el nombre de la mesa para abrir una nueva cuenta.
              </p>
            </div>
            <form onSubmit={crearMesa} className="flex w-full md:w-auto gap-3">
              <input
                type="text"
                placeholder="Ej. Mesa 5, Barra 2..."
                value={nombreMesa}
                onChange={(e) => setNombreMesa(e.target.value)}
                className="flex-1 md:w-64 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
              />
              <button
                type="submit"
                disabled={creando || !nombreMesa.trim()}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-900/20"
              >
                {creando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Abriendo...
                  </>
                ) : (
                  <>
                    Abrir Mesa
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Listado de Mesas */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-semibold text-zinc-200 flex items-center gap-2">
              <Coffee className="w-4 h-4 text-indigo-400" />
              Mesas en Servicio
            </h2>
            {!cargando && (
              <span className="bg-zinc-800 text-zinc-300 px-3 py-1 rounded-full text-xs font-medium border border-zinc-700">
                {mesas.length} {mesas.length === 1 ? "Mesa Activa" : "Mesas Activas"}
              </span>
            )}
          </div>

          {cargando ? (
            <div className="flex flex-col items-center justify-center py-24 text-zinc-500">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
              <p className="text-sm">Cargando mesas activas...</p>
            </div>
          ) : mesas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 px-4 bg-zinc-900/30 border border-zinc-800/50 border-dashed rounded-2xl">
              <div className="bg-zinc-800/50 p-4 rounded-full mb-4">
                <Armchair className="w-8 h-8 text-zinc-600" />
              </div>
              <h3 className="text-lg font-medium text-zinc-300 mb-1">Sin servicio activo</h3>
              <p className="text-sm text-zinc-500 text-center max-w-sm">
                Actualmente no hay ninguna mesa abierta. Utiliza el formulario superior para abrir una nueva mesa y comenzar a tomar pedidos.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {mesas.map((mesa) => (
                <Link
                  key={mesa._id}
                  href={`/mesas/${mesa._id}`}
                  className="group relative flex flex-col bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800/80 hover:border-indigo-500/50 rounded-2xl p-5 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/5 overflow-hidden"
                >
                  {/* Decorative element */}
                  <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors" />

                  <div className="flex items-start justify-between mb-6 relative">
                    <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 shadow-inner">
                      <Armchair className="w-5 h-5 text-zinc-400 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-1 rounded-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      Activa
                    </span>
                  </div>
                  
                  <div className="mt-auto relative">
                    <h3 className="text-xl font-bold text-zinc-100 group-hover:text-white transition-colors mb-1.5 truncate">
                      {mesa.nombre}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Desde las {formatearHora(mesa.horaApertura)}</span>
                    </div>
                  </div>
                  
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
