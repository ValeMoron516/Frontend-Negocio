import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NegocioApiService } from '../../core/services/negocio-api.service';
import { textoDeError } from '../../core/utils/mensaje-error';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: ` <div class="workspace-layout">
    <aside class="workspace-sidebar">
      <div class="workspace-user">
        <div class="user-avatar">
          <img class="ui-icon" src="/icons/shield.svg" alt="" aria-hidden="true" />
        </div>
        <span><strong>Administrador</strong><small>Gestión de la plataforma</small></span>
      </div>
      <nav aria-label="Secciones de administración">
        <a routerLink="/admin" fragment="resumen"
          ><img class="ui-icon" src="/icons/chart.svg" alt="" aria-hidden="true" /> Resumen
          general</a
        ><a routerLink="/admin" fragment="aprobaciones"
          ><img class="ui-icon" src="/icons/check.svg" alt="" aria-hidden="true" /> Aprobaciones</a
        ><a routerLink="/admin/usuarios"
          ><img class="ui-icon" src="/icons/shield.svg" alt="" aria-hidden="true" /> Usuarios</a
        >
        <a routerLink="/admin/comercios"><img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true" /> Comercios</a>
      </nav>
      <div class="sidebar-tip">
        Las solicitudes y sus estados provienen del servidor. Solo podés aprobar o rechazar con
        autorización.
      </div>
    </aside>
    <div class="workspace-content">
      <header class="workspace-page-heading" id="resumen">
        <div>
          <span class="kicker">SUPERVISIÓN DE LA PLATAFORMA</span>
          <h1>Administración</h1>
          <p>Panel de Administrador · Revisá y gestioná las solicitudes de comercios.</p>
        </div>
        <button class="btn btn-primary" (click)="cargar()">⟳ Actualizar solicitudes</button>
      </header>
      <p class="error-banner" role="alert" *ngIf="error()">{{ error() }}</p>
      <p class="success-banner" *ngIf="mensaje()">{{ mensaje() }}</p>
      <div class="business-metrics">
        <div class="metric-card accent">
          <span class="metric-icon"
            ><img class="ui-icon" src="/icons/clipboard.svg" alt="" aria-hidden="true" /></span
          ><small>Solicitudes recibidas</small><strong>{{ solicitudes().length }}</strong>
          <p>Registros disponibles para revisar</p>
        </div>
        <div class="metric-card">
          <span class="metric-icon"
            ><img class="ui-icon" src="/icons/clock.svg" alt="" aria-hidden="true" /></span
          ><small>Pendientes</small><strong>{{ pendientes() }}</strong>
          <p>Esperando una decisión</p>
        </div>
        <div class="metric-card">
          <span class="metric-icon"
            ><img class="ui-icon" src="/icons/check.svg" alt="" aria-hidden="true" /></span
          ><small>Revisadas</small><strong>{{ solicitudes().length - pendientes() }}</strong>
          <p>Solicitudes con decisión registrada</p>
        </div>
      </div>
      <section class="dashboard-section" id="aprobaciones">
        <div class="section-heading tight">
          <div>
            <h2>Solicitudes de aprobación</h2>
            <p>Validá cada comercio antes de habilitarlo.</p>
          </div>
          <span class="results-count">{{ solicitudes().length }} solicitudes</span>
        </div>
        <div class="approval-list">
          <article class="approval-row" *ngFor="let s of solicitudes()">
            <div class="approval-icon">
              <img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true" />
            </div>
            <div class="approval-info">
              <h3>
                {{ s.nombre || 'Solicitud #' + s.id }}
                <span class="demo-badge" *ngIf="esDemoSolicitud(s)">Solo demostración</span>
              </h3>
              <p>{{ s.descripcion || 'Sin descripción' }}</p>
              <span class="status-pill" [class.delivered]="s.estado === 'APROBADA'">{{
                s.estado || 'SIN ESTADO'
              }}</span
              ><small *ngIf="esDemoSolicitud(s)" class="demo-action-note"
                >Solicitud ficticia: no admite aprobaciones ni rechazos</small
              >
            </div>
            <div class="approval-actions">
              <ng-container *ngIf="esPendiente(s); else solicitudResuelta">
                <ng-container *ngIf="solicitudEnRechazo() !== s.id; else formularioRechazo">
                  <button
                    type="button"
                    class="btn btn-success"
                    (click)="aprobar(s.id)"
                    [disabled]="procesando() !== null"
                  >
                    ✓ Aprobar
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger-subtle"
                    (click)="abrirRechazo(s.id)"
                    [disabled]="procesando() !== null"
                  >
                    ✕ Rechazar
                  </button>
                </ng-container>
                <ng-template #formularioRechazo>
                  <label class="field-label" [attr.for]="'motivo-rechazo-' + s.id"
                    >Motivo de rechazo (obligatorio)</label
                  >
                  <textarea
                    class="form-control"
                    [id]="'motivo-rechazo-' + s.id"
                    [(ngModel)]="motivos[s.id]"
                    maxlength="500"
                    rows="3"
                    placeholder="Explicá por qué se rechaza esta solicitud"
                  ></textarea>
                  <button
                    type="button"
                    class="btn btn-danger-subtle"
                    (click)="rechazar(s.id)"
                    [disabled]="procesando() !== null || !(motivos[s.id] || '').trim()"
                  >
                    Confirmar rechazo
                  </button>
                  <button
                    type="button"
                    class="btn btn-secondary"
                    (click)="cancelarRechazo()"
                    [disabled]="procesando() !== null"
                  >
                    Cancelar
                  </button>
                </ng-template>
              </ng-container>
              <ng-template #solicitudResuelta>
                <span class="status-pill" [class.delivered]="s.estado === 'APROBADA'">{{
                  s.estado === 'APROBADA'
                    ? 'Aprobada · Decisión final'
                    : s.estado === 'RECHAZADA'
                      ? 'Rechazada · Decisión final'
                      : 'No disponible'
                }}</span>
              </ng-template>
            </div>
          </article>
        </div>
        <div *ngIf="!solicitudes().length" class="empty-soft">No hay solicitudes para mostrar.</div>
      </section>

    </div>
  </div>`,
})
export class PanelAdminComponent implements OnInit {
  private api = inject(NegocioApiService);
  motivos: Record<number, string> = {};
  solicitudes = signal<{ id: number; nombre?: string; descripcion?: string; estado?: string }[]>(
    [],
  );
  error = signal('');
  mensaje = signal('');
  solicitudEnRechazo = signal<number | null>(null);
  procesando = signal<number | null>(null);
  ngOnInit() {
    this.cargar();
  }
  esDemoSolicitud(s: { id: number; nombre?: string; descripcion?: string; estado?: string }) {
    const n = (s.nombre || '').toLowerCase();
    const d = (s.descripcion || '').toLowerCase();
    return n.includes('(simulado)') && d.includes('ficticia');
  }
  esPendiente(s: { id: number; nombre?: string; descripcion?: string; estado?: string }) {
    return (
      !this.esDemoSolicitud(s) &&
      ['PENDIENTE', 'PENDIENTE_APROBACION'].includes(s.estado || 'PENDIENTE')
    );
  }
  pendientes() {
    return this.solicitudes().filter((s) => this.esPendiente(s)).length;
  }
  cargar() {
    this.api.solicitudesNegocio().subscribe({
      next: (v) => {
        this.solicitudes.set(
          v as { id: number; nombre?: string; descripcion?: string; estado?: string }[],
        );
        this.error.set('');
      },
      error: (e) => this.error.set('No se pudieron consultar las solicitudes. ' + textoDeError(e)),
    });
  }
  abrirRechazo(id: number) {
    if (
      this.procesando() !== null ||
      !this.solicitudes().some((s) => s.id === id && this.esPendiente(s))
    )
      return;
    this.error.set('');
    this.solicitudEnRechazo.set(id);
  }
  cancelarRechazo() {
    this.solicitudEnRechazo.set(null);
  }
  aprobar(id: number) {
    if (
      this.procesando() !== null ||
      !this.solicitudes().some((s) => s.id === id && this.esPendiente(s))
    )
      return;
    this.procesando.set(id);
    this.error.set('');
    this.mensaje.set('');
    this.api.aprobarSolicitud(id).subscribe({
      next: () => {
        this.procesando.set(null);
        this.mensaje.set('Solicitud aprobada');
        this.solicitudEnRechazo.set(null);
        this.solicitudes.update((xs) =>
          xs.map((s) => (s.id === id ? { ...s, estado: 'APROBADA' } : s)),
        );
        this.cargar();
      },
      error: (e) => {
        this.procesando.set(null);
        this.error.set('No se pudo aprobar la solicitud. ' + textoDeError(e));
        this.cargar();
      },
    });
  }
  rechazar(id: number) {
    if (
      this.procesando() !== null ||
      this.solicitudEnRechazo() !== id ||
      !this.solicitudes().some((s) => s.id === id && this.esPendiente(s))
    )
      return;
    const motivo = (this.motivos[id] || '').trim();
    if (!motivo) {
      this.error.set('Escribí el motivo del rechazo');
      return;
    }
    this.procesando.set(id);
    this.error.set('');
    this.mensaje.set('');
    this.api.rechazarSolicitud(id, motivo).subscribe({
      next: () => {
        this.procesando.set(null);
        this.mensaje.set('Solicitud rechazada');
        this.solicitudEnRechazo.set(null);
        this.solicitudes.update((xs) =>
          xs.map((s) => (s.id === id ? { ...s, estado: 'RECHAZADA' } : s)),
        );
        this.cargar();
      },
      error: (e) => {
        this.procesando.set(null);
        this.error.set('No se pudo rechazar la solicitud. ' + textoDeError(e));
        this.cargar();
      },
    });
  }
}
