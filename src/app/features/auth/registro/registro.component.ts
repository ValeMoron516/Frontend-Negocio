import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { textoDeError } from '../../../core/utils/mensaje-error';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="panel compact">
      <h2>Crear cuenta de cliente</h2>
      <p class="error" *ngIf="error()">{{ error() }}</p>
      <form (ngSubmit)="registrar()">
        <label>
          Nombre
          <input name="nombre" required [(ngModel)]="datos.nombre" />
        </label>
        <label>
          Apellido
          <input name="apellido" required [(ngModel)]="datos.apellido" />
        </label>
        <label>
          Teléfono
          <input name="telefono" [(ngModel)]="datos.telefono" />
        </label>
        <label>
          Correo
          <input name="email" type="email" required [(ngModel)]="datos.email" />
        </label>
        <label>
          Contraseña
          <input
            name="password"
            type="password"
            required
            minlength="8"
            [(ngModel)]="datos.password"
          />
        </label>
        <button>Registrarme</button>
      </form>
      <a routerLink="/login" [queryParams]="{ returnUrl: route.snapshot.queryParamMap.get('returnUrl') }">
        Ya tengo cuenta
      </a>
    </section>
  `,
})
export class RegistroComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  route = inject(ActivatedRoute);

  error = signal('');
  datos = { nombre: '', apellido: '', telefono: '', email: '', password: '' };

  /** Adónde ir después de registrarse: la pantalla que se intentó abrir, o el panel del cliente. */
  private destino() {
    const url = this.route.snapshot.queryParamMap.get('returnUrl') || '/cliente';
    return url.startsWith('/') && !url.startsWith('//') ? url : '/cliente';
  }

  registrar() {
    this.error.set('');

    this.auth.registro(this.datos).subscribe({
      next: () => this.router.navigateByUrl(this.destino()),
      error: (e) =>
        this.error.set(
          textoDeError(e, {
            0: 'No se pudo conectar con el servidor. Revisá que el backend esté encendido.',
            409: 'Ese correo ya está registrado. Probá iniciar sesión.',
          }),
        ),
    });
  }
}