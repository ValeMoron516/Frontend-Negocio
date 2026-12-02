/** Valoración individual devuelta por GET /valoraciones?productoId=... */
export interface ValoracionProducto {
  id: number;
  usuarioId: number | null;
  productoId: number;
  estrellas: number;
  comentario: string | null;
  fecha: string | null;
  estadoModeracion?: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
}

/** Resumen devuelto por GET /valoraciones/promedio?productoId=... */
export interface PromedioValoracionProducto {
  productoId: number;
  puntuacionPromedio: number;
  totalValoraciones: number;
}
