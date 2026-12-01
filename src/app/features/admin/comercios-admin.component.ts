import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NegocioApiService, ComercioAdmin } from '../../core/services/negocio-api.service';
import { textoDeError } from '../../core/utils/mensaje-error';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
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
        Gestioná la disponibilidad de los comercios sin eliminar sus datos ni pedidos.
      </div>
    </aside>
    <div class="workspace-content">
      <header class="workspace-page-heading">
        <div><span class="kicker">ADMINISTRACIÓN</span><h1>Comercios</h1><p>Administrá los negocios registrados en la plataforma.</p></div>
        <a class="btn btn-secondary" routerLink="/admin">← Volver al resumen</a>
      </header>
      <section class="dashboard-section" id="comercios">
        <div class="section-heading tight">
          <div><h2>Comercios registrados</h2><p>Gestioná la disponibilidad sin eliminar datos ni pedidos.</p></div>
          <button class="btn btn-secondary" (click)="cargarComercios()" [disabled]="cargandoComercios() || comercioProcesando() !== null">Actualizar</button>
        </div>
        <p *ngIf="cargandoComercios()">Cargando comercios...</p>
        <p class="error-banner" role="alert" *ngIf="errorComercios()">{{ errorComercios() }}</p>
        <p class="success-banner" role="status" *ngIf="mensajeComercios()">{{ mensajeComercios() }}</p>
        <div class="approval-list">
          <article class="approval-row" *ngFor="let c of comercios()">
            <div class="approval-icon"><img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true" /></div>
            <div class="approval-info"><h3>{{ c.nombre }}</h3><p>{{ c.descripcion }}</p>
              <span class="status-pill" [class.delivered]="c.habilitado">{{ c.habilitado ? 'Habilitado' : 'Suspendido' }}</span>
            </div>
            <div class="approval-actions">
              <button type="button" class="btn" [class.btn-success]="!c.habilitado" [class.btn-danger-subtle]="c.habilitado"
                [disabled]="comercioProcesando() !== null || cargandoComercios()" (click)="cambiarComercio(c)">{{ c.habilitado ? 'Deshabilitar' : 'Habilitar' }}</button>
            </div>
          </article>
        </div>
        <p *ngIf="!cargandoComercios() && !errorComercios() && !comercios().length">No hay comercios aprobados.</p>
      </section>
    </div>
  </div>`,
})
export class ComerciosAdminComponent implements OnInit {
  private api = inject(NegocioApiService);
  comercios = signal<ComercioAdmin[]>([]);
  cargandoComercios = signal(false);
  comercioProcesando = signal<number | null>(null);
  errorComercios = signal('');
  mensajeComercios = signal('');
  ngOnInit() { this.cargarComercios(); }
  cargarComercios() {
    this.cargandoComercios.set(true);
    this.errorComercios.set('');
    this.api.comerciosAdmin().subscribe({
      next: v => { this.comercios.set(v); this.cargandoComercios.set(false); },
      error: e => { this.errorComercios.set('No se pudieron consultar los comercios. ' + textoDeError(e)); this.cargandoComercios.set(false); }
    });
  }
  cambiarComercio(c: ComercioAdmin) {
    if (this.comercioProcesando() !== null || this.cargandoComercios()) return;
    if (!window.confirm((c.habilitado ? 'Deshabilitar ' : 'Habilitar ') + c.nombre + '?')) return;
    this.comercioProcesando.set(c.id);
    this.errorComercios.set('');
    this.mensajeComercios.set('');
    this.api.cambiarHabilitacion(c.id, !c.habilitado).subscribe({
      next: v => {
        this.comercios.update(xs => xs.map(x => x.id === v.id ? v : x));
        this.comercioProcesando.set(null);
        this.mensajeComercios.set(v.habilitado ? 'Comercio habilitado' : 'Comercio suspendido');
      },
      error: e => { this.comercioProcesando.set(null); this.errorComercios.set('No se pudo cambiar el estado. ' + textoDeError(e)); }
    });
  }
}
