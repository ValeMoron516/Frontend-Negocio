export interface Producto {
  id?: number;
  negocioId: number;
  nombreNegocio?: string;
  categoriaId: number;
  nombreCategoria?: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  /** Carpeta pública de fotografías, por ejemplo: img/productos/1. */
  imagenUrl?: string | null;
}
export interface Paginacion<T> {
  data: T[];
  meta: unknown;
}
