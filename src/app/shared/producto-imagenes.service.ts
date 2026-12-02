import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { esArchivoImagenProducto, rutaPublicaImagenProducto } from './producto-imagen';
import { environment } from '../../environments/environment';

/**
 * Obtiene la lista de fotografías guardadas y publicadas por Spring Boot.
 * Cada carpeta del backend incluye un archivo imagenes.json con un array de nombres.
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

    const base = this.urlBackend(carpeta);
    const solicitud = this.http.get<unknown>(`${base}/imagenes.json`).pipe(
      map((contenido) => this.extraerNombres(contenido).map((nombre) => this.urlArchivo(base, nombre))),
      catchError(() => of([] as string[])),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.cache.set(carpeta, solicitud);
    return solicitud;
  }

  /** Borra una entrada cacheada después de agregar imágenes nuevas. */
  invalidarCache(imagenUrl?: string | null): void {
    const carpeta = rutaPublicaImagenProducto(imagenUrl);
    if (carpeta) this.cache.delete(carpeta);
  }

  private urlBackend(carpeta: string): string {
    // Las URLs absolutas se respetan; las rutas img/productos salen por el contexto API de Spring.
    if (/^https?:\/\//i.test(carpeta)) return carpeta;
    if (carpeta.startsWith('/img/productos/')) return `${environment.apiUrl}${carpeta}`;
    return carpeta;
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
