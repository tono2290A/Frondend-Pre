"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { IconBell, IconMenu } from "@/components/Icons";
import { Sidebar } from "@/components/Sidebar";
import { api } from "@/api/client";
import { getUser, isLoggedIn } from "@/lib/session";
import { initials } from "@/utils/format";
import type { SessionUser } from "@/lib/types";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Resumen general de tu inventario",
  },
  "/productos": {
    title: "Productos",
    subtitle: "Administra y consulta tu catálogo de productos",
  },
  "/movimientos": {
    title: "Movimientos",
    subtitle: "Registra entradas y salidas de inventario",
  },
  "/alertas": {
    title: "Alertas de stock",
    subtitle: "Productos que necesitan tu atención",
  },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const authed = useSyncExternalStore(
    () => () => {},
    () => isLoggedIn(),
    () => false,
  );
  const [alertCount, setAlertCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
    }
  }, [router]);

  const loadAlerts = useCallback(() => {
    let cancelled = false;
    api<{ total: number }>("/alerts")
      .then((data) => {
        if (!cancelled) setAlertCount(data.total);
      })
      .catch(() => {
        if (!cancelled) setAlertCount(0);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authed) return;
    return loadAlerts();
  }, [authed, pathname, loadAlerts]);

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-zinc-500">Cargando…</p>
      </div>
    );
  }

  const user: SessionUser | null = getUser();
  const meta = TITLES[pathname] ?? { title: "MiniStock", subtitle: "" };
  const displayName = user?.fullName ?? "Usuario";
  const role = user?.role ?? "Administrador";

  return (
    <div className="flex min-h-screen bg-background">
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar alertCount={alertCount} />
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-zinc-950/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute top-0 left-0 h-full shadow-2xl">
            <Sidebar alertCount={alertCount} onCloseMobile={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-white/90 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
            >
              <IconMenu width={20} height={20} />
            </button>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl font-bold tracking-tight text-zinc-900">
                {meta.title}
              </h1>
              <p className="truncate text-sm text-zinc-500">{meta.subtitle}</p>
            </div>

            <Link
              href="/alertas"
              className="relative rounded-xl border border-zinc-200 bg-white p-2.5 text-zinc-600 shadow-sm transition hover:bg-zinc-50"
              aria-label="Alertas de stock"
            >
              <IconBell width={18} height={18} />
              {alertCount > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {alertCount > 9 ? "9+" : alertCount}
                </span>
              ) : null}
            </Link>

            <div className="flex items-center gap-3 border-l border-zinc-200 pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-zinc-900">{displayName}</p>
                <p className="text-xs text-zinc-500">{role}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                {initials(displayName)}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
