import { apiGet } from './api.js';

// Endpoints reales de UsuarioController. Solo lectura en esta versión de demostración.
export function listarUsuarios({ page = 1, limit = 10, signal } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiGet(`/usuarios?${params}`, { signal });
}

export function consultarUsuario(id) {
  return apiGet(`/usuarios/${encodeURIComponent(id)}`);
}
