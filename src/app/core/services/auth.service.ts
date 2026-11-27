import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, RegisterRequest } from '../models/auth.model';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private base = environment.apiUrl + '/auth';
  private readUser(): LoginResponse['usuario'] | null {
    try {
      return JSON.parse(localStorage.getItem('negocio_user') || 'null');
    } catch {
      return null;
    }
  }
  estaAutenticado = signal(!!localStorage.getItem('token'));
  usuario = signal<LoginResponse['usuario'] | null>(this.readUser());
  usuarioActual = signal<string | null>(this.readUser()?.email || null);
  roles = signal<string[]>(this.readUser()?.roles || []);
  login(body: LoginRequest) {
    return this.http
      .post<LoginResponse>(this.base + '/login', body)
      .pipe(tap((r) => this.guardar(r)));
  }
  registro(body: RegisterRequest) {
    return this.http
      .post<LoginResponse>(this.base + '/registro', body)
      .pipe(tap((r) => this.guardar(r)));
  }
  private guardar(r: LoginResponse) {
    if (!r.accessToken || !r.usuario) throw new Error('Respuesta de autenticación inválida');
    localStorage.setItem('token', r.accessToken);
    localStorage.setItem('negocio_user', JSON.stringify(r.usuario));
    this.usuario.set(r.usuario);
    this.roles.set(r.usuario.roles);
    this.usuarioActual.set(r.usuario.email);
    this.estaAutenticado.set(true);
  }
  esRol(rol: string) {
    return this.roles().some(
      (r) =>
        r.toUpperCase() === rol.toUpperCase() ||
        (rol === 'ADMIN' && r.toUpperCase() === 'ADMINISTRADOR'),
    );
  }
  obtenerToken() {
    return localStorage.getItem('token');
  }
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('negocio_user');
    localStorage.removeItem('usuario_email');
    this.usuario.set(null);
    this.roles.set([]);
    this.usuarioActual.set(null);
    this.estaAutenticado.set(false);
  }
}
