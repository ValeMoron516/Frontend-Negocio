import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Perfil } from '../models/perfil.model';
import { AuthService } from './auth.service';

/**
 * Guarda el perfil (id y roles) del usuario logueado, consultando GET /auth/me.
 * Se recarga solo cuando hay sesión y se borra al cerrar sesión.
 *
 * Los roles que reconoce el backend (AccessGuard) son: ADMIN (o ADMINISTRADOR), NEGOCIO y CLIENTE.
 * Igual que el backend, el ADMIN también cuenta como cliente y como negocio.
 */
@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly meUrl = `${environment.apiUrl}/auth/me`;

  readonly perfil = signal<Perfil | null>(null);
  readonly usuarioId = computed(() => this.perfil()?.id ?? null);

  private readonly roles = computed(() =>
    (this.perfil()?.roles ?? []).map((rol) => {
      const normalizado = rol.toUpperCase();
      return normalizado === 'ADMINISTRADOR' ? 'ADMIN' : normalizado;
    }),
  );

  readonly esAdmin = computed(() => this.roles().includes('ADMIN'));
  readonly esCliente = computed(() => this.esAdmin() || this.roles().includes('CLIENTE'));
  readonly esNegocio = computed(() => this.esAdmin() || this.roles().includes('NEGOCIO'));

  constructor() {
    effect(() => {
      const haySesion = this.authService.estaAutenticado();
      untracked(() => {
        if (haySesion) {
          this.cargarPerfil();
        } else {
          this.perfil.set(null);
        }
      });
    });
  }

  cargarPerfil(): void {
    this.http.get<Perfil>(this.meUrl).subscribe({
      next: (perfil) => this.perfil.set(perfil),
      error: () => this.perfil.set(null),
    });
  }
}
