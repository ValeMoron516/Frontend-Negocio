import { HttpErrorResponse } from '@angular/common/http';

const MENSAJES_POR_CODIGO: Record<number, string> = {
  0: 'No se pudo conectar con el servidor.',
  400: 'Los datos enviados no son válidos.',
  401: 'Tu sesión expiró. Iniciá sesión de nuevo.',
  403: 'No tenés permiso para realizar esta acción.',
  404: 'No se encontró lo que pediste.',
  409: 'La operación no se puede realizar en el estado actual.',
};

/**
 * Convierte un error HTTP en un texto legible para mostrar en pantalla.
 * Prioridad: 1) mensaje propio para ese código, 2) mensaje que mande el backend
 * en el cuerpo del error, 3) mensaje genérico según el código.
 */
export function textoDeError(err: unknown, propios: Record<number, string> = {}): string {
  if (!(err instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado.';
  }

  const propio = propios[err.status];
  if (propio) {
    return propio;
  }

  const cuerpo = err.error;
  const delServidor =
    typeof cuerpo === 'object' && cuerpo !== null ? (cuerpo.message ?? cuerpo.mensaje) : null;
  if (typeof delServidor === 'string' && delServidor.trim()) {
    return delServidor;
  }

  return MENSAJES_POR_CODIGO[err.status] ?? `Error ${err.status}`;
}
