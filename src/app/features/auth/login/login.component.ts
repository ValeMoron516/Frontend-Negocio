import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { textoDeError } from '../../../core/utils/mensaje-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="panel compact">
      <h2>Ingresar a NegocioApp</h2>
      <p class="error" *ngIf="error()">{{ error() }}</p>
      <form (ngSubmit)="iniciarSesion()">
        <label>
          Correo
          <input name="email" type="email" required [(ngModel)]="credenciales.email" />
        </label>
        <label>
          Contraseña
          <input name="password" type="password" required [(ngModel)]="credenciales.password" />
        </label>
        <button [disabled]="cargando()">Ingresar</button>
      </form>
      <a routerLink="/registro" [queryParams]="{ returnUrl: route.snapshot.queryParamMap.get('returnUrl') }">
        Crear cuenta
      </a>
    </section>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  route = inject(ActivatedRoute);

  cargando = signal(false);
  /** Si el interceptor nos mandó acá porque la sesión venció, lo avisamos. */
  error = signal(
    this.route.snapshot.queryParamMap.get('sesionVencida')
      ? 'Tu sesión venció. Ingresá de nuevo para continuar.'
      : '',
  );
  credenciales = { email: '', password: '' };

  /** Adónde ir después de ingresar: la pantalla que se intentó abrir, o el panel del cliente. */
  private destino() {
    const url = this.route.snapshot.queryParamMap.get('returnUrl') || '/cliente';
    return url.startsWith('/') && !url.startsWith('//') ? url : '/cliente';
  }

  iniciarSesion() {
    this.cargando.set(true);
    this.error.set('');

    this.auth.login(this.credenciales).subscribe({
      next: () => this.router.navigateByUrl(this.destino()),
      error: (e) => {
        this.error.set(
          textoDeError(e, {
            0: 'No se pudo conectar con el servidor. Revisá que el backend esté encendido.',
            401: 'Correo o contraseña incorrectos.',
          }),
        );
        this.cargando.set(false);
      },
    });
  }
}