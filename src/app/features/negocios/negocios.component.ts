import {CommonModule} from '@angular/common';
import {Component, OnInit, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {NegocioApiService, Negocio} from '../../core/services/negocio-api.service';
import {textoDeError} from '../../core/utils/mensaje-error';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <header class="page-topline public-page-title">
      <div><span class="kicker">COMERCIOS LOCALES</span><h1>Todos los negocios</h1><p>Buscá un comercio y explorá sus productos.</p></div>
      <a routerLink="/productos" class="btn btn-soft">Ver todos los productos →</a>
    </header>
    <form class="catalog-toolbar public-list-search" (ngSubmit)="buscar()" role="search">
      <label class="search-field"><span aria-hidden="true">⌕</span><input type="search" name="buscarNegocio" [(ngModel)]="busqueda" placeholder="Buscar por nombre" aria-label="Buscar negocio por nombre"></label>
      <button class="btn btn-primary" type="submit">Buscar</button>
      <button class="btn btn-soft" type="button" *ngIf="busqueda" (click)="limpiar()">Limpiar</button>
    </form>
    <p *ngIf="cargando()" role="status">Cargando negocios...</p>
    <p *ngIf="error()" role="alert" class="error-banner">{{error()}}</p>
    <div class="public-section-heading public-results-heading" *ngIf="!cargando() && !error()"><h2>Comercios disponibles</h2><span>{{negocios().length}} resultado(s)</span></div>
    <section class="public-store-grid public-store-grid-all" aria-label="Listado de negocios" *ngIf="!cargando() && !error()">
      <article class="public-store-link public-store-card" *ngFor="let n of negocios()">
        <img class="public-store-image" [src]="n.imagenUrl || '/branding/logo-negocio.png'" [alt]="'Imagen de ' + n.nombre" (error)="imagenFallida($event)">
        <div class="store-card-content"><a class="store-name-link" [routerLink]="['/negocios', n.id]"><strong>{{n.nombre}}</strong></a><small>{{n.descripcion || 'Comercio local'}}</small>
          <div class="store-card-actions"><a [routerLink]="['/negocios', n.id]">Ver perfil →</a><a [routerLink]="['/negocios', n.id, 'productos']">Ver productos →</a><a [routerLink]="['/negocios', n.id, 'valoraciones']">Leer valoraciones →</a></div>
        </div>
      </article>
    </section>
    <p *ngIf="!cargando() && !negocios().length && !error()" class="empty-soft">No encontramos negocios con esa búsqueda. Probá otro nombre.</p>
  `
})
export class NegociosComponent implements OnInit {
  private readonly api = inject(NegocioApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  negocios = signal<Negocio[]>([]);
  error = signal('');
  cargando = signal(false);
  busqueda = '';
  ngOnInit(): void {
    this.route.queryParamMap.subscribe(q => {this.busqueda = q.get('nombre') || ''; this.cargar();});
  }
  buscar(): void {
    void this.router.navigate(['/negocios'], {queryParams: this.busqueda.trim() ? {nombre: this.busqueda.trim()} : {}});
  }
  limpiar(): void {this.busqueda = ''; this.buscar();}
  imagenFallida(event: Event): void {(event.target as HTMLImageElement).src = '/branding/logo-negocio.png';}
  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.api.buscarNegocios(this.busqueda.trim()).subscribe({
      next: xs => {this.negocios.set(xs); this.cargando.set(false);},
      error: e => {this.negocios.set([]); this.error.set('No se pudieron consultar los negocios. ' + textoDeError(e)); this.cargando.set(false);}
    });
  }
}
