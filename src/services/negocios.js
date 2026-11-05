import { apiGet } from './api.js';
// El backend expone /negocio (singular). El filtro nombre vacío recupera los negocios.
export const buscarNegocios = (nombre = '') => apiGet(`/negocio/buscarPorNombre?nombre=${encodeURIComponent(nombre)}`);
export const obtenerNegocio = id => apiGet(`/negocio/${encodeURIComponent(id)}`);
export const buscarNegociosPorProducto = nombre => apiGet(`/negocio/buscarPorProducto?producto=${encodeURIComponent(nombre)}`);

export const misNegocios = () => apiGet('/negocio/mios');
