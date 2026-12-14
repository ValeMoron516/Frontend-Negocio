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
          <span class="results-count" aria-live="polite">{{ solicitudesFiltradas().length }} de {{ solicitudes().length }} solicitudes</span>
        </div>
        <div class="approval-filter-panel">
          <div class="approval-filters" role="group" aria-label="Filtrar solicitudes por estado">
            <button type="button" *ngFor="let f of filtrosSolicitudes"
              class="btn approval-filter"
              [class.btn-primary]="filtroSolicitudes() === f.estado"
              [class.btn-secondary]="filtroSolicitudes() !== f.estado"
              [attr.aria-pressed]="filtroSolicitudes() === f.estado"
              (click)="filtroSolicitudes.set(f.estado)">
              {{ f.label }} <span class="approval-filter-count">{{ cantidadPorEstado(f.estado) }}</span>
            </button>
          </div>
          <label class="approval-search">
            <span>Buscar comercio</span>
            <input class="form-control" type="search" placeholder="Nombre del comercio"
              [ngModel]="busquedaSolicitudes()" (ngModelChange)="busquedaSolicitudes.set($event)" />
          </label>
        </div>
        <div class="approval-list">
          <article class="approval-row" *ngFor="let s of solicitudesFiltradas()">
            <div class="approval-icon">
              <img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true" />
            </div>
            <div class="approval-info">
              <h3>
                {{ s.nombre || 'Solicitud #' + s.id }}
                <span class="demo-badge" *ngIf="esDemoSolicitud(s)">Solo demostración</span>
              </h3>
              <p>{{ s.descripcion || 'Sin descripción' }}</p>
              <span class="status-pill approval-state"
                [class.state-approved]="s.estado === 'APROBADA'"
                [class.state-rejected]="s.estado === 'RECHAZADA'"
                [class.state-pending]="esPendiente(s)"
              >{{ esPendiente(s) ? 'PENDIENTE' : (s.estado || 'SIN ESTADO') }}</span
              ><small *ngIf="esDemoSolicitud(s)" class="demo-action-note"
                >Solicitud ficticia: no admite aprobaciones ni rechazos</small
              >
            </div>
            <div class="approval-actions" *ngIf="esPendiente(s)">
              <ng-container>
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
            </div>
          </article>
        </div>
        <div *ngIf="!solicitudesFiltradas().length" class="empty-soft" role="status">
          {{ busquedaSolicitudes().trim()
            ? 'No se encontraron comercios con ese nombre y estado.'
            : filtroSolicitudes() === 'PENDIENTE'
              ? 'No hay solicitudes pendientes de revisión.'
              : 'No hay solicitudes para mostrar en este estado.' }}
        </div>
      </section>

    </div>
  </div>`,
  styles: [`
    .approval-filter-panel {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      justify-content: space-between;
      gap: 14px;
      padding: 14px;
      margin: 16px 0 8px;
      border: 1px solid var(--line, #dbe5f2);
      border-radius: 14px;
      background: #f4f7fc;
    }
    .approval-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .approval-filter {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      white-space: nowrap;
    }
    .approval-filter-count {
      display: inline-grid;
      place-items: center;
      min-width: 23px;
      min-height: 23px;
      padding: 0 5px;
      border-radius: 8px;
      background: rgba(25, 86, 167, .11);
    }
    .approval-filter.btn-primary .approval-filter-count {
      background: rgba(255, 255, 255, .22);
    }
    .approval-search {
      display: grid;
      gap: 6px;
      flex: 1 1 200px;
      max-width: 320px;
      font-size: .8rem;
      font-weight: 700;
      color: #253e61;
    }
    .approval-search .form-control {
  width: 100%;
  box-sizing: border-box;
  height: 44px;
  padding: 10px 14px;
  border: 1px solid #c6d8ef;
  border-radius: 10px;
  background: white;
  color: #17365d;
  font: inherit;
}
.approval-filter[aria-pressed="false"] {
  background: #eaf1fc;
  color: #124a91;
  border: 1px solid #cfddf2;
}
.approval-search .form-control:focus {
  border-color: #146add;
  box-shadow: 0 0 0 3px #146add20;
}
.approval-filter.btn-secondary {
  background: #eaf1fc;
  color: #124a91;
  border: 1px solid #cfddf2;
}
    .approval-row .approval-info { min-width: 0; overflow-wrap: anywhere; }
    .status-pill.approval-state { color: #53647a; background: #e9eef5; }
    .status-pill.state-approved { color: #087242; background: #d9f8e8; }
    .status-pill.state-pending { color: #815000; background: #fff3cb; }
    .status-pill.state-rejected { color: #a82535; background: #ffe3e7; }
    @media (max-width: 760px) {
      .approval-search { max-width: none; }
    }
  `],
})
export class PanelAdminComponent implements OnInit {
  private api = inject(NegocioApiService);
  motivos: Record<number, string> = {};
  solicitudes = signal<{ id: number; nombre?: string; descripcion?: string; estado?: string }[]>(
    [],
  );
  filtroSolicitudes = signal<'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'TODAS'>('PENDIENTE');
  busquedaSolicitudes = signal('');
  readonly filtrosSolicitudes = [
    { estado: 'PENDIENTE', label: 'Pendientes' },
    { estado: 'APROBADA', label: 'Aprobadas' },
    { estado: 'RECHAZADA', label: 'Rechazadas' },
    { estado: 'TODAS', label: 'Todas' },
  ] as const;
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
  private coincideEstado(
    s: { id: number; nombre?: string; descripcion?: string; estado?: string },
    estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'TODAS',
  ) {
    return estado === 'TODAS' || (estado === 'PENDIENTE' ? this.esPendiente(s) : s.estado === estado);
  }
  cantidadPorEstado(estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'TODAS') {
    return this.solicitudes().filter((s) => this.coincideEstado(s, estado)).length;
  }
  private normalizarBusqueda(texto: string) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  solicitudesFiltradas() {
    const busqueda = this.normalizarBusqueda(this.busquedaSolicitudes());
    const estado = this.filtroSolicitudes();
    return this.solicitudes()
      .filter((s) => this.coincideEstado(s, estado))
      .filter((s) => !busqueda || this.normalizarBusqueda(s.nombre || 'Solicitud #' + s.id).includes(busqueda))
      .sort((a, b) => b.id - a.id);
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
