import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Producto, Paginacion } from '../models/producto.model';
@Injectable({ providedIn: 'root' })
export class ProductoService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/productos';
  obtenerProductos(texto = '') {
    let params = new HttpParams().set('limit', '100');
    if (texto) params = params.set('texto', texto);
    return this.http.get<Paginacion<Producto>>(this.url, { params }).pipe(map((r) => r.data || []));
  }
  obtenerProducto(id: number) {
    return this.http.get<Producto>(this.url + '/' + id);
  }
  crearProducto(p: Producto) {
    return this.http.post<Producto>(this.url, p);
  }
  actualizarProducto(id: number, p: Producto) {
    return this.http.put<Producto>(this.url + '/' + id, p);
  }
  subirImagenes(id: number, imagenes: File[]) {
    const datos = new FormData();
    imagenes.forEach((imagen) => datos.append('imagenes', imagen, imagen.name));
    return this.http.post<string[]>(`${this.url}/${id}/imagenes`, datos);
  }
  eliminarImagen(id: number, nombre: string) {
    const params = new HttpParams().set('nombre', nombre);
    return this.http.delete<string[]>(`${this.url}/${id}/imagenes`, { params });
  }
  establecerPortada(id: number, nombre: string) {
    const params = new HttpParams().set('nombre', nombre);
    return this.http.put<string[]>(`${this.url}/${id}/imagenes/portada`, null, { params });
  }
  eliminarProducto(id: number) {
    return this.http.delete<void>(this.url + '/' + id);
  }
}
