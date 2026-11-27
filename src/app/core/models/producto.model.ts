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
}
export interface Paginacion<T> {
  data: T[];
  meta: unknown;
}
