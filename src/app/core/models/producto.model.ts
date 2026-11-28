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
  /** Ruta pública de la fotografía, por ejemplo: /products/teclado.webp. */
  imagenUrl?: string | null;
}
export interface Paginacion<T> {
  data: T[];
  meta: unknown;
}
