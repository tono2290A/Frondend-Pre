"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { IconArrowDown, IconArrowUp, IconCheck } from "@/components/Icons";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/api/client";
import { formatDate, todayISO } from "@/utils/format";
import type { Movement, MovementInput, MovementType, Product } from "@/lib/types";

export default function MovementsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  const [productoId, setProductoId] = useState("");
  const [tipo, setTipo] = useState<MovementType>("entrada");
  const [cantidad, setCantidad] = useState("");
  const [fecha, setFecha] = useState(todayISO());
  const [observaciones, setObservaciones] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [filterProducto, setFilterProducto] = useState("");
  const [filterTipo, setFilterTipo] = useState("");

  const load = useCallback(() => {
    let cancelled = false;
    Promise.all([api<Product[]>("/products"), api<Movement[]>("/movements")])
      .then(([prods, movs]) => {
        if (cancelled) return;
        setProducts(prods);
        setMovements(movs);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        toast.push("error", err instanceof ApiError ? err.message : "Error al cargar datos.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [toast]);

  useEffect(() => {
    return load();
  }, [load]);

  const filtered = movements.filter((m) => {
    if (filterProducto && m.productoId !== Number(filterProducto)) return false;
    if (filterTipo && m.tipo !== filterTipo) return false;
    return true;
  });

  const selectedProduct = products.find((p) => p.id === Number(productoId));

  function validate(): string {
    if (!productoId) return "Debes seleccionar un producto.";
    const c = Number(cantidad);
    if (!Number.isInteger(c) || c <= 0) return "La cantidad debe ser un número entero mayor que cero.";
    if (!fecha) return "La fecha es obligatoria.";
    if (tipo === "salida" && selectedProduct && c > selectedProduct.cantidad) {
      return `Salida no permitida: solo hay ${selectedProduct.cantidad} unidad(es) disponibles.`;
    }
    return "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setFormError(err);
      toast.push("error", err);
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const body: MovementInput = {
        productoId: Number(productoId),
        tipo,
        cantidad: Number(cantidad),
        fecha,
        observaciones: observaciones.trim() || undefined,
      };
      await api("/movements", { method: "POST", body });
      toast.push(
        "success",
        tipo === "entrada"
          ? `Entrada registrada: +${cantidad} unidad(es).`
          : `Salida registrada: −${cantidad} unidad(es).`,
      );
      setCantidad("");
      setObservaciones("");
      load();
    } catch (e2) {
      const msg = e2 instanceof ApiError ? e2.message : "No se pudo registrar el movimiento.";
      setFormError(msg);
      toast.push("error", msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(300px,380px)_1fr]">
      <section className="h-fit rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-zinc-900">Registrar movimiento</h2>
        <p className="mt-0.5 text-sm text-zinc-500">Actualiza las existencias de un producto</p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4" noValidate>
          {formError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {formError}
            </div>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-zinc-700">
              Producto <span className="text-red-500">*</span>
            </span>
            <select
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            >
              <option value="">Selecciona un producto</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.sku}) — {p.cantidad} uds.
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-zinc-700">
              Tipo de movimiento <span className="text-red-500">*</span>
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTipo("entrada")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  tipo === "entrada"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-100"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <IconArrowDown width={16} height={16} /> Entrada
              </button>
              <button
                type="button"
                onClick={() => setTipo("salida")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  tipo === "salida"
                    ? "border-red-300 bg-red-50 text-red-700 ring-2 ring-red-100"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <IconArrowUp width={16} height={16} /> Salida
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-zinc-700">
                Cantidad <span className="text-red-500">*</span>
              </span>
              <input
                type="number"
                min={1}
                step={1}
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-zinc-700">
                Fecha <span className="text-red-500">*</span>
              </span>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </label>
          </div>

          {selectedProduct ? (
            <p className="rounded-lg bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-600">
              Stock actual de{" "}
              <strong className="text-zinc-900">{selectedProduct.nombre}</strong>:{" "}
              <strong className="text-zinc-900">{selectedProduct.cantidad} uds.</strong> · Mínimo{" "}
              {selectedProduct.stockMinimo}
            </p>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-zinc-700">Observaciones</span>
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Agrega una nota opcional…"
              rows={4}
              className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none placeholder:text-zinc-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 disabled:opacity-60"
          >
            <IconCheck width={18} height={18} />
            {saving ? "Guardando…" : "Guardar movimiento"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-zinc-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-zinc-900">Historial de movimientos</h2>
            <p className="text-sm text-zinc-500">
              {movements.length} movimiento{movements.length === 1 ? "" : "s"} registrado
              {movements.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterProducto}
              onChange={(e) => setFilterProducto(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none focus:border-blue-400"
            >
              <option value="">Todos los productos</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
            <select
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none focus:border-blue-400"
            >
              <option value="">Todos los tipos</option>
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/60 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                <th className="px-6 py-3">Fecha</th>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Cantidad</th>
                <th className="px-4 py-3">Observaciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-zinc-500">
                    Cargando historial…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-zinc-500">
                    No hay movimientos que coincidan con los filtros.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="transition hover:bg-zinc-50/70">
                    <td className="px-6 py-3.5 whitespace-nowrap text-zinc-600">
                      {formatDate(m.fecha)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-zinc-900">{m.productoNombre}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          m.tipo === "entrada"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {m.tipo === "entrada" ? "Entrada" : "Salida"}
                      </span>
                    </td>
                    <td
                      className={`px-4 py-3.5 font-bold ${
                        m.tipo === "entrada" ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {m.tipo === "entrada" ? "+" : "−"}
                      {m.cantidad}
                    </td>
                    <td className="px-4 py-3.5 text-zinc-500">{m.observaciones || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
