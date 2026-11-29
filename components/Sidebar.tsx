"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearSession } from "@/lib/session";
import { IconBell, IconGrid, IconLogout, IconPackage, IconSwap } from "./Icons";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: IconGrid },
  { href: "/productos", label: "Productos", icon: IconPackage },
  { href: "/movimientos", label: "Movimientos", icon: IconSwap },
  { href: "/alertas", label: "Alertas de stock", icon: IconBell },
] as const;

type SidebarProps = {
  alertCount: number;
  onCloseMobile?: () => void;
};

export function Sidebar({ alertCount, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-200/80 bg-white">
      <div className="flex items-center gap-3 px-5 pt-6 pb-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/25">
          <IconPackage width={24} height={24} />
        </span>
        <div className="leading-tight">
          <p className="text-lg font-extrabold tracking-tight text-zinc-900">MiniStock</p>
          <p className="text-xs text-zinc-500">Control de inventario</p>
        </div>
      </div>

      <div className="px-5 pt-3 pb-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
        Menú principal
      </div>

      <nav className="flex flex-col gap-1 px-3" aria-label="Menú principal">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "border border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
                  : "border border-transparent text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
              }`}
            >
              <Icon width={18} height={18} className={active ? "text-blue-600" : "text-zinc-400"} />
              <span className="flex-1">{label}</span>
              {href === "/alertas" && alertCount > 0 ? (
                <span className="h-2 w-2 rounded-full bg-red-500" aria-label={`${alertCount} alertas`} />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-3 pb-4">
        <div className="mx-2 mb-3 border-t border-zinc-100" />
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"
        >
          <IconLogout width={18} height={18} className="text-zinc-400" />
          Cerrar sesión
        </button>
        <p className="px-3 pt-3 text-[11px] text-zinc-400">MiniStock v1.0</p>
      </div>
    </aside>
  );
}
