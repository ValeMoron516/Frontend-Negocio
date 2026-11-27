import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DetalleVenta, DetalleVentaRequest } from '../models/detalle-venta.model';

/**
 * Servicio encargado de la comunicación HTTP con el Backend (Spring Boot)
 * para los detalles de venta (renglones de cada compra).
 *
 * El header `Authorization: Bearer ...` lo agrega `jwtInterceptor` automáticamente.
 */
@Injectable({
  providedIn: 'root',
})
export class DetalleVentaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/detalles-ventas`;

  /** Solo ADMIN. El backend responde 204 (sin cuerpo) si no hay datos. */
  obtenerTodos(): Observable<DetalleVenta[]> {
    return this.http
      .get<DetalleVenta[] | null>(this.apiUrl)
      .pipe(map((detalles) => detalles ?? []));
  }

  obtenerPorId(id: number): Observable<DetalleVenta> {
    return this.http.get<DetalleVenta>(`${this.apiUrl}/${id}`);
  }

  /** Renglones de una venta. */
  obtenerPorVenta(ventaId: number): Observable<DetalleVenta[]> {
    return this.http.get<DetalleVenta[]>(`${this.apiUrl}/venta/${ventaId}/detalles`);
  }

  /** Renglones donde se vendió un producto (dueño del negocio o ADMIN). */
  obtenerPorProducto(productoId: number): Observable<DetalleVenta[]> {
    return this.http.get<DetalleVenta[]>(`${this.apiUrl}/productos/${productoId}/detalles-ventas`);
  }

  /** Agrega un producto a una venta PENDIENTE. */
  agregarDetalle(detalle: DetalleVentaRequest): Observable<DetalleVenta> {
    return this.http.post<DetalleVenta>(this.apiUrl, detalle);
  }

  /** Cambia la cantidad de un renglón (el backend solo usa la cantidad del cuerpo). */
  actualizarCantidad(id: number, cantidad: number): Observable<DetalleVenta> {
    return this.http.put<DetalleVenta>(`${this.apiUrl}/${id}`, { cantidad });
  }

  eliminarDetalle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
