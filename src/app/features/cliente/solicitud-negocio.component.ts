import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NegocioApiService, SolicitudNegocio } from '../../core/services/negocio-api.service';
import { textoDeError } from '../../core/utils/mensaje-error';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <header class="page-topline">
      <div>
        <span class="kicker">TU COMERCIO EN NEGOCIOAPP</span>
        <h1>Solicitar abrir un negocio</h1>
        <p>
          Mandá tu solicitud para que un administrador la revise. Tu cuenta seguirá siendo de
          cliente.
        </p>
      </div>
      <a routerLink="/cliente" class="btn btn-soft">Volver a Mi cuenta</a>
    </header>

    <p class="error-banner" role="alert" *ngIf="error()">{{ error() }}</p>
    <p class="success-banner" role="status" *ngIf="mensaje()">{{ mensaje() }}</p>

    <section class="checkout-card">
      <h2>Presentá tu negocio</h2>
      <form class="sub-form" (ngSubmit)="enviar()">
        <div class="form-grid">
          <label>
            Nombre del comercio *
            <input
              name="nombre"
              required
              minlength="2"
              maxlength="150"
              placeholder="Ej.: Pinturería Lucci"
              [(ngModel)]="nombre"
            />
          </label>
          <label>
            Descripción
            <textarea
              name="descripcion"
              maxlength="2000"
              placeholder="Contanos qué vende tu comercio"
              [(ngModel)]="descripcion"
            ></textarea>
          </label>
        </div>
        <button
          class="btn btn-primary"
          type="submit"
          [disabled]="enviando() || nombre.trim().length < 2"
        >
          {{ enviando() ? 'Enviando…' : 'Enviar solicitud' }}
        </button>
      </form>
    </section>

    <section class="dashboard-section">
      <div class="section-heading tight">
        <div>
          <h2>Estado de mis solicitudes</h2>
          <p>Solo se muestran solicitudes vinculadas a tu cuenta.</p>
        </div>
        <button class="btn btn-soft" (click)="cargar()">Actualizar</button>
      </div>
      <div class="approval-list">
        <article class="approval-row" *ngFor="let s of solicitudes()">
          <div class="approval-info">
            <h3>{{ s.nombre }}</h3>
            <p>{{ s.descripcion }}</p>
            <span class="status-pill" [class.delivered]="s.estado === 'APROBADA'">{{
              s.estado
            }}</span>
            <p *ngIf="s.motivoRechazo">Motivo: {{ s.motivoRechazo }}</p>
            <p *ngIf="s.estado === 'APROBADA'">
              Cerrá sesión y volvé a ingresar para habilitar el panel de negocio.
            </p>
          </div>
        </article>
      </div>
      <div *ngIf="!solicitudes().length" class="empty-soft">
        Todavía no hay solicitudes en tu cuenta.
      </div>
    </section>
  `,
})
export class SolicitudNegocioComponent implements OnInit {
  private api = inject(NegocioApiService);

  nombre = '';
  descripcion = '';
  enviando = signal(false);
  solicitudes = signal<SolicitudNegocio[]>([]);
  error = signal('');
  mensaje = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.api.misSolicitudes().subscribe({
      next: (xs) => this.solicitudes.set(xs),
      error: (e) => this.error.set('No se pudieron consultar tus solicitudes. ' + textoDeError(e)),
    });
  }

  enviar() {
    if (this.nombre.trim().length < 2) return;
    this.enviando.set(true);
    this.error.set('');
    this.mensaje.set('');

    this.api.solicitarNegocio(this.nombre.trim(), this.descripcion.trim()).subscribe({
      next: () => {
        this.mensaje.set('Solicitud enviada. Quedó pendiente de aprobación.');
        this.nombre = '';
        this.descripcion = '';
        this.enviando.set(false);
        this.cargar();
      },
      error: (e) => {
        this.error.set(
          'No se pudo enviar la solicitud. ' +
            textoDeError(e, { 409: 'Ya existe una solicitud con ese nombre.' }),
        );
        this.enviando.set(false);
      },
    });
  }
}