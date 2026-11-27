import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Categoria } from '../models/categoria.model';
@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private http = inject(HttpClient);
  obtenerCategorias() {
    return this.http
      .get<{ data: Categoria[] }>(environment.apiUrl + '/categorias?limit=100')
      .pipe(map((r) => r.data || []));
  }
}
