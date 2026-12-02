export type ProductStatus = "disponible" | "stock_bajo" | "agotado";

export type Product = {
  id: number;
  sku: string;
  nombre: string;
  categoria: string;
  descripcion: string | null;
  precioCompra: number;
  precioVenta: number;
  cantidad: number;
  stockMinimo: number;
  estado: ProductStatus;
  creadoEn?: string;
};

export type ProductInput = {
  sku: string;
  nombre: string;
  categoria: string;
  descripcion?: string | null;
  precioCompra: number | string;
  precioVenta: number | string;
  cantidad?: number | string;
  stockMinimo: number | string;
};

export type MovementType = "entrada" | "salida";

export type Movement = {
  id: number;
  productoId: number;
  productoNombre: string;
  productoSku: string;
  tipo: MovementType;
  cantidad: number;
  fecha: string;
  observaciones: string | null;
};

export type MovementInput = {
  productoId: number;
  tipo: MovementType;
  cantidad: number;
  fecha: string;
  observaciones?: string;
};

export type DashboardSummary = {
  totalProductos: number;
  unidadesDisponibles: number;
  disponibles: number;
  stockBajo: number;
  agotados: number;
  valorInventario: number;
  alertas: number;
  stockBajoLista: Array<{
    id: number;
    sku: string;
    nombre: string;
    categoria: string;
    cantidad: number;
    stockMinimo: number;
    estado: ProductStatus;
  }>;
  movimientosRecientes: Array<{
    id: number;
    productoNombre: string;
    tipo: MovementType;
    cantidad: number;
    fecha: string;
    observaciones: string | null;
  }>;
};

export type AlertsPayload = {
  total: number;
  agotados: number;
  bajos: number;
  alerts: Array<{
    id: number;
    sku: string;
    nombre: string;
    categoria: string;
    cantidad: number;
    stockMinimo: number;
    precioCompra: number;
    precioVenta: number;
    estado: ProductStatus;
  }>;
};

export type SessionUser = {
  id: number;
  username: string;
  fullName: string;
  role: string;
};
