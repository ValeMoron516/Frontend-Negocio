import {Component,inject,OnInit,signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {NegocioApiService,Negocio} from '../../core/services/negocio-api.service';
@Component({standalone:true,imports:[CommonModule,FormsModule,RouterLink],template:`
<header class="page-topline"><div><span class="kicker">COMERCIOS LOCALES</span><h1>Explorar negocios</h1><p>Encontrá un comercio y consultá sus productos reales.</p></div><a routerLink="/productos" class="btn btn-soft">Ver todos los productos</a></header>
<div class="catalog-toolbar"><label class="search-field"><span aria-hidden="true">⌕</span><input type="search" name="buscarNegocio" [(ngModel)]="busqueda" (keyup.enter)="cargar()" placeholder="Buscar negocios por nombre" aria-label="Nombre del negocio"></label><button class="btn btn-primary" type="button" (click)="cargar()">Buscar</button></div>
<p *ngIf="error()" role="alert" class="error-banner">{{error()}}</p>
<section class="store-grid" aria-label="Lista de negocios"><article class="store-card" *ngFor="let n of negocios()"><div class="store-cover"><span class="store-cover-icon"><img class="ui-icon" src="/icons/store.svg" alt="" aria-hidden="true"></span></div><div class="store-card-body"><h3>{{n.nombre}}</h3><p>{{n.descripcion||'Comercio local'}}</p><a class="btn btn-primary" routerLink="/productos" [queryParams]="{negocio:n.id}">Ver productos →</a></div></article></section>
<div *ngIf="!cargando()&&!negocios().length&&!error()" class="empty-soft">No encontramos negocios aprobados con esa búsqueda.</div>`})
export class NegociosComponent implements OnInit {
 private api=inject(NegocioApiService);negocios=signal<Negocio[]>([]);error=signal('');cargando=signal(false);busqueda='';
 ngOnInit(){this.cargar()}
 cargar(){this.cargando.set(true);this.error.set('');this.api.buscarNegocios(this.busqueda.trim()).subscribe({next:xs=>{this.negocios.set(xs);this.cargando.set(false)},error:e=>{this.negocios.set([]);this.error.set('No se pudo consultar negocios (HTTP '+e.status+').');this.cargando.set(false)}})}
}
