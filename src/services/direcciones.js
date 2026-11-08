import {apiGet,apiPost,apiPut,apiDelete} from './api.js';
export const listarDireccionesUsuario = id => apiGet(`/direcciones?usuarioId=${encodeURIComponent(id)}`);
export const crearDireccion = datos => apiPost('/direcciones',datos);
export const actualizarDireccion = (id,datos) => apiPut(`/direcciones/${encodeURIComponent(id)}`,datos);
export const eliminarDireccion = id => apiDelete(`/direcciones/${encodeURIComponent(id)}`);
