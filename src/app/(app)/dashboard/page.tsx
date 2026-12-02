"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  IconArrowDown,
  IconArrowUp,
  IconBox,
  IconChevronRight,
  IconDollar,
  IconPackage,
  IconSwap,
} from "@/components/Icons";
import { api } from "@/api/client";
import { formatDate, formatMoney, greeting } from "@/utils/format";
import { getUser } from "@/lib/session";
import type { DashboardSummary } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = {
  disponible: "Disponible",
  stock_bajo: "Stock bajo",
  agotado: "Agotado",
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");
  const user = typeof window !== "undefined" ? getUser() : null;

  useEffect(() => {
    let cancelled = false;
    api<DashboardSummary>("/dashboard")
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-6 text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-zinc-500">Cargando resumen…</p>;
  }

  const attention = data.stockBajo + data.agotados;

  return (
    <div className="flex flex-col gap-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-7 text-white shadow-lg shadow-blue-600/20 sm:px-8">
        <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -right-6 bottom--16 h-40 w-40 rounded-full bg-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-blue-100 uppercase">
              Resumen del día
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              {greeting(user?.fullName ?? "Usuario")}
            </h2>
            <p className="mt-1.5 text-sm text-blue-100">
              Tu inventario está al día.{" "}
              {attention > 0 ? (
                <>
                  Hay <strong className="font-bold text-white">{attention} producto(s)</strong> que
                  requieren tu atención.
                </>
              ) : (
                <>No hay productos que requieran atención por ahora.</>
              )}
            </p>
          </div>
          <Link
            href="/movimientos"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-blue-700 shadow-md shadow-blue-900/15 transition hover:bg-blue-50"
          >
            <span className="text-base leading-none">+</span> Registrar movimiento
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<IconPackage width={20} height={20} />}
          iconClass="bg-blue-50 text-blue-600"
          label="Total de productos"
          value={String(data.totalProductos)}
          hint="Productos registrados"
        />
        <StatCard
          icon={<IconBox width={20} height={20} />}
          iconClass="bg-emerald-50 text-emerald-600"
          label="Disponibles"
          value={String(data.disponibles)}
          hint="Con stock suficiente"
        />
        <StatCard
          icon={<IconSwap width={20} height={20} />}
          iconClass="bg-amber-50 text-amber-600"
          label="Stock bajo"
          value={String(data.stockBajo)}
          hint="Requieren atención"
        />
        <StatCard
          icon={<IconArrowDown width={20} height={20} />}
          iconClass="bg-red-50 text-red-600"
          label="Agotados"
          value={String(data.agotados)}
          hint="Sin existencias"
        />
      </section>

      <section className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <IconDollar width={20} height={20} />
            </span>
            <div>
              <p className="text-sm font-medium text-zinc-500">Valor estimado del inventario</p>
              <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-zinc-900">
                {formatMoney(data.valorInventario)}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                Basado en precio de compra y existencias actuales
              </p>
            </div>
          </div>
          <Link
            href="/productos"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Ver inventario <IconChevronRight width={16} height={16} />
          </Link>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
            <div>
              <h3 className="font-bold text-zinc-900">Stock bajo</h3>
              <p className="text-xs text-zinc-500">Productos próximos a agotarse</p>
            </div>
            <Link
              href="/alertas"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Ver todas <IconChevronRight width={16} height={16} />
            </Link>
          </div>
          <ul className="divide-y divide-zinc-100">
            {data.stockBajoLista.length === 0 ? (
              <li className="px-6 py-8 text-center text-sm text-zinc-500">
                No hay productos con stock bajo. ✓
              </li>
            ) : (
              data.stockBajoLista.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center gap-4 px-6 py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-50 text-zinc-500">
                    <IconPackage width={18} height={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-900">{p.nombre}</p>
                    <p className="text-xs text-zinc-500">
                      {p.sku} · Min. {p.stockMinimo}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${
                        p.estado === "agotado" ? "text-red-600" : "text-amber-600"
                      }`}
                    >
                      {p.cantidad}
                    </p>
                    <p className="text-[11px] text-zinc-400">unidades</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      p.estado === "agotado"
                        ? "bg-red-50 text-red-600"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {STATUS_LABEL[p.estado]}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
            <div>
              <h3 className="font-bold text-zinc-900">Movimientos recientes</h3>
              <p className="text-xs text-zinc-500">Últimas entradas y salidas</p>
            </div>
            <Link
              href="/movimientos"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Ver historial <IconChevronRight width={16} height={16} />
            </Link>
          </div>
          <ul className="divide-y divide-zinc-100">
            {data.movimientosRecientes.length === 0 ? (
              <li className="px-6 py-8 text-center text-sm text-zinc-500">
                Aún no hay movimientos registrados.
              </li>
            ) : (
              data.movimientosRecientes.map((m) => (
                <li key={m.id} className="flex items-center gap-4 px-6 py-4">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      m.tipo === "entrada"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {m.tipo === "entrada" ? (
                      <IconArrowDown width={18} height={18} />
                    ) : (
                      <IconArrowUp width={18} height={18} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {m.productoNombre}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {formatDate(m.fecha)}
                      {m.observaciones ? ` · ${m.observaciones}` : ""}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      m.tipo === "entrada" ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {m.tipo === "entrada" ? "+" : "−"}
                    {m.cantidad}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  iconClass,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white px-5 py-5 shadow-sm">
      <div className="flex items-start gap-4">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-zinc-500">{label}</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-zinc-900">{value}</p>
          <p className="mt-0.5 text-xs text-zinc-400">{hint}</p>
        </div>
      </div>
    </div>
  );
}
