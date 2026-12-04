import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NegocioApiService, ComercioAdmin } from '../../core/services/negocio-api.service';
import { textoDeError } from '../../core/utils/mensaje-error';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  styles: [`
    .workspace-sidebar nav a[aria-current="page"] {
      background: #1c4780; color: #fff; box-shadow: inset 3px 0 #16bec9;
    }
    .comercios-panel .section-heading { gap: 14px; }
    .comercios-panel .section-heading .btn-secondary {
      background: #eef5ff; border: 1px solid #cbdcf3; color: #1455a2;
    }
    .comercios-total {
      display: inline-flex; align-items: center; gap: 7px; margin: 4px 0 18px;
      padding: 7px 12px; background: #edf5ff; border-radius: 20px;
      color: #265884; font-size: .82rem; font-weight: 650;
    }
    .comercios-grupos { display: grid; gap: 22px; }
    .comercios-grupo {
      --grupo-color: #087242; --grupo-fondo: #edf9f3; --grupo-linea: #cbe9d8;
      border: 1px solid #dce6f3; border-radius: 14px; overflow: hidden; min-width: 0;
    }
    .comercios-grupo.suspendidos {
      --grupo-color: #885b0a; --grupo-fondo: #fff7e4; --grupo-linea: #eadbb6;
    }
    .grupo-encabezado {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      background: var(--grupo-fondo); border-left: 4px solid var(--grupo-color);
      border-bottom: 1px solid var(--grupo-linea); padding: 15px 17px;
    }
    .grupo-encabezado h3 { font-size: 1.04rem; color: var(--grupo-color); margin: 0 0 4px; }
    .grupo-encabezado p { color: #51657a; font-size: .82rem; margin: 0; }
    .grupo-cantidad {
      flex-shrink: 0; color: var(--grupo-color); background: #fff;
      border: 1px solid var(--grupo-linea); padding: 6px 12px;
      border-radius: 20px; font-size: .84rem; font-weight: 800;
    }
    .comercios-grupo .approval-list { padding: 0 16px; }
    .comercios-grupo .approval-row {
      padding: 14px 0; gap: 13px; border-top: 1px solid #e5edf6;
    }
    .comercios-grupo .approval-row:first-child { border-top: 0; }
    .comercios-grupo .approval-icon {
      flex: 0 0 46px; width: 46px; height: 46px; display: grid; place-items: center;
      padding: 10px; background: #eef5ff; border-radius: 10px;
    }
    .comercios-grupo.suspendidos .approval-icon { background: #f7f1e5; }
    .comercios-grupo .approval-info { min-width: 0; overflow-wrap: anywhere; }
    .comercios-grupo .approval-actions { flex-shrink: 0; }
    .comercios-grupo .approval-actions .btn { min-width: 116px; }
    .grupo-vacio { padding: 20px 16px; color: #65758e; margin: 0; font-size: .88rem; }
    @media (max-width: 620px) {
      .grupo-encabezado { padding: 13px; }
      .comercios-grupo .approval-list { padding: 0 12px; }
      .comercios-grupo .approval-row { flex-wrap: wrap; align-items: flex-start; }
      .comercios-grupo .approval-info { flex: 1 1 55%; }
      .comercios-grupo .approval-actions { width: 100%; justify-content: flex-end; }
    }
  `],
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
        <a routerLink="/admin/comercios" aria-current="page"><img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true" /> Comercios</a>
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
      <section class="dashboard-section comercios-panel" id="comercios">
        <div class="section-heading tight">
          <div><h2>Comercios registrados</h2><p>Gestioná la disponibilidad sin eliminar datos ni pedidos.</p></div>
          <button class="btn btn-secondary" (click)="cargarComercios()" [disabled]="cargandoComercios() || comercioProcesando() !== null">Actualizar</button>
        </div>
        <p *ngIf="cargandoComercios()">Cargando comercios...</p>
        <p class="error-banner" role="alert" *ngIf="errorComercios()">{{ errorComercios() }}</p>
        <p class="success-banner" role="status" *ngIf="mensajeComercios()">{{ mensajeComercios() }}</p>
        <ng-container *ngIf="comercios().length">
          <div class="comercios-total">{{ comercios().length }} comercios registrados</div>
          <div class="comercios-grupos">
            <section class="comercios-grupo" *ngFor="let grupo of gruposComercios()"
              [class.suspendidos]="!grupo.habilitados" [attr.aria-label]="grupo.titulo">
              <header class="grupo-encabezado">
                <div><h3>{{ grupo.titulo }}</h3><p>{{ grupo.descripcion }}</p></div>
                <span class="grupo-cantidad">{{ grupo.comercios.length }}</span>
              </header>
              <p class="grupo-vacio" *ngIf="!grupo.comercios.length">No hay comercios en este grupo.</p>
                <div class="approval-list">
                  <article class="approval-row" *ngFor="let c of grupo.comercios">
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
            </section>
          </div>
        </ng-container>
        <p *ngIf="!cargandoComercios() && !errorComercios() && !comercios().length">No hay comercios aprobados.</p>
      </section>
    </div>
  </div>`,
})
export class ComerciosAdminComponent implements OnInit {
  private api = inject(NegocioApiService);
  comercios = signal<ComercioAdmin[]>([]);
  readonly gruposComercios = computed(() => {
    const ordenados = [...this.comercios()].sort((a, b) =>
      a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }) || a.id - b.id
    );
    return [
      {
        titulo: 'Comercios habilitados',
        descripcion: 'Disponibles en la plataforma.',
        habilitados: true,
        comercios: ordenados.filter(c => c.habilitado),
      },
      {
        titulo: 'Comercios deshabilitados',
        descripcion: 'Suspendidos temporalmente.',
        habilitados: false,
        comercios: ordenados.filter(c => !c.habilitado),
      },
    ];
  });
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
