import {apiGet,apiPost} from './api.js';
// La implementación Java exige usuarioId y productoId.
export const listarValoracionesProducto = id => apiGet(`/valoraciones?productoId=${encodeURIComponent(id)}`);
export const obtenerPromedioProducto = id => apiGet(`/valoraciones/promedio?productoId=${encodeURIComponent(id)}`);
export const crearValoracionProducto = datos => apiPost('/valoraciones',datos);
