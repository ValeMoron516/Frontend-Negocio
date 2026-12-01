import { EstadoModeracion } from './moderacion-valoraciones.model';

/**
 * Modelo (Interfaz) de una valoración de negocio tal como la devuelve el backend
 * (ValoracionNegocioResponseDTO).
 */
export interface ValoracionNegocio {
  id: number;
  negocioId: number;
  clienteId: number;
  estrellas: number; // 1 a 5
  comentario: string | null;
  fecha: string; // Fecha en formato ISO sin zona horaria (ej: "2026-10-23T10:30:00")
  /** PENDIENTE hasta que el administrador revisa el comentario. Sin comentario se publica directo. */
  estadoModeracion?: EstadoModeracion;
}

/**
 * Datos que se envían para crear o editar una valoración (ValoracionNegocioRequestDTO).
 * No hace falta enviar clienteId: el backend usa el usuario del token JWT.
 */
export interface ValoracionNegocioRequest {
  negocioId: number;
  estrellas: number;
  comentario?: string;
}