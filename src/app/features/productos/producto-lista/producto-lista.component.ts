import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { ProductoService } from '../../../core/services/producto.service';
import { Producto } from '../../../core/models/producto.model';
import { NegocioApiService } from '../../../core/services/negocio-api.service';
import { PrecioArPipe } from '../../../shared/precio-ar.pipe';

@Component({
  standalone: true,
  selector: 'app-producto-lista',
  imports: [CommonModule, FormsModule, RouterLink, PrecioArPipe],
  template: `
    <header class="page-topline public-page-title">
      <div>
        <span class="kicker">COMPRÁ EN TU CIUDAD</span>
        <h1>
          {{ negocioId ? nombreNegocio() || 'Productos del negocio' : 'Todos los productos' }}
        </h1>
        <p>
          {{
            negocioId
              ? 'Productos disponibles de este comercio.'
              : 'Buscá productos, compará precios y agregá al carrito.'
          }}
        </p>
        <div *ngIf="negocioId" class="store-page-links">
          <a routerLink="/negocios" class="text-link">← Volver a todos los negocios</a
          ><a [routerLink]="['/negocios', negocioId, 'valoraciones']" class="btn btn-soft"
            >Ver valoraciones del negocio →</a
          >
        </div>
      </div>
      <a routerLink="/carrito" class="btn btn-primary">Ver carrito ({{ carrito.cantidad() }})</a>
    </header>
    <form class="catalog-toolbar public-list-search" (ngSubmit)="buscar()" role="search">
      <label class="search-field"
        ><span aria-hidden="true">⌕</span
        ><input
          type="search"
          name="buscarProducto"
          placeholder="Buscar productos..."
          aria-label="Buscar productos"
          [(ngModel)]="busqueda"
      /></label>
      <button type="submit" class="btn btn-primary">Buscar</button>
      <label class="sort-label"
        >Ordenar
        <select name="orden" aria-label="Ordenar productos" [(ngModel)]="orden">
          <option value="relevancia">Relevancia</option>
          <option value="precioAsc">Menor precio</option>
          <option value="precioDesc">Mayor precio</option>
          <option value="nombre">Nombre</option>
        </select>
      </label>
    </form>
    <div class="catalog-layout public-catalog-layout">
      <aside class="filter-panel">
        <h2>Filtros</h2>
        <label class="field-label"
          >Categoría
          <select [(ngModel)]="categoria" aria-label="Filtrar por categoría">
            <option value="">Todas las categorías</option>
            <option *ngFor="let c of categorias()" [value]="c">{{ c }}</option>
          </select>
        </label>
        <label class="filter-check"
          ><input type="checkbox" [(ngModel)]="soloDisponibles" /> Solo disponibles</label
        >
        <button type="button" class="btn btn-soft" (click)="limpiarFiltros()">
          Limpiar filtros
        </button>
        <a routerLink="/negocios" class="text-link">Explorar negocios →</a>
      </aside>
      <section class="catalog-content" aria-label="Resultados de productos">
        <div class="catalog-heading">
          <h2>
            Productos <span class="results-count">{{ filtrados().length }} resultados</span>
          </h2>
        </div>
        <p *ngIf="cargando()" role="status">Buscando productos...</p>
        <p *ngIf="error()" role="alert" class="error-banner">{{ error() }}</p>
        <div class="public-product-grid public-catalog-products" *ngIf="!cargando() && !error()">
          <article class="public-product-card" *ngFor="let p of filtrados()">
            <h3>{{ p.nombre }}</h3>
            <a
              class="public-product-seller"
              *ngIf="p.negocioId"
              [routerLink]="['/negocios', p.negocioId]"
              >{{ p.nombreNegocio || 'Ver negocio' }} →</a
            >
            <p class="public-product-seller" *ngIf="!p.negocioId">Negocio local</p>
            <p class="public-product-description">
              {{ p.descripcion || p.nombreCategoria || 'Producto disponible' }}
            </p>
            <button
              class="product-review-toggle"
              type="button"
              (click)="alternarOpiniones(p.id || 0)"
              [attr.aria-expanded]="opinionesAbiertas() === p.id"
            >
              {{
                opinionesAbiertas() === p.id ? 'Ocultar opiniones' : 'Ver opiniones del producto'
              }}
            </button>
            <div
              class="product-reviews"
              *ngIf="opinionesAbiertas() === p.id"
              role="region"
              aria-label="Opiniones del producto"
            >
              <p *ngIf="opinionesCargando()">Cargando opiniones...</p>
              <p *ngIf="!opinionesCargando() && !opiniones().length">
                Todavía no hay valoraciones de este producto.
              </p>
              <p class="review-item" *ngFor="let o of opiniones()">
                <strong>{{ o.estrellas }}/5 estrellas</strong
                ><span>{{ o.comentario || 'Sin comentario' }}</span>
              </p>
            </div>
            <strong class="public-price">{{ p.precio | precioAr }}</strong>
            <button
              type="button"
              class="btn btn-primary public-add"
              [disabled]="p.stock <= 0"
              (click)="agregar(p)"
            >
              {{
                p.stock <= 0
                  ? 'Sin stock'
                  : agregado() === p.id
                    ? '✓ Agregado al carrito'
                    : 'Agregar al carrito'
              }}
            </button>
          </article>
        </div>
        <p *ngIf="!cargando() && !filtrados().length && !error()" class="empty-soft">
          No encontramos productos con esos filtros.
          <button type="button" class="inline-link" (click)="limpiarFiltros()">
            Limpiar filtros
          </button>
        </p>
        <p *ngIf="agregado()" role="status" class="public-notice">
          Producto agregado. <a routerLink="/carrito">Ir al carrito ({{ carrito.cantidad() }})</a>
        </p>
      </section>
    </div>
  `,
})
export class ProductoListaComponent implements OnInit {
  private readonly api = inject(ProductoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  carrito = inject(NegocioApiService);
  productos = signal<Producto[]>([]);
  error = signal('');
  cargando = signal(false);
  agregado = signal(0);
  opinionesAbiertas = signal(0);
  opinionesCargando = signal(false);
  opiniones = signal<{ estrellas: number; comentario?: string }[]>([]);
  alternarOpiniones(id: number): void {
    if (this.opinionesAbiertas() === id) {
      this.opinionesAbiertas.set(0);
      return;
    }
    this.opinionesAbiertas.set(id);
    this.opiniones.set([]);
    this.opinionesCargando.set(true);
    this.carrito.valoracionesProducto(id).subscribe({
      next: (result) => {
        if (this.opinionesAbiertas() === id) {
          this.opiniones.set(result as { estrellas: number; comentario?: string }[]);
          this.opinionesCargando.set(false);
        }
      },
      error: () => {
        if (this.opinionesAbiertas() === id) {
          this.opiniones.set([]);
          this.opinionesCargando.set(false);
        }
      },
    });
  }
  busqueda = '';
  categoria = '';
  negocioId = 0;
  orden = 'relevancia';
  soloDisponibles = false;

  categorias(): string[] {
    return [
      ...new Set(
        this.productos()
          .map((p) => p.nombreCategoria)
          .filter((v): v is string => !!v),
      ),
    ].sort();
  }
  nombreNegocio(): string {
    return this.productos().find((p) => p.negocioId === this.negocioId)?.nombreNegocio || '';
  }
  filtrados(): Producto[] {
    const xs = this.productos().filter(
      (p) =>
        (!this.categoria || p.nombreCategoria === this.categoria) &&
        (!this.soloDisponibles || p.stock > 0) &&
        (!this.negocioId || p.negocioId === this.negocioId),
    );
    if (this.orden === 'precioAsc') return xs.sort((a, b) => a.precio - b.precio);
    if (this.orden === 'precioDesc') return xs.sort((a, b) => b.precio - a.precio);
    if (this.orden === 'nombre') return xs.sort((a, b) => a.nombre.localeCompare(b.nombre));
    return xs;
  }
  ngOnInit(): void {
    combineLatest([this.route.paramMap, this.route.queryParamMap]).subscribe(([params, query]) => {
      const id = Number(params.get('id') || query.get('negocio') || 0);
      this.negocioId = Number.isSafeInteger(id) && id > 0 ? id : 0;
      this.categoria = query.get('categoria') || '';
      this.busqueda = query.get('texto') || '';
      this.cargar();
    });
  }
  buscar(): void {
    const ruta = this.negocioId ? ['/negocios', this.negocioId] : ['/productos'];
    void this.router.navigate(ruta, {
      queryParams: this.busqueda.trim() ? { texto: this.busqueda.trim() } : {},
    });
  }
  private cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.agregado.set(0);
    this.api.obtenerProductos(this.busqueda.trim()).subscribe({
      next: (v) => {
        this.productos.set(v);
        this.cargando.set(false);
      },
      error: () => {
        this.productos.set([]);
        this.error.set('No se pudo cargar el catálogo. Intentá nuevamente.');
        this.cargando.set(false);
      },
    });
  }
  agregar(p: Producto): void {
    this.carrito.agregar(p);
    this.agregado.set(p.id || 0);
  }
  limpiarFiltros(): void {
    this.categoria = '';
    this.soloDisponibles = false;
    this.orden = 'relevancia';
    this.busqueda = '';
    const ruta = this.negocioId ? ['/negocios', this.negocioId] : ['/productos'];
    void this.router.navigate(ruta, { queryParams: {} }).then((ok) => {
      if (ok) this.cargar();
    });
  }
}
