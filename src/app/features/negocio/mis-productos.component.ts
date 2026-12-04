import {Component,inject,OnInit,signal} from '@angular/core';
import {CommonModule} from '@angular/common';import {FormsModule} from '@angular/forms';import {ActivatedRoute,Router,RouterLink} from '@angular/router';
import {ProductoService} from '../../core/services/producto.service';import {Producto} from '../../core/models/producto.model';
import {NegocioApiService,Negocio} from '../../core/services/negocio-api.service';
import {AuthService} from '../../core/services/auth.service';
import {PrecioArPipe} from '../../shared/precio-ar.pipe';
import {textoDeError} from '../../core/utils/mensaje-error';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PrecioArPipe],
  template: `
    <div class="account-layout">
      <aside class="account-sidebar">
        <div class="account-identity"><div class="account-avatar">{{(auth.usuario()?.nombre||'N').charAt(0).toUpperCase()}}</div><strong>{{auth.usuario()?.nombre||'Mi negocio'}}</strong><small>Gestión comercial</small></div>
        <nav aria-label="Menú del negocio">
          <a [routerLink]="['/negocio']" [queryParams]="{comercio:negocioId||null}"><img class="ui-icon" src="/icons/home.svg" alt=""> Panel</a>
          <a routerLink="/negocio/productos" [queryParams]="{comercio:negocioId||null}" class="selected" aria-current="page"><img class="ui-icon" src="/icons/bag.svg" alt=""> Productos y stock</a>
          <a routerLink="/negocio/ventas" [queryParams]="{comercio:negocioId||null}"><img class="ui-icon" src="/icons/package.svg" alt=""> Pedidos y ventas</a>
          <a routerLink="/negocios"><img class="ui-icon" src="/icons/store.svg" alt=""> Negocios públicos</a>
        </nav>
        <div class="account-sidebar-note" *ngIf="negocioId"><strong>{{nombreNegocio()}}</strong><small>Comercio asociado a tu cuenta</small></div>
      </aside>
      <main class="account-main">
        <header class="business-hero"><span class="kicker inverse">PANEL DE MI NEGOCIO</span><h1>Productos y stock</h1><p>Gestioná productos, precios y existencias de tus comercios.</p></header>
    <p *ngIf="error()" class="error-banner" role="alert">{{error()}}</p>
    <p *ngIf="mensaje()" class="success-banner" role="status">{{mensaje()}}</p>
    <section class="account-panel management-panel">
      <div class="management-toolbar">
        <label for="mis-productos-negocio">Comercio
          <select id="mis-productos-negocio" [(ngModel)]="negocioId" (ngModelChange)="seleccionar()">
            <option [ngValue]="0">Seleccioná un negocio</option>
            <option *ngFor="let n of negocios()" [ngValue]="n.id">{{n.nombre}}</option>
          </select>
        </label>
        <a *ngIf="negocioId && negocioHabilitado()" class="btn btn-primary" [routerLink]="['/productos/nuevo']" [queryParams]="{negocio:negocioId}">+ Crear producto</a>
      </div>
      <p *ngIf="negocioId && !negocioHabilitado()" class="warning-banner" role="status">Tu negocio está deshabilitado. No podés crear productos hasta que un administrador lo vuelva a habilitar.</p>
      <div *ngIf="negocioId" class="management-summary">
        <div><h2>Productos de {{nombreNegocio()}}</h2><p>{{filtrados().length}} producto(s) registrados</p></div>
        <button type="button" class="btn btn-soft" (click)="cargar()" [disabled]="cargando()">{{cargando()?'Actualizando…':'Actualizar'}}</button>
      </div>
      <div class="management-table-scroll" *ngIf="negocioId && filtrados().length">
        <table class="management-table">
          <thead><tr><th scope="col">Producto</th><th scope="col">Precio</th><th scope="col">Stock</th><th scope="col">Acciones</th></tr></thead>
          <tbody><tr *ngFor="let p of filtrados()">
            <td><strong>{{p.nombre}}</strong><small>{{p.nombreCategoria || 'Sin categoría'}}<ng-container *ngIf="p.descripcion"> · {{p.descripcion}}</ng-container></small></td>
            <td class="management-price" data-label="Precio">{{p.precio | precioAr}}</td>
            <td data-label="Stock"><span class="management-stock" [class.management-stock-low]="p.stock<=0">{{p.stock}} {{p.stock===1?'unidad':'unidades'}}</span></td>
            <td><div class="management-actions"><a class="btn btn-soft" [routerLink]="['/productos/editar',p.id]">Editar</a><button type="button" class="btn btn-danger-subtle" (click)="borrar(p)">Borrar</button></div></td>
          </tr></tbody>
        </table>
      </div>
      <p *ngIf="!negocioId && !cargando() && negocios().length" class="empty-soft">Elegí un comercio para administrar sus productos.</p>
      <p *ngIf="!cargando() && !negocios().length && !error()" class="empty-soft">Todavía no tenés negocios aprobados asociados a tu cuenta.</p>
      <p *ngIf="negocioId && negocioHabilitado() && !cargando() && !filtrados().length && !error()" class="empty-soft">Este comercio todavía no tiene productos. Usá «Crear producto» para agregar el primero.</p>
      <p *ngIf="cargando()" role="status">Cargando productos…</p>
    </section>
      </main>
    </div>
  `,
  styles: [`
    .management-panel{background:#fff;border:1px solid #d9e5f6;border-radius:18px;padding:22px 24px;margin-top:18px;box-shadow:0 8px 24px rgba(10,36,78,.05)}
    .management-toolbar,.management-summary{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
    .management-toolbar{padding-bottom:18px;border-bottom:1px solid #e1e9f5}
    .management-toolbar label{display:flex;align-items:center;gap:12px;font-weight:700}
    .management-toolbar select{min-width:175px;max-width:100%;padding:9px 12px;border:1px solid #cad9ee;border-radius:8px;background:#fff;color:#0c254b}
    .warning-banner{margin:16px 0;padding:12px 14px;border:1px solid #e6b958;border-radius:8px;background:#fff7df;color:#714d00;font-weight:600}
    .management-summary{margin:18px 0 14px}
    .management-summary h2{margin:0 0 4px;font-size:20px;color:#10294f}
    .management-summary p{margin:0;color:#607797;font-size:14px}
    .management-table-scroll{width:100%;overflow-x:auto}
    .management-table{border-collapse:collapse;width:100%;min-width:620px;text-align:left;color:#10294f}
    .management-table th{background:#f2f6fd;font-size:13px;color:#435d82;font-weight:700}
    .management-table th,.management-table td{padding:16px;border-bottom:1px solid #e3eaf4;vertical-align:middle}
    .management-table tbody tr:last-child td{border-bottom:0}
    .management-table td:first-child{width:45%}
    .management-table td strong{display:block;font-size:15px}
    .management-table td small{display:block;margin-top:5px;color:#647893;line-height:1.45}
    .management-price{font-weight:700;white-space:nowrap}
    .management-stock{display:inline-block;background:#e1f7ed;color:#086644;font-weight:700;font-size:12px;border-radius:8px;padding:7px 10px;white-space:nowrap}
    .management-stock-low{background:#ffebee;color:#a3162c}
    .management-actions{display:flex;justify-content:flex-end;gap:8px;white-space:nowrap}
    .management-actions .btn{padding:9px 12px}
    @media(max-width:720px){
      .management-panel{padding:16px}
      .management-toolbar label{flex-wrap:wrap}
      .management-actions{justify-content:flex-start}
      .management-table{min-width:0}
      .management-table thead{display:none}
      .management-table tbody tr{display:block;border:1px solid #e3eaf4;border-radius:12px;padding:6px 14px;margin-bottom:12px}
      .management-table tbody tr:last-child td{border-bottom:0}
      .management-table td{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #eef3fa;width:auto}
      .management-table td:first-child{display:block;width:auto}
      .management-table td[data-label]::before{content:attr(data-label);font-weight:700;font-size:13px;color:#435d82}
      .management-table td:last-child{border-bottom:0}
    }
  `]
})
export class MisProductosComponent implements OnInit {
 private route=inject(ActivatedRoute);private router=inject(Router);private api=inject(NegocioApiService);private productosApi=inject(ProductoService);auth=inject(AuthService);negocios=signal<Negocio[]>([]);productos=signal<Producto[]>([]);error=signal('');mensaje=signal('');cargando=signal(false);negocioId=0;
 filtrados(){return this.productos().filter(p=>p.negocioId===this.negocioId)}
 nombreNegocio(){return this.negocios().find(n=>n.id===this.negocioId)?.nombre||'mi negocio'}
 negocioHabilitado(){return this.negocios().find(n=>n.id===this.negocioId)?.habilitado!==false}
 ngOnInit(){const solicitado=Number(this.route.snapshot.queryParamMap.get('comercio'));this.api.misNegocios().subscribe({next:ns=>{this.negocios.set(ns.filter(n=>!n.esDemo));const seleccionado=this.negocios().find(n=>n.id===solicitado);if(seleccionado)this.negocioId=seleccionado.id;else if(this.negocios().length)this.negocioId=this.negocios()[0].id;this.cargar()},error:e=>this.error.set('No se pudieron consultar tus negocios. '+textoDeError(e))})}
 seleccionar(){this.mensaje.set('');void this.router.navigate([],{relativeTo:this.route,queryParams:{comercio:this.negocioId||null},queryParamsHandling:'merge'})}
 cargar(){this.cargando.set(true);this.error.set('');this.productosApi.obtenerProductos().subscribe({next:ps=>{this.productos.set(ps);this.cargando.set(false)},error:e=>{this.cargando.set(false);this.error.set('No se pudieron cargar los productos. '+textoDeError(e))}})}
 borrar(p:Producto){if(!p.id||!confirm('¿Eliminar el producto '+p.nombre+'?'))return;this.error.set('');this.mensaje.set('');this.productosApi.eliminarProducto(p.id).subscribe({next:()=>{this.mensaje.set('Producto eliminado');this.cargar()},error:e=>this.error.set('No se pudo borrar el producto. '+textoDeError(e,{409:'El producto tiene ventas o valoraciones y no puede borrarse.'}))})}
}