import {apiGet,apiPost} from './api.js';
export const listarValoracionesNegocio = id => apiGet(`/valoraciones-negocio/negocios/${encodeURIComponent(id)}/valoraciones`);
export const listarValoracionesCliente = id => apiGet(`/valoraciones-negocio/clientes/${encodeURIComponent(id)}/valoraciones-negocios`);
// ValoracionNegocioController recibe una entidad con relaciones negocio/cliente (no DTO con ...Id).
// Una implementación productiva debería cambiar esto a DTO + autenticación en el backend.
export const crearValoracionNegocio = ({negocioId,clienteId,estrellas,comentario}) => apiPost(
 '/valoraciones-negocio/valoraciones-negocios',
 {negocio:{id:Number(negocioId)},cliente:{id:Number(clienteId)},estrellas:Number(estrellas),comentario}
);
