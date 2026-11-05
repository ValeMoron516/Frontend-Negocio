import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

// Corresponde a ProductoController en el backend.
export function listarProductos({ page = 1, limit = 20, texto = "", categoria = "", precioMin = "", precioMax = "", signal } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (texto.trim()) params.set("texto", texto.trim());
  if (categoria !== "" && categoria != null) params.set("categoria", String(categoria));
  if (precioMin !== "" && precioMin != null) params.set("precio_min", String(precioMin));
  if (precioMax !== "" && precioMax != null) params.set("precio_max", String(precioMax));
  return apiGet(`/productos?${params}`, { signal });
}

export const obtenerProducto = (id) => apiGet(`/productos/${encodeURIComponent(id)}`);
export const crearProducto = (datos) => apiPost("/productos", datos);
export const actualizarProducto = (id, datos) => apiPut(`/productos/${encodeURIComponent(id)}`, datos);
export const eliminarProducto = (id) => apiDelete(`/productos/${encodeURIComponent(id)}`);

// Respuesta paginada: {data:[{id,nombre,nombreNegocio,nombreCategoria,precio,stock,...}], meta:{...}}.
export async function listarTodasCategorias() {
  const categorias = [];
  for (let page = 1; page <= 10; page++) {
    const resultado = await apiGet(`/categorias?page=${page}&limit=100`);
    categorias.push(...(resultado?.data || []));
    if (!resultado?.meta || page >= resultado.meta.totalPages) break;
  }
  return categorias;
}
