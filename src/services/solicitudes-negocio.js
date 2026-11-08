import {apiGet,apiPost} from './api.js';
export const misSolicitudes = () => apiGet('/solicitudes-negocio/mias');
export const enviarSolicitud = datos => apiPost('/solicitudes-negocio', datos);
export const listarSolicitudes = estado => apiGet('/solicitudes-negocio' + (estado ? `?estado=${encodeURIComponent(estado)}` : ''));
export const aprobarSolicitud = id => apiPost(`/solicitudes-negocio/${encodeURIComponent(id)}/aprobar`, {});
export const rechazarSolicitud = (id,motivo) => apiPost(`/solicitudes-negocio/${encodeURIComponent(id)}/rechazar`, {motivo});
