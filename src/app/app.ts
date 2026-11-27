import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { NegocioApiService } from './core/services/negocio-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly authService = inject(AuthService);
  readonly carrito = inject(NegocioApiService);
  private router = inject(Router);

  /** En el celular, el menú principal se abre y se cierra con el botón ☰. */
  readonly menuAbierto = signal(false);

  alternarMenu() {
    this.menuAbierto.update((abierto) => !abierto);
  }

  cerrarMenu() {
    this.menuAbierto.set(false);
  }

  salir() {
    this.cerrarMenu();
    this.authService.logout();
    void this.router.navigateByUrl('/');
  }
}