"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { IconEye, IconPackage, IconPencil, IconPlus, IconSearch, IconTrash } from "@/components/Icons";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { api, ApiError } from "@/api/client";
import { formatMoney } from "@/utils/format";
import type { Product, ProductInput, ProductStatus } from "@/lib/types";

const STATUS_STYLES: Record<ProductStatus, { label: string; cls: string; dot: string }> = {
  disponible: { label: "Disponible", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  stock_bajo: { label: "Stock bajo", cls: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  agotado: { label: "Agotado", cls: "bg-red-50 text-red-600", dot: "bg-red-500" },
};

const EMPTY_FORM: ProductInput = {
  sku: "",
  nombre: "",
  categoria: "",
  descripcion: "",
  precioCompra: "",
  precioVenta: "",
  cantidad: "",
  stockMinimo: "",
};

export default function ProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductInput>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    let cancelled = false;
    Promise.all([api<Product[]>("/products"), api<string[]>("/products/categories")])
      .then(([list, cats]) => {
        if (cancelled) return;
        setProducts(list);
        setCategories(cats);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        toast.push("error", err instanceof ApiError ? err.message : "Error al cargar productos.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [toast]);

  useEffect(() => {
    return load();
  }, [load]);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q || p.nombre.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    const matchCat = !category || p.categoria === category;
    const matchStatus = !status || p.estado === status;
    return matchQ && matchCat && matchStatus;
  });

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setFormOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      sku: p.sku,
      nombre: p.nombre,
      categoria: p.categoria,
      descripcion: p.descripcion ?? "",
      precioCompra: p.precioCompra,
      precioVenta: p.precioVenta,
      cantidad: p.cantidad,
      stockMinimo: p.stockMinimo,
    });
    setFormError("");
    setFormOpen(true);
  }

  function validate(): string {
    if (!form.sku.trim()) return "El código SKU es obligatorio.";
    if (!form.nombre.trim()) return "El nombre del producto es obligatorio.";
    if (!form.categoria.trim()) return "La categoría es obligatoria.";
    const pc = Number(form.precioCompra);
    const pv = Number(form.precioVenta);
    if (!Number.isFinite(pc) || pc < 0) return "El precio de compra no es válido.";
    if (!Number.isFinite(pv) || pv < 0) return "El precio de venta no es válido.";
    if (pv < pc) return "El precio de venta no puede ser menor que el precio de compra.";
    const sm = Number(form.stockMinimo);
    if (!Number.isInteger(sm) || sm < 0) return "El stock mínimo debe ser un entero ≥ 0.";
    if (form.cantidad !== "" && form.cantidad !== undefined) {
      const c = Number(form.cantidad);
      if (!Number.isInteger(c) || c < 0) return "La cantidad debe ser un entero ≥ 0.";
    }
    return "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setFormError(err);
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await api<Product>(`/products/${editing.id}`, { method: "PUT", body: form });
        toast.push("success", "Producto actualizado correctamente.");
      } else {
        await api<Product>("/products", { method: "POST", body: form });
        toast.push("success", "Producto registrado correctamente.");
      }
      setFormOpen(false);
      load();
    } catch (e2) {
      const msg = e2 instanceof ApiError ? e2.message : "No se pudo guardar el producto.";
      setFormError(msg);
      toast.push("error", msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await api(`/products/${deleting.id}`, { method: "DELETE" });
      toast.push("success", "Producto eliminado correctamente.");
      setDeleting(null);
      load();
    } catch (e2) {
      toast.push("error", e2 instanceof ApiError ? e2.message : "No se pudo eliminar.");
      setDeleting(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-600">
          <strong className="font-bold text-zinc-900">{products.length} productos</strong> en tu
          inventario
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700"
        >
          <IconPlus width={18} height={18} /> Nuevo producto
        </button>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-zinc-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <IconSearch
              width={18}
              height={18}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre o código…"
              className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pr-3 pl-10 text-sm outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-700 outline-none focus:border-blue-400"
          >
            <option value="">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-700 outline-none focus:border-blue-400"
          >
            <option value="">Todos los estados</option>
            <option value="disponible">Disponible</option>
            <option value="stock_bajo">Stock bajo</option>
            <option value="agotado">Agotado</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/60 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                <th className="px-5 py-3">Producto</th>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Existencias</th>
                <th className="px-4 py-3">Precio unitario</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-zinc-500">
                    Cargando productos…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-zinc-500">
                    No se encontraron productos con esos criterios.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const st = STATUS_STYLES[p.estado];
                  return (
                    <tr key={p.id} className="transition hover:bg-zinc-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
                            <IconPackage width={16} height={16} />
                          </span>
                          <span className="font-semibold text-zinc-900">{p.nombre}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-zinc-100 px-2 py-1 font-mono text-xs font-semibold text-zinc-600">
                          {p.sku}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600">{p.categoria}</td>
                      <td className="px-4 py-3.5 font-semibold text-zinc-800">{p.cantidad} uds.</td>
                      <td className="px-4 py-3.5 font-semibold text-zinc-800">
                        {formatMoney(p.precioVenta)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${st.cls}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          <IconButton label="Ver" onClick={() => setViewing(p)}>
                            <IconEye width={16} height={16} />
                          </IconButton>
                          <IconButton label="Editar" onClick={() => openEdit(p)}>
                            <IconPencil width={16} height={16} />
                          </IconButton>
                          <IconButton label="Eliminar" danger onClick={() => setDeleting(p)}>
                            <IconTrash width={16} height={16} />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-zinc-100 px-5 py-3 text-xs text-zinc-500">
          Mostrando <strong className="text-zinc-700">{filtered.length}</strong> de{" "}
          <strong className="text-zinc-700">{products.length}</strong> productos
        </div>
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Editar producto" : "Nuevo producto"}
        subtitle={
          editing
            ? `Actualiza la información de ${editing.nombre}`
            : "Completa los datos para registrar un producto"
        }
        width="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {formError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {formError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Código SKU *">
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                placeholder="TEC-001"
                className={inputCls}
              />
            </Field>
            <Field label="Nombre *">
              <input
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Teclado mecánico"
                className={inputCls}
              />
            </Field>
            <Field label="Categoría *">
              <input
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                placeholder="Teclados"
                list="categorias-sugeridas"
                className={inputCls}
              />
              <datalist id="categorias-sugeridas">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Stock mínimo *">
              <input
                type="number"
                min={0}
                step={1}
                value={form.stockMinimo}
                onChange={(e) => setForm({ ...form, stockMinimo: e.target.value })}
                placeholder="5"
                className={inputCls}
              />
            </Field>
            <Field label="Precio de compra *">
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.precioCompra}
                onChange={(e) => setForm({ ...form, precioCompra: e.target.value })}
                placeholder="0.00"
                className={inputCls}
              />
            </Field>
            <Field label="Precio de venta *">
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.precioVenta}
                onChange={(e) => setForm({ ...form, precioVenta: e.target.value })}
                placeholder="0.00"
                className={inputCls}
              />
            </Field>
            <Field label={editing ? "Cantidad disponible" : "Cantidad inicial"}>
              <input
                type="number"
                min={0}
                step={1}
                value={form.cantidad}
                onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
                placeholder="0"
                className={inputCls}
                disabled={Boolean(editing)}
              />
              {editing ? (
                <p className="mt-1 text-[11px] text-zinc-400">
                  Usa movimientos para ajustar existencias.
                </p>
              ) : null}
            </Field>
            <Field label="Descripción">
              <textarea
                value={form.descripcion ?? ""}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Información adicional del producto…"
                rows={3}
                className={`${inputCls} min-h-[86px] resize-y`}
              />
            </Field>
          </div>

          <div className="mt-1 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Guardando…" : editing ? "Guardar cambios" : "Registrar producto"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Detalle del producto"
        subtitle={viewing?.sku}
      >
        {viewing ? (
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-lg font-bold text-zinc-900">{viewing.nombre}</p>
              <span
                className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[viewing.estado].cls}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLES[viewing.estado].dot}`}
                />
                {STATUS_STYLES[viewing.estado].label}
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Detail label="Categoría" value={viewing.categoria} />
              <Detail label="Existencias" value={`${viewing.cantidad} uds.`} />
              <Detail label="Stock mínimo" value={`${viewing.stockMinimo} uds.`} />
              <Detail label="Precio de compra" value={formatMoney(viewing.precioCompra)} />
              <Detail label="Precio de venta" value={formatMoney(viewing.precioVenta)} />
              <Detail
                label="Valor en inventario"
                value={formatMoney(viewing.cantidad * viewing.precioCompra)}
              />
            </dl>
            <div>
              <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                Descripción
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                {viewing.descripcion || "Sin descripción."}
              </p>
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setViewing(null);
                  openEdit(viewing);
                }}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Eliminar producto"
        subtitle="Esta acción no se puede deshacer"
      >
        <p className="text-sm text-zinc-600">
          ¿Seguro que deseas eliminar <strong className="text-zinc-900">{deleting?.nombre}</strong>{" "}
          ({deleting?.sku})?
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Si el producto tiene movimientos registrados, no podrá eliminarse.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/25 hover:bg-red-700"
          >
            Sí, eliminar
          </button>
        </div>
      </Modal>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 disabled:bg-zinc-50 disabled:text-zinc-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-zinc-700">{label}</span>
      {children}
    </label>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-zinc-50 px-3.5 py-3">
      <dt className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">{label}</dt>
      <dd className="mt-0.5 font-semibold text-zinc-900">{value}</dd>
    </div>
  );
}

function IconButton({
  children,
  label,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-lg border border-zinc-200 bg-white p-2 text-zinc-500 transition hover:bg-zinc-50 ${
        danger ? "hover:border-red-200 hover:text-red-600" : "hover:text-blue-600"
      }`}
    >
      {children}
    </button>
  );
}
