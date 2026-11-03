import { apiGet } from "./api.js";

// Único endpoint verificado hasta ahora en Postman: GET /api/v1/productos.
// No se usa aún en la página; la integración se hará en otra etapa.
export function listarProductos({ page = 1, limit = 20, texto = "" } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (texto) params.set("texto", texto);
  return apiGet(`/productos?${params.toString()}`);
}
