import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NegocioApiService, UsuarioAdmin } from '../../core/services/negocio-api.service';
import { textoDeError } from '../../core/utils/mensaje-error';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="page-topline">
      <div>
        <span class="kicker">ADMINISTRACIÓN</span>
        <h1>Usuarios registrados</h1>
        <p>Consulta de cuentas. No se muestran contraseñas ni tokens.</p>
      </div>
      <a routerLink="/admin" class="btn btn-soft">← Solicitudes</a>
    </header>

    <p class="error-banner" role="alert" *ngIf="error()">{{ error() }}</p>

    <section class="checkout-card">
      <table class="admin-table tabla-tarjetas" style="width: 100%; text-align: left">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Teléfono</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let u of usuarios()">
            <td data-label="ID">{{ u.id }}</td>
            <td data-label="Nombre">{{ u.nombre }} {{ u.apellido || '' }}</td>
            <td data-label="Correo">{{ u.email }}</td>
            <td data-label="Teléfono">{{ u.telefono || '—' }}</td>
          </tr>
        </tbody>
      </table>

      <p class="empty-soft" *ngIf="!usuarios().length && !error()">
        No hay usuarios en esta página.
      </p>

      <div class="catalog-toolbar">
        <button class="btn btn-soft" [disabled]="pagina <= 1" (click)="cargar(pagina - 1)">
          Anterior
        </button>
        <span>Página {{ pagina }}</span>
        <button class="btn btn-soft" [disabled]="usuarios().length < 20" (click)="cargar(pagina + 1)">
          Siguiente
        </button>
      </div>
    </section>
  `,
})
export class UsuariosAdminComponent implements OnInit {
  private api = inject(NegocioApiService);

  usuarios = signal<UsuarioAdmin[]>([]);
  error = signal('');
  pagina = 1;

  ngOnInit() {
    this.cargar(1);
  }

  cargar(n: number) {
    if (n < 1) return;
    this.error.set('');

    this.api.usuarios(n).subscribe({
      next: (r) => {
        this.pagina = n;
        this.usuarios.set(r.data || []);
      },
      error: (e) => this.error.set('No se pudieron cargar los usuarios. ' + textoDeError(e)),
    });
  }
}