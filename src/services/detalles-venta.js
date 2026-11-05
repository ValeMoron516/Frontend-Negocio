import {apiGet} from './api.js';
export const listarDetallesVenta = id => apiGet(`/detalles-ventas/venta/${encodeURIComponent(id)}/detalles`);
