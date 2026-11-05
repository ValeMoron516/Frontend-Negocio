import { apiGet } from './api.js';

// Endpoints reales de RolController. No existe en este backend un endpoint de asignación de roles a usuarios.
export function listarRoles({ page = 1, limit = 10, signal } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return apiGet(`/roles?${params}`, { signal });
}

export function consultarRol(id) {
  return apiGet(`/roles/${encodeURIComponent(id)}`);
}
