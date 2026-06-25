"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, History, Utensils, LogOut } from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Mesas",
    icon: LayoutDashboard,
  },
  {
    href: "/productos",
    label: "Catálogo",
    icon: Package,
  },
  {
    href: "/historial",
    label: "Historial",
    icon: History,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") {
    return null;
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Error al cerrar sesión", err);
    }
  }

  return (
    <aside className="fixed bottom-0 left-0 right-0 h-[72px] md:h-auto md:w-64 md:min-h-screen bg-[#09090b]/90 md:bg-[#0a0a0c] backdrop-blur-lg md:backdrop-blur-none border-t md:border-t-0 md:border-r border-zinc-800/60 flex flex-row md:flex-col z-50">
      {/* Header / Brand (Solo Desktop) */}
      <div className="hidden md:flex px-6 py-8 items-center justify-center border-b border-zinc-800/60">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600/20 p-2.5 rounded-xl border border-indigo-500/30">
            <Utensils className="w-6 h-6 text-indigo-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-zinc-100 tracking-tight leading-tight">Gestión</span>
            <span className="text-sm font-medium text-indigo-400 leading-tight">Bar</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 md:px-4 md:py-6 flex flex-row md:flex-col justify-around md:justify-start gap-1 md:gap-2 w-full">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                group relative flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3.5 p-1.5 w-full md:w-auto md:px-3.5 md:py-3 rounded-xl text-[10px] md:text-sm font-medium
                transition-all duration-200
                ${active
                  ? "md:bg-indigo-600 text-indigo-400 md:text-white md:shadow-lg md:shadow-indigo-600/20"
                  : "text-zinc-500 hover:text-zinc-300 md:text-zinc-400 md:hover:text-zinc-100 md:hover:bg-zinc-800/50"
                }
              `}
            >
              {/* Indicador de activo en móvil */}
              {active && (
                <div className="md:hidden absolute -top-2 w-8 h-1 bg-indigo-500 rounded-b-md" />
              )}
              <Icon
                className={`w-5 h-5 md:w-5 md:h-5 transition-colors ${active ? "text-indigo-400 md:text-white" : "text-zinc-500 md:group-hover:text-zinc-300"
                  }`}
                strokeWidth={active ? 2.5 : 2}
              />
              <span className="truncate">{item.label}</span>
              {active && (
                <div className="hidden md:block ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer (Desktop) y Botón Logout (Móvil) */}
      <div className="md:px-6 md:py-6 md:border-t border-zinc-800/60 flex items-center md:justify-between px-2 py-2">
        <div className="hidden md:flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700">
            <span className="text-xs font-medium text-zinc-300">A</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-zinc-300">Admin</span>
            <span className="text-[10px] text-zinc-500">Sesión activa</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Cerrar Sesión"
          className="group flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 p-1.5 md:p-2 md:px-3 rounded-xl text-[10px] md:text-sm font-medium text-red-500 hover:text-red-400 md:hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="w-5 h-5 md:w-5 md:h-5 transition-transform md:group-hover:-translate-x-1" strokeWidth={2} />
          <span className="md:hidden">Salir</span>
        </button>
      </div>
    </aside>
  );
}
