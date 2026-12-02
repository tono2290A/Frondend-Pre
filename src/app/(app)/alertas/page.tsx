"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { IconAlertTriangle, IconChevronRight, IconPackage, IconPlus } from "@/components/Icons";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/api/client";
import type { AlertsPayload, ProductStatus } from "@/lib/types";

const STATUS_STYLES: Record<ProductStatus, { label: string; cls: string; dot: string }> = {
  disponible: { label: "Disponible", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  stock_bajo: { label: "Stock bajo", cls: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  agotado: { label: "Agotado", cls: "bg-red-50 text-red-600", dot: "bg-red-500" },
};

export default function AlertsPage() {
  const router = useRouter();
  const toast = useToast();
  const [data, setData] = useState<AlertsPayload | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    let cancelled = false;
    api<AlertsPayload>("/alerts")
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "No se pudieron cargar las alertas.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return load();
  }, [load]);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-6 text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-zinc-500">Cargando alertas…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      {data.total === 0 ? (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <IconPackage width={22} height={22} />
              </span>
              <div>
                <h2 className="font-bold text-emerald-900">Todo en orden</h2>
                <p className="text-sm text-emerald-700">
                  Ningún producto requiere atención por el momento.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push("/movimientos")}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:bg-blue-700"
            >
              <IconPlus width={18} height={18} /> Registrar entrada
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-amber-200/80 bg-amber-50/80 px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <IconAlertTriangle width={22} height={22} />
              </span>
              <div>
                <h2 className="font-bold text-zinc-900">
                  {data.total} producto{data.total === 1 ? "" : "s"} necesita
                  {data.total === 1 ? "" : "n"} atención
                </h2>
                <p className="text-sm text-zinc-600">
                  {data.agotados} agotado{data.agotados === 1 ? "" : "s"} y {data.bajos} con
                  existencias por debajo del mínimo recomendado.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push("/movimientos")}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:bg-blue-700"
            >
              <IconPlus width={18} height={18} /> Registrar entrada
            </button>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-6 py-4">
          <h3 className="font-bold text-zinc-900">Productos con alerta</h3>
          <p className="text-xs text-zinc-500">Ordenados por nivel de urgencia</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/60 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                <th className="px-6 py-3">Producto</th>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Existencias</th>
                <th className="px-4 py-3">Stock mínimo</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {data.alerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-zinc-500">
                    No hay productos con alertas.
                  </td>
                </tr>
              ) : (
                data.alerts.map((p) => {
                  const st = STATUS_STYLES[p.estado];
                  return (
                    <tr key={p.id} className="transition hover:bg-zinc-50/70">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                              p.estado === "agotado"
                                ? "bg-red-50 text-red-500"
                                : "bg-amber-50 text-amber-500"
                            }`}
                          >
                            <IconPackage width={16} height={16} />
                          </span>
                          <span className="font-semibold text-zinc-900">{p.nombre}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-md bg-zinc-100 px-2 py-1 font-mono text-xs font-semibold text-zinc-600">
                          {p.sku}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-zinc-600">{p.categoria}</td>
                      <td
                        className={`px-4 py-4 font-bold ${
                          p.estado === "agotado" ? "text-red-600" : "text-amber-600"
                        }`}
                      >
                        {p.cantidad} uds.
                      </td>
                      <td className="px-4 py-4 text-zinc-600">{p.stockMinimo} uds.</td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${st.cls}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await api("/movements", {
                                method: "POST",
                                body: {
                                  productoId: p.id,
                                  tipo: "entrada",
                                  cantidad: Math.max(p.stockMinimo - p.cantidad + 1, 5),
                                  fecha: new Date().toISOString().slice(0, 10),
                                  observaciones: "Reposición por alerta de stock",
                                },
                              });
                              toast.push("success", `Entrada registrada para ${p.nombre}.`);
                              load();
                            } catch (err) {
                              toast.push(
                                "error",
                                err instanceof ApiError ? err.message : "No se pudo registrar.",
                              );
                            }
                          }}
                          className="inline-flex items-center gap-0.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Reponer <IconChevronRight width={15} height={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
