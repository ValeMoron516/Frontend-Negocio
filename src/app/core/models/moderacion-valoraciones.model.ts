/** Estados posibles de una valoración que tiene comentario (lo decide el administrador). */
export type EstadoModeracion = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export const ESTADOS_MODERACION: EstadoModeracion[] = ['PENDIENTE', 'APROBADA', 'RECHAZADA'];

/**
 * Valoración de producto tal como la devuelve el backend (ValoracionProductoResponseDTO)
 * en la pantalla de moderación del administrador.
 */
export interface ValoracionProductoModerada {
  id: number;
  usuarioId: number;
  productoId: number;
  estrellas: number; // 1 a 5
  comentario: string | null;
  fecha: string;
  estadoModeracion: EstadoModeracion;
}