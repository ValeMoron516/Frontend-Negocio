import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ValoracionNegocio, ValoracionNegocioRequest } from '../models/valoracion-negocio.model';

/**
 * Servicio encargado de la comunicación HTTP con el Backend (Spring Boot)
 * para las valoraciones de negocios.
 *
 * El header `Authorization: Bearer ...` lo agrega `jwtInterceptor` automáticamente.
 */
@Injectable({
  providedIn: 'root',
})
export class ValoracionNegocioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/valoraciones-negocio`;

  obtenerTodas(): Observable<ValoracionNegocio[]> {
    return this.http.get<ValoracionNegocio[]>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<ValoracionNegocio> {
    return this.http.get<ValoracionNegocio>(`${this.apiUrl}/${id}`);
  }

  obtenerPorNegocio(negocioId: number): Observable<ValoracionNegocio[]> {
    return this.http.get<ValoracionNegocio[]>(`${this.apiUrl}/negocios/${negocioId}/valoraciones`);
  }

  /** Solo el propio cliente o un ADMIN. */
  obtenerPorCliente(clienteId: number): Observable<ValoracionNegocio[]> {
    return this.http.get<ValoracionNegocio[]>(
      `${this.apiUrl}/clientes/${clienteId}/valoraciones-negocios`,
    );
  }

  /** Esta ruta del backend responde { data: [...] }, a diferencia de las demás. */
  obtenerPorEstrellas(estrellas: number): Observable<ValoracionNegocio[]> {
    return this.http
      .get<{ data: ValoracionNegocio[] }>(`${this.apiUrl}/estrellas/${estrellas}`)
      .pipe(map((respuesta) => respuesta.data));
  }

  /** El cliente debe tener una compra ENTREGADA en ese negocio y no haberlo valorado antes. */
  crearValoracion(valoracion: ValoracionNegocioRequest): Observable<ValoracionNegocio> {
    return this.http.post<ValoracionNegocio>(this.apiUrl, valoracion);
  }

  actualizarValoracion(
    id: number,
    cambios: Pick<ValoracionNegocioRequest, 'estrellas' | 'comentario'>,
  ): Observable<ValoracionNegocio> {
    return this.http.patch<ValoracionNegocio>(`${this.apiUrl}/${id}`, cambios);
  }

  eliminarValoracion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
