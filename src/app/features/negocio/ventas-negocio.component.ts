import {EstadoPedidoComponent} from '../../shared/estado-pedido.component';
import {CancelarPedidoComponent} from '../../shared/cancelar-pedido.component';
import {DestroyRef} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {interval, exhaustMap, EMPTY, map, catchError as ignorarError} from 'rxjs';
import {CommonModule} from '@angular/common';
import {Component, OnInit, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {Negocio, NegocioApiService, Venta} from '../../core/services/negocio-api.service';
import {AuthService} from '../../core/services/auth.service';
import {PrecioArPipe} from '../../shared/precio-ar.pipe';
import {textoDeError} from '../../core/utils/mensaje-error';

/** Página de pedidos y ventas de los comercios propios, sin datos simulados. */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PrecioArPipe, EstadoPedidoComponent, CancelarPedidoComponent],
  styles: [`
    .business-order.order-card{display:block;padding:18px;border:1px solid #dce6f2;border-radius:14px;background:#fff;margin:12px 0}
    .order-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
    .order-card-head p{margin:5px 0;color:#60718a}.order-card-meta{display:flex;gap:12px;flex-wrap:wrap;margin:12px 0;color:#60718a;font-size:.86rem}
    .order-editor{display:grid;grid-template-columns:minmax(145px,1fr) minmax(200px,2fr) auto;gap:12px;align-items:end;padding:14px;margin-top:14px;background:#f3f7fc;border:1px solid #dce6f2;border-radius:12px}
    .order-editor label{display:flex;flex-direction:column;gap:6px;font-size:.87rem;font-weight:600;color:#102b50;min-width:0}
    .order-editor select,.order-editor input,.catalog-toolbar select{width:100%;min-width:0;box-sizing:border-box;border:1px solid #cbd9eb;border-radius:9px;padding:10px;background:#fff;color:#102b50;font:inherit}
    .order-editor small{font-weight:400;color:#60718a}.order-editor .btn{min-height:42px;white-space:normal}.order-editor .order-help{font-size:.85rem;color:#60718a;align-self:center}
    .order-badge{display:inline-flex;padding:5px 10px;border-radius:999px;background:#fff0cc;color:#805200;font-size:.75rem;font-weight:700}.order-badge.paid{background:#e0efff;color:#1759bd}.order-badge.sent{background:#e9e5ff;color:#5340a1}.order-badge.done{background:#d5f5e5;color:#006c44}.order-badge.cancelled{background:#fee4e2;color:#a61b1b}
    .catalog-toolbar select{width:auto;max-width:100%}.order-final{font-size:.85rem;color:#60718a;margin:12px 0 0}
    @media(max-width:850px){.order-editor{grid-template-columns:1fr}.order-editor .btn{width:100%}}
  `],
  template: `
    <div class="account-layout">
      <aside class="account-sidebar">
        <div class="account-identity"><div class="account-avatar">{{(auth.usuario()?.nombre||'N').charAt(0).toUpperCase()}}</div><strong>{{auth.usuario()?.nombre||'Mi negocio'}}</strong><small>Gestión comercial</small></div>
        <nav aria-label="Panel del negocio">
          <a [routerLink]="['/negocio']" [queryParams]="{comercio:negocioId()||null}"><img class="ui-icon" src="/icons/home.svg" alt=""> Panel</a>
          <a [routerLink]="['/negocio/productos']" [queryParams]="{comercio:negocioId()||null}"><img class="ui-icon" src="/icons/bag.svg" alt=""> Productos y stock</a>
          <a routerLink="/negocio/ventas" [queryParams]="{comercio:negocioId()||null}" class="selected" aria-current="page"><img class="ui-icon" src="/icons/package.svg" alt=""> Pedidos y ventas</a>
          <a routerLink="/negocios"><img class="ui-icon" src="/icons/store.svg" alt=""> Negocios públicos</a>
        </nav>
        <div class="account-sidebar-note" *ngIf="negocioId()"><strong>{{nombreNegocio()}}</strong><small>Comercio asociado a tu cuenta</small></div>
      </aside>
      <main class="account-main">
        <header class="business-hero"><span class="kicker inverse">PANEL DE MI NEGOCIO</span>
          <div><h1>Pedidos y ventas</h1>
            <p>Consultá las ventas reales de tus comercios y actualizá sus estados.</p></div>
        </header>

        <section class="account-panel">
          <div class="account-section-head"><div><h2>Seleccioná un comercio</h2>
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

        <section class="account-panel" *ngIf="negocioId()">
          <div class="account-section-head"><div><h2>Pedidos de {{nombreNegocio()}}</h2>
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
            <article class="business-order order-card" *ngFor="let v of ventasFiltradas(); trackBy: identificarPedido">
              <div class="order-card-head">
                <div><strong>Pedido #{{v.id}}</strong><p>Importe: {{v.total | precioAr}}</p></div>
                <span class="order-badge" [class.paid]="v.estado==='PAGADO'" [class.sent]="v.estado==='ENVIADO'" [class.done]="v.estado==='ENTREGADO'" [class.cancelled]="v.estado==='CANCELADO'">{{v.estado}}</span>
                <a class="btn btn-soft" [routerLink]="['/ventas',v.id,'detalles']">Ver detalle →</a>
              </div>
              <div *ngIf="v.clienteNombre || v.direccionEntrega" class="order-card-meta">
                <span *ngIf="v.clienteNombre">Cliente: {{v.clienteNombre}}<ng-container *ngIf="v.clienteTelefono"> · Tel. {{v.clienteTelefono}}</ng-container></span>
                <span *ngIf="v.direccionEntrega">Entrega: {{v.direccionEntrega}}</span>
              </div>
              <div *ngIf="v.numeroComprobante || v.numeroEnvio" class="order-card-meta">
                <span *ngIf="v.numeroComprobante">Comprobante: {{v.numeroComprobante}}</span>
                <span *ngIf="v.numeroEnvio">Envío: {{v.numeroEnvio}}</span>
              </div>
              <app-estado-pedido [venta]="v"/><app-cancelar-pedido *ngIf="v.estado==='PENDIENTE'" [comercio]="true" [ocupado]="actualizando()!==0" (confirmado)="cancelar(v.id,$event)"/>
              <div class="order-editor" *ngIf="opcionesEstado(v.estado).length>1; else pedidoFinal">
                <label [attr.for]="'estado-venta-'+v.id">Cambiar estado
                  <select [id]="'estado-venta-'+v.id" [ngModel]="estadosSeleccionados()[v.id] ?? v.estado" (ngModelChange)="seleccionarEstado(v.id,$event)" [disabled]="actualizando()!==0">
                    <option *ngFor="let opcion of opcionesEstado(v.estado)" [value]="opcion">{{opcion===v.estado?'Elegir acción…':etiquetaEstado(opcion)}}</option>
                  </select>
                </label>
                <label *ngIf="estadosSeleccionados()[v.id]==='PAGADO'">Número de comprobante
                  <input [ngModel]="comprobantes()[v.id] ?? ''" maxlength="100" (ngModelChange)="setComprobante(v.id,$event)" placeholder="Ej.: 123456789" autocomplete="off" [disabled]="actualizando()!==0">
                  <small>Registralo solo tras verificar el pago.</small>
                </label>
                <label *ngIf="estadosSeleccionados()[v.id]==='ENVIADO'">Número de seguimiento
                  <input [ngModel]="envios()[v.id] ?? ''" maxlength="100" (ngModelChange)="setEnvio(v.id,$event)" placeholder="Ej.: ENV-0048" autocomplete="off" [disabled]="actualizando()!==0">
                  <small>Ingresá la referencia del envío.</small>
                </label>
                <span class="order-help" *ngIf="estadosSeleccionados()[v.id]!=='PAGADO' && estadosSeleccionados()[v.id]!=='ENVIADO'">{{estadosSeleccionados()[v.id]==='CANCELADO'?'Se pedirá confirmación antes de cancelar.':estadosSeleccionados()[v.id]==='ENTREGADO'?'Confirmá que el cliente recibió el pedido.':'Seleccioná la próxima acción del pedido.'}}</span>
                <button type="button" class="btn btn-primary" [disabled]="actualizando()!==0 || !esCambioValido(v)" (click)="actualizarEstado(v.id, estadosSeleccionados()[v.id] ?? v.estado)">{{actualizando()===v.id?'Guardando…':etiquetaEstado(estadosSeleccionados()[v.id] ?? v.estado, true, v.estado)}}</button>
              </div>
              <ng-template #pedidoFinal><p class="order-final">{{v.estado==='ENTREGADO'?'Pedido finalizado.':v.estado==='ENVIADO'?'Pedido enviado. Falta que el cliente confirme la recepción.':'Sin cambios de estado disponibles.'}}</p></ng-template>
            </article>
            <div class="empty-soft" *ngIf="ventas().length===0">
              Este negocio todavía no tiene ventas. Cuando alguien compre sus productos, los pedidos aparecerán acá.
            </div>
          </div>
        </section>
        <section class="account-panel" *ngIf="!negocioId() && !cargandoNegocios() && negocios().length">
          <p class="empty-soft">Elegí un negocio arriba para consultar sus pedidos.</p>
        </section>
      </main>
    </div>
  `
})
export class VentasNegocioComponent implements OnInit {
  private readonly api = inject(NegocioApiService);
  auth = inject(AuthService);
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
  private queryNegocioId = 0;
  private negociosCargados = false;

  private destroyRef=inject(DestroyRef);
  cancelar(id:number,motivo:string):void {
    if(this.actualizando())return;
    this.actualizando.set(id);this.error.set('');this.mensaje.set('');
    this.api.cancelarPedido(id,motivo,true).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({next:v=>{this.actualizando.set(0);this.ventas.update(items=>ordenarPedidos(items.map(x=>x.id===id?v:x)));this.mensaje.set('Pedido cancelado.');},error:e=>{this.actualizando.set(0);this.error.set(textoDeError(e));this.cargarVentas(this.negocioId());}});
  }
  identificarPedido(index: number, pedido: {id: number}): number { return pedido.id; }
 ngOnInit(): void {
    interval(15000).pipe(exhaustMap(()=>{const id=this.negocioId();return !id||this.actualizando()||this.cargandoVentas()?EMPTY:this.api.ventasNegocio(id).pipe(ignorarError(()=>EMPTY),map(ventas=>({id,ventas})));}),takeUntilDestroyed(this.destroyRef)).subscribe(({id,ventas})=>{if(id===this.negocioId()&&!this.actualizando()&&!this.cargandoVentas()){this.ventas.set(ordenarPedidos(ventas));}});
    this.ruta.paramMap.subscribe(parametros => {
      const id = Number(parametros.get('id') ?? 0);
      this.rutaId = Number.isSafeInteger(id) && id > 0 ? id : 0;
      if (this.negociosCargados) this.resolverSeleccion();
    });
    this.ruta.queryParamMap.subscribe(parametros => {
      const id = Number(parametros.get('comercio') ?? 0);
      this.queryNegocioId = Number.isSafeInteger(id) && id > 0 ? id : 0;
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
      case 'PENDIENTE': return ['PENDIENTE', 'PAGADO'];
      case 'PAGADO': return ['PAGADO', 'ENVIADO'];
      case 'ENVIADO': return ['ENVIADO'];
      default: return [actual];
    }
  }

  etiquetaEstado(estado:string, boton=false, actual=''):string {
    if(boton && estado===actual)return 'Guardar estado';
    switch(estado){case 'PAGADO':return 'Confirmar pago';case 'ENVIADO':return 'Registrar envío';case 'ENTREGADO':return 'Confirmar entrega';case 'CANCELADO':return 'Cancelar pedido';default:return estado;}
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
    const idSolicitado = this.rutaId || this.queryNegocioId;
    const seleccionado = idSolicitado
      ? negocios.find(n => n.id === idSolicitado)?.id ?? 0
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
        this.ventas.set(ordenarPedidos(ventas));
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


function ordenarPedidos<T extends { estado: string; id: number }>(pedidos: T[]): T[] {
  const prioridad: Record<string, number> = {
    PENDIENTE: 0,
    PAGADO: 1,
    ENVIADO: 2,
    ENTREGADO: 3,
    CANCELADO: 4
  };

  return [...pedidos].sort((a, b) => {
    const pa = prioridad[a.estado.trim().toUpperCase()] ?? 5;
    const pb = prioridad[b.estado.trim().toUpperCase()] ?? 5;
    return pa - pb || b.id - a.id;
  });
}