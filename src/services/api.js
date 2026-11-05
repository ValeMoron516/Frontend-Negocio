// El navegador usa /api/v1 en Astro. Vite redirige a Spring Boot LOCAL 8081.
import { getToken, clearSession } from './auth.js';
export const API_BASE_URL = (import.meta.env.PUBLIC_API_URL || '/api/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(status, message) { super(message); this.name = 'ApiError'; this.status = status; }
}
export async function apiRequest(ruta, {method='GET',body,signal}={}) {
  const url = `${API_BASE_URL}${ruta.startsWith('/') ? ruta : '/'+ruta}`;
  const token = getToken();
  let respuesta;
  try {
    respuesta = await fetch(url, {
      method, signal, cache:'no-store',
      headers: {
        Accept:'application/json',
        ...(token ? {Authorization:`Bearer ${token}`} : {}),
        ...(body !== undefined ? {'Content-Type':'application/json'} : {}),
      },
      ...(body !== undefined ? {body:JSON.stringify(body)} : {}),
    });
  } catch(error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError(0,'No se pudo conectar con NegocioApp. Iniciá el backend LOCAL en el puerto 8081.');
  }
  if (!respuesta.ok) {
    let mensaje='';
    try {
      const err = await respuesta.json();
      mensaje = err?.mensaje || err?.message || err?.detail || err?.error || '';
    } catch { /* respuesta no JSON */ }
    if (respuesta.status === 401 && token) clearSession();
    const porEstado={
      400:'Los datos enviados no son válidos.',
      401:'Tu sesión caducó o necesitás iniciar sesión.',
      403:'No tenés permiso para realizar esta acción.',
      404:'No se encontró el registro solicitado.',
      409:'La operación entra en conflicto con los datos actuales.',
      500:'El servidor encontró un problema interno.',
    };
    throw new ApiError(respuesta.status, mensaje || porEstado[respuesta.status] || `Error HTTP ${respuesta.status}`);
  }
  if(respuesta.status===204)return null;
  const texto=await respuesta.text();
  if(!texto.trim())return null;
  try{return JSON.parse(texto)}catch{return texto}
}
export const apiGet=(ruta,opciones)=>apiRequest(ruta,opciones);
export const apiPost=(ruta,body)=>apiRequest(ruta,{method:'POST',body});
export const apiPut=(ruta,body)=>apiRequest(ruta,{method:'PUT',body});
export const apiDelete=ruta=>apiRequest(ruta,{method:'DELETE'});
