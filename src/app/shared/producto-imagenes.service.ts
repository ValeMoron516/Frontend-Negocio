import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { esArchivoImagenProducto, rutaPublicaImagenProducto } from './producto-imagen';

/**
 * Obtiene la lista de fotografías de la carpeta pública de un producto.
 * Cada carpeta debe incluir un archivo imagenes.json con un array de nombres.
 * El primer nombre del array se considera la portada.
 */
@Injectable({ providedIn: 'root' })
export class ProductoImagenesService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<string[]>>();

  obtenerImagenes(imagenUrl?: string | null): Observable<string[]> {
    const carpeta = rutaPublicaImagenProducto(imagenUrl);
    if (!carpeta) return of([]);

    // Compatibilidad con el formato antiguo: imagen_url apuntando a un archivo.
    if (esArchivoImagenProducto(carpeta)) return of([carpeta]);

    const existente = this.cache.get(carpeta);
    if (existente) return existente;

    const solicitud = this.http.get<unknown>(`${carpeta}/imagenes.json`).pipe(
      map((contenido) => this.extraerNombres(contenido).map((nombre) => this.urlArchivo(carpeta, nombre))),
      catchError(() => of([] as string[])),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.cache.set(carpeta, solicitud);
    return solicitud;
  }

  private extraerNombres(contenido: unknown): string[] {
    if (!Array.isArray(contenido)) return [];

    return contenido
      .filter((valor): valor is string => typeof valor === 'string')
      .map((nombre) => nombre.trim())
      .filter((nombre) => {
        // El manifiesto contiene nombres de archivo, no rutas ni URLs externas.
        return !!nombre && nombre !== '.' && nombre !== '..' && !nombre.includes('/') && !nombre.includes('\\');
      });
  }

  private urlArchivo(carpeta: string, nombre: string): string {
    return `${carpeta}/${encodeURIComponent(nombre)}`;
  }
}
