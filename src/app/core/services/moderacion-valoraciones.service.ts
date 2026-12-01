import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  EstadoModeracion,
  ValoracionProductoModerada,
} from '../models/moderacion-valoraciones.model';
import { ValoracionNegocio } from '../models/valoracion-negocio.model';

/**
 * Llamadas HTTP de la moderación de valoraciones. Solo funcionan con un usuario ADMIN:
 * el backend responde 403 a cualquier otro rol.
 */
@Injectable({
  providedIn: 'root',
})
export class ModeracionValoracionesService {
  private readonly http = inject(HttpClient);
  private readonly urlNegocio = `${environment.apiUrl}/valoraciones-negocio`;
  private readonly urlProducto = `${environment.apiUrl}/valoraciones`;

  listarNegocios(estado: EstadoModeracion): Observable<ValoracionNegocio[]> {
    return this.http.get<ValoracionNegocio[]>(`${this.urlNegocio}/moderacion`, {
      params: { estado },
    });
  }

  aprobarNegocio(id: number): Observable<ValoracionNegocio> {
    return this.http.patch<ValoracionNegocio>(`${this.urlNegocio}/${id}/aprobar`, {});
  }

  rechazarNegocio(id: number): Observable<ValoracionNegocio> {
    return this.http.patch<ValoracionNegocio>(`${this.urlNegocio}/${id}/rechazar`, {});
  }

  listarProductos(estado: EstadoModeracion): Observable<ValoracionProductoModerada[]> {
    return this.http.get<ValoracionProductoModerada[]>(`${this.urlProducto}/moderacion`, {
      params: { estado },
    });
  }

  aprobarProducto(id: number): Observable<ValoracionProductoModerada> {
    return this.http.patch<ValoracionProductoModerada>(`${this.urlProducto}/${id}/aprobar`, {});
  }

  rechazarProducto(id: number): Observable<ValoracionProductoModerada> {
    return this.http.patch<ValoracionProductoModerada>(`${this.urlProducto}/${id}/rechazar`, {});
  }
}