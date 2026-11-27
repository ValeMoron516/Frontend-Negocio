import {CommonModule} from '@angular/common';
import {Component, OnInit, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {Negocio, NegocioApiService, Venta} from '../../core/services/negocio-api.service';
import {PrecioArPipe} from '../../shared/precio-ar.pipe';
import {textoDeError} from '../../core/utils/mensaje-error';

/** Página de pedidos y ventas de los comercios propios, sin datos simulados. */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PrecioArPipe],
  template: `
    <div class="workspace-layout">
      <aside class="workspace-sidebar">
        <div class="workspace-user">
          <div class="user-avatar"><img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true"></div>
          <span><strong>Mis comercios</strong><small>Gestión del negocio</small></span>
        </div>
        <nav aria-label="Panel del negocio">
          <a routerLink="/negocio"><img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true"> Panel del negocio</a>
          <a routerLink="/negocio/ventas" aria-current="page"><img class="ui-icon" src="/icons/package.svg" alt="" aria-hidden="true"> Pedidos y ventas</a>
          <a routerLink="/negocio/productos"><img class="ui-icon" src="/icons/bag.svg" alt="" aria-hidden="true"> Mis productos y stock</a>
          <a routerLink="/negocios"><img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true"> Negocios públicos</a>
        </nav>
      </aside>
      <main class="workspace-content">
        <header class="workspace-page-heading">
          <div><span class="kicker">TU ESPACIO COMERCIAL</span><h1>Pedidos y ventas</h1>
            <p>Consultá las ventas reales de tus comercios y actualizá sus estados.</p></div>
          <a routerLink="/negocio" class="btn btn-soft">← Panel del negocio</a>
        </header>

        <section class="dashboard-section">
          <div class="section-heading tight"><div><h2>Seleccioná un comercio</h2>
            <p>Las ventas se muestran únicamente para negocios asociados a tu cuenta.</p></div>
            <button type="button" class="btn btn-soft" (click)="actualizar()" [disabled]="cargandoNegocios()">Actualizar</button>
          </div>
          <p *ngIf="cargandoNegocios()" role="status">Cargando negocios...</p>
          <div class="catalog-toolbar" *ngIf="negocios().length">
            <label for="negocio-ventas">Negocio</label>
            <select id="negocio-ventas" [ngModel]="negocioId()" (ngModelChange)="elegirNegocio($event)">
              <option [ngValue]="0">Seleccioná un negocio</option>
              <option *ngFor="let n of negocios()" [ngValue]="n.id">{{n.nombre}}</option>
            </select>
          </div>
          <p class="empty-soft" *ngIf="!cargandoNegocios() && !negocios().length && !error()">
            Todavía no tenés negocios aprobados asociados a tu cuenta.
          </p>
        </section>

        <p class="error-banner" role="alert" *ngIf="error()">{{error()}}</p>
        <p class="success-banner" role="status" *ngIf="mensaje()">{{mensaje()}}</p>

        <section class="dashboard-section" *ngIf="negocioId()">
          <div class="section-heading tight"><div><h2>Pedidos de {{nombreNegocio()}}</h2>
            <p *ngIf="!cargandoVentas()">{{ventas().length}} pedido(s) · Total consultado: {{total() | precioAr}}</p></div>
            <button type="button" class="btn btn-soft" (click)="cargarVentas(negocioId())" [disabled]="cargandoVentas()">Actualizar pedidos</button>
          </div>
          <p *ngIf="cargandoVentas()" role="status">Consultando pedidos del negocio...</p>
          <div class="catalog-toolbar" *ngIf="!cargandoVentas()">
            <label for="filtro-ventas">Filtrar por estado</label>
            <select id="filtro-ventas"
              [ngModel]="filtroEstado()"
              (ngModelChange)="filtroEstado.set($event)">
              <option value="TODOS">Todos los pedidos</option>
              <option value="PENDIENTE">Pendientes</option>
              <option value="PAGADO">Pagados</option>
              <option value="ENVIADO">Enviados</option>
              <option value="ENTREGADO">Entregados</option>
              <option value="CANCELADO">Cancelados</option>
            </select>
            <span>{{ventasFiltradas().length}} resultado(s)</span>
          </div>          <div class="orders-stack" *ngIf="!cargandoVentas() && !error()">
            <article class="business-order" *ngFor="let v of ventasFiltradas()">
              <div><strong>Pedido #{{v.id}}</strong><p>Estado: {{v.estado}} · Importe: {{v.total | precioAr}}</p></div>
              <div *ngIf="v.numeroComprobante || v.numeroEnvio" class="muted-text">
                <p *ngIf="v.numeroComprobante">Comprobante: {{v.numeroComprobante}}</p>
                <p *ngIf="v.numeroEnvio">Envío: {{v.numeroEnvio}}</p>
              </div>
              <div class="order-actions">
                <a class="btn btn-soft" [routerLink]="['/ventas',v.id,'detalles']" aria-label="Ver detalle del pedido">Ver detalle →</a>
                <label [attr.for]="'estado-venta-'+v.id">Nuevo estado</label>
                <select [id]="'estado-venta-'+v.id"
                  [ngModel]="estadosSeleccionados()[v.id] ?? v.estado"
                  (ngModelChange)="seleccionarEstado(v.id, $event)"
                  [disabled]="actualizando()!==0 || opcionesEstado(v.estado).length===1">
                  <option *ngFor="let opcion of opcionesEstado(v.estado)" [value]="opcion">{{opcion}}</option>
                </select>
                <label *ngIf="estadosSeleccionados()[v.id]==='PAGADO'" [attr.for]="'comprobante-'+v.id">Número de comprobante recibido por WhatsApp</label>
                <input *ngIf="estadosSeleccionados()[v.id]==='PAGADO'" [id]="'comprobante-'+v.id"
                  [ngModel]="comprobantes()[v.id] ?? ''" maxlength="100"
                  (ngModelChange)="setComprobante(v.id,$event)" placeholder="Ej.: 123456789" autocomplete="off">
                <label *ngIf="estadosSeleccionados()[v.id]==='ENVIADO'" [attr.for]="'envio-'+v.id">Número de envío o seguimiento</label>
                <input *ngIf="estadosSeleccionados()[v.id]==='ENVIADO'" [id]="'envio-'+v.id"
                  [ngModel]="envios()[v.id] ?? ''" maxlength="100"
                  (ngModelChange)="setEnvio(v.id,$event)" placeholder="Ej.: ENV-0048" autocomplete="off">
                <button type="button" class="btn btn-primary"
                  [disabled]="actualizando()!==0 || !esCambioValido(v)"
                  (click)="actualizarEstado(v.id, estadosSeleccionados()[v.id] ?? v.estado)">Guardar estado</button>
              </div>
            </article>
            <div class="empty-soft" *ngIf="ventas().length===0">
              Este negocio todavía no tiene ventas. Cuando alguien compre sus productos, los pedidos aparecerán acá.
            </div>
          </div>
        </section>
        <section class="dashboard-section" *ngIf="!negocioId() && !cargandoNegocios() && negocios().length">
          <p class="empty-soft">Elegí un negocio arriba para consultar sus pedidos.</p>
        </section>
      </main>
    </div>
  `
})
export class VentasNegocioComponent implements OnInit {
  private readonly api = inject(NegocioApiService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  negocios = signal<Negocio[]>([]);
  ventas = signal<Venta[]>([]);
  filtroEstado = signal('TODOS');
  negocioId = signal(0);
  cargandoNegocios = signal(true);
  cargandoVentas = signal(false);
  actualizando = signal(0);
  estadosSeleccionados = signal<Record<number, string>>({});
  comprobantes = signal<Record<number, string>>({});
  envios = signal<Record<number, string>>({});
  setComprobante(id:number,valor:string):void { this.comprobantes.update(a=>({...a,[id]:valor})); }
  setEnvio(id:number,valor:string):void { this.envios.update(a=>({...a,[id]:valor})); }
  error = signal('');
  mensaje = signal('');
  private rutaId = 0;
  private negociosCargados = false;

  ngOnInit(): void {
    this.ruta.paramMap.subscribe(parametros => {
      const id = Number(parametros.get('id') ?? 0);
      this.rutaId = Number.isSafeInteger(id) && id > 0 ? id : 0;
      if (this.negociosCargados) this.resolverSeleccion();
    });
    this.cargarNegocios();
  }

  ventasFiltradas(): Venta[] {
    const filtro = this.filtroEstado();
    return filtro === 'TODOS'
      ? this.ventas()
      : this.ventas().filter(v => v.estado?.toUpperCase() === filtro);
  }
  nombreNegocio(): string {
    return this.negocios().find(n => n.id === this.negocioId())?.nombre || 'mi negocio';
  }

  total(): number {
    return this.ventas().reduce((s, v) => s + Number(v.total || 0), 0);
  }

  // El servidor exige transiciones controladas: no se puede saltar de PENDIENTE a ENVIADO.
  opcionesEstado(estado: string): string[] {
    const actual = estado.trim().toUpperCase();
    switch (actual) {
      case 'PENDIENTE': return ['PENDIENTE', 'PAGADO', 'CANCELADO'];
      case 'PAGADO': return ['PAGADO', 'ENVIADO', 'CANCELADO'];
      case 'ENVIADO': return ['ENVIADO', 'ENTREGADO'];
      default: return [actual];
    }
  }

  seleccionarEstado(id: number, estado: string): void {
    this.estadosSeleccionados.update(actuales => ({...actuales, [id]: estado}));
  }

  esCambioValido(venta: Venta): boolean {
    const nuevo = this.estadosSeleccionados()[venta.id] ?? venta.estado;
    if (nuevo === 'PAGADO' && !(this.comprobantes()[venta.id] ?? '').trim()) return false;
    if (nuevo === 'ENVIADO' && !(this.envios()[venta.id] ?? '').trim()) return false;
    return nuevo !== venta.estado && this.opcionesEstado(venta.estado).includes(nuevo);
  }

  actualizar(): void { this.cargarNegocios(); }

  cargarNegocios(): void {
    this.cargandoNegocios.set(true);
    this.error.set('');
    this.api.misNegocios().subscribe({
      next: negocios => {
        this.negocios.set(negocios.filter(n => !n.esDemo));
        this.negociosCargados = true;
        this.cargandoNegocios.set(false);
        this.resolverSeleccion();
      },
      error: e => {
        this.negociosCargados = false;
        this.cargandoNegocios.set(false);
        this.ventas.set([]);
        this.error.set('No se pudieron consultar tus negocios. ' + textoDeError(e));
      }
    });
  }

  private resolverSeleccion(): void {
    const negocios = this.negocios();
    const seleccionado = this.rutaId
      ? negocios.find(n => n.id === this.rutaId)?.id ?? 0
      : negocios.length === 1 ? negocios[0].id : 0;
    this.negocioId.set(seleccionado);
    this.ventas.set([]);
    if (this.rutaId && !seleccionado) {
      this.error.set('El negocio solicitado no está asociado a tu cuenta.');
    } else if (seleccionado) {
      this.cargarVentas(seleccionado);
    } else {
      this.error.set('');
    }
  }

  elegirNegocio(id: number): void {
    if (id && !this.negocios().some(n => n.id === id)) return;
    this.router.navigate(id ? ['/negocio/ventas', id] : ['/negocio/ventas']);
  }

  cargarVentas(id: number): void {
    if (!this.negocios().some(n => n.id === id)) return;
    this.error.set('');
    this.cargandoVentas.set(true);
    this.api.ventasNegocio(id).subscribe({
      next: ventas => {
        if (this.negocioId() !== id) return;
        this.ventas.set(ventas);
        this.estadosSeleccionados.set({});
        this.cargandoVentas.set(false);
      },
      error: e => {
        if (this.negocioId() !== id) return;
        this.ventas.set([]);
        this.cargandoVentas.set(false);
        this.error.set('No se pudieron consultar los pedidos. ' + textoDeError(e));
      }
    });
  }

  actualizarEstado(id: number, estado: string): void {
    const venta = this.ventas().find(v => v.id === id);
    if (!venta || !this.opcionesEstado(venta.estado).includes(estado) ||
        venta.estado === estado || this.actualizando()) return;
    if (estado === 'CANCELADO') {
      const confirmado = window.confirm(
        '¿Seguro que querés cancelar el pedido #' + id + '?'
      );
      if (!confirmado) return;
    }
    this.actualizando.set(id);
    this.error.set('');
    this.mensaje.set('');
    const comprobante = estado==='PAGADO' ? this.comprobantes()[id]?.trim() : undefined;
    const envio = estado==='ENVIADO' ? this.envios()[id]?.trim() : undefined;
    this.api.cambiarEstado(id, estado, comprobante, envio).subscribe({
      next: () => {
        this.actualizando.set(0);
        this.mensaje.set('Estado del pedido actualizado.');
        this.cargarVentas(this.negocioId());
      },
      error: e => {
        this.actualizando.set(0);
        this.error.set(e?.error?.error || 'No se pudo actualizar el estado. ' + textoDeError(e));
      }
    });
  }
}
