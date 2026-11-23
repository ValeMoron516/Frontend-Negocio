/**
 * Perfil del usuario logueado, tal como lo devuelve GET /auth/me.
 */
export interface Perfil {
  id: number;
  nombre: string;
  email: string;
  roles: string[]; // Ej: ['CLIENTE'], ['NEGOCIO', 'CLIENTE'], ['ADMIN']
}
