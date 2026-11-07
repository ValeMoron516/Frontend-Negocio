import {apiGet,apiPost,apiRequest} from './api.js';
export const crearCompra=({usuarioId,direccionId,negocioId,productos})=>apiPost('/ventas',{usuarioId,direccionId,negocioId,productos});
export const consultarVenta=id=>apiGet(`/ventas/${encodeURIComponent(id)}`);
export const listarVentasNegocio=id=>apiGet(`/ventas/negocio/${encodeURIComponent(id)}`);
export const contarVentasNegocio=id=>apiGet(`/ventas/negocio/${encodeURIComponent(id)}/total`);
export const listarTodasVentasDemo=()=>apiGet('/ventas'); // Sólo ADMIN
export const listarComprasUsuario=id=>apiGet(`/ventas/usuario/${encodeURIComponent(id)}`);
export const misCompras=()=>apiGet('/ventas/mias');

export const cambiarEstadoVenta = (id,estado) => apiRequest(`/ventas/${encodeURIComponent(id)}/estado`, {method:'PATCH', body:{estado}});
