// Base única para futuros servicios. No se hacen solicitudes hasta que una página las use.
export const API_BASE_URL =
  (import.meta.env.PUBLIC_API_URL || "http://localhost:8080/api/v1").replace(/\/$/, "");

export async function apiGet(ruta) {
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    headers: { Accept: "application/json" },
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al consultar ${ruta}`);
  }
  return respuesta.json();
}
