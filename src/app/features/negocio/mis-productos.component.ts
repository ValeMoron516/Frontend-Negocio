import {Component,inject,OnInit,signal} from '@angular/core';
import {CommonModule} from '@angular/common';import {FormsModule} from '@angular/forms';import {RouterLink} from '@angular/router';
import {ProductoService} from '../../core/services/producto.service';import {Producto} from '../../core/models/producto.model';
import {NegocioApiService,Negocio} from '../../core/services/negocio-api.service';
import {PrecioArPipe} from '../../shared/precio-ar.pipe';
@Component({standalone:true,imports:[CommonModule,FormsModule,RouterLink,PrecioArPipe],template:`
<header class="page-topline"><div><span class="kicker">TU ESPACIO COMERCIAL</span><h1>Mis productos</h1><p>Creá, editá y gestioná stock de tus productos reales.</p></div><a routerLink="/negocio" class="btn btn-soft">← Panel del negocio</a></header>
<p class="error-banner" role="alert" *ngIf="error()">{{error()}}</p><p class="success-banner" role="status" *ngIf="mensaje()">{{mensaje()}}</p>
<div class="catalog-toolbar"><label>Negocio <select [(ngModel)]="negocioId" (ngModelChange)="seleccionar()"><option [ngValue]="0">Seleccioná un negocio</option><option *ngFor="let n of negocios()" [ngValue]="n.id">{{n.nombre}}</option></select></label><a class="btn btn-primary" [routerLink]="['/productos/nuevo']" [queryParams]="{negocio:negocioId}">+ Crear producto</a></div>
<section class="catalog-content"><div class="product-grid"><article class="product-card" *ngFor="let p of filtrados()"><div class="product-thumb"><img class="product-fallback-icon" src="/icons/bag.svg" alt="" aria-hidden="true"></div><div class="product-body"><h3>{{p.nombre}}</h3><p>{{p.descripcion}}</p><p>Stock: {{p.stock}} · Categoría: {{p.nombreCategoria}}</p><strong class="product-price">{{p.precio | precioAr}}</strong><div class="order-actions"><a class="btn btn-soft" [routerLink]="['/productos/editar',p.id]">Editar</a><button class="btn btn-danger-subtle" (click)="borrar(p)">Borrar</button></div></div></article></div><div *ngIf="negocioId&&filtrados().length===0&&!error()" class="empty-soft">Este negocio no tiene productos cargados.</div></section>`})
export class MisProductosComponent implements OnInit {
 private api=inject(NegocioApiService);private productosApi=inject(ProductoService);negocios=signal<Negocio[]>([]);productos=signal<Producto[]>([]);error=signal('');mensaje=signal('');negocioId=0;
 filtrados(){return this.productos().filter(p=>p.negocioId===this.negocioId)}
 ngOnInit(){this.api.misNegocios().subscribe({next:ns=>{this.negocios.set(ns);if(ns.length)this.negocioId=ns[0].id;this.cargar()},error:e=>this.error.set('No se pudieron consultar tus negocios (HTTP '+e.status+').')})}
 seleccionar(){this.mensaje.set('')}
 cargar(){this.productosApi.obtenerProductos().subscribe({next:ps=>this.productos.set(ps),error:e=>this.error.set('Error al cargar productos (HTTP '+e.status+').')})}
 borrar(p:Producto){if(!p.id||!confirm('¿Eliminar el producto '+p.nombre+'?'))return;this.error.set('');this.productosApi.eliminarProducto(p.id).subscribe({next:()=>{this.mensaje.set('Producto eliminado');this.cargar()},error:e=>this.error.set(e.status===409?'El producto tiene ventas o valoraciones y no puede borrarse.':'No se pudo borrar (HTTP '+e.status+').')})}
}
