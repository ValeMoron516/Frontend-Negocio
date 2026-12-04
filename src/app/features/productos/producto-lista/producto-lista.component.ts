import { logoComercio } from '../../../shared/logo-comercio';
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, combineLatest, from, of } from 'rxjs';
import { catchError, mergeMap } from 'rxjs/operators';
import { ProductoService } from '../../../core/services/producto.service';
import { Producto } from '../../../core/models/producto.model';
import { PromedioValoracionProducto } from '../../../core/models/valoracion-producto.model';
import { NegocioApiService } from '../../../core/services/negocio-api.service';
import { ProductoTarjetaComponent } from '../../../shared/producto-tarjeta.component';

@Component({
  host: { class: "market-public market-catalog" },
  standalone: true,
  selector: 'app-producto-lista',
  imports: [CommonModule, FormsModule, RouterLink, ProductoTarjetaComponent],
  template: `
    <header class="page-topline public-page-title" [class.store-profile-heading]="negocioId">
      <img
        *ngIf="negocioId"
        class="store-profile-image"
        [src]="logoComercio(negocio())"
        [alt]="'Imagen de ' + (negocio()?.nombre || 'este comercio')"
        (error)="imagenNegocioFallida($event)"
      />
      <div>
        <span class="kicker">COMPRÁ EN TU CIUDAD</span>
        <h1>{{ negocioId ? (nombreNegocio() || 'Productos del negocio') : 'Todos los productos' }}</h1>
        <p>
          {{ negocioId ? (negocio()?.descripcion || 'Productos disponibles de este comercio.') : 'Buscá productos, compará precios y agregá al carrito.' }}
        </p>
        <div *ngIf="negocioId" class="store-page-links">
          <a [routerLink]="['/negocios', negocioId]" class="text-link">← Volver al perfil del negocio</a>
          <a [routerLink]="['/negocios', negocioId, 'valoraciones']" class="btn btn-soft">Ver valoraciones del negocio →</a>
        </div>
      </div>
      <a routerLink="/carrito" class="btn btn-primary">Ver carrito ({{ carrito.cantidad() }})</a>
    </header>

    <form class="catalog-toolbar public-list-search" (ngSubmit)="buscar()" role="search">
      <label class="search-field">
        <span aria-hidden="true">⌕</span>
        <input type="search" name="buscarProducto" placeholder="Buscar productos..." aria-label="Buscar productos" [(ngModel)]="busqueda" />
      </label>
      <button type="submit" class="btn btn-primary">Buscar</button>
      <label class="sort-label">Ordenar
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
        <label class="field-label">Categoría
          <select [(ngModel)]="categoria" aria-label="Filtrar por categoría">
            <option value="">Todas las categorías</option>
            <option *ngFor="let c of categorias()" [value]="c">{{ c }}</option>
          </select>
        </label>
        <label class="filter-check"><input type="checkbox" [(ngModel)]="soloDisponibles" /> Solo disponibles</label>
        <button type="button" class="btn btn-soft" (click)="limpiarFiltros()">Limpiar filtros</button>
        <a routerLink="/negocios" class="text-link">Explorar negocios →</a>
      </aside>

      <section class="catalog-content" aria-label="Resultados de productos">
        <div class="catalog-heading">
          <h2>Productos disponibles</h2>
          <span class="results-count">{{ filtrados().length }} resultados</span>
        </div>
        <p *ngIf="cargando()" role="status">Buscando productos...</p>
        <p *ngIf="error()" role="alert" class="error-banner">{{ error() }}</p>

        <div class="public-product-grid public-catalog-products" *ngIf="!cargando() && !error()">
          <app-producto-tarjeta
            *ngFor="let p of filtrados()"
            [producto]="p"
            [promedio]="promedioDe(p) || null"
            [agregado]="agregado() === p.id"
            (agregarProducto)="agregar($event)"
          />
        </div>

        <p *ngIf="!cargando() && !filtrados().length && !error()" class="empty-soft">
          No encontramos productos con esos filtros.
          <button type="button" class="inline-link" (click)="limpiarFiltros()">Limpiar filtros</button>
        </p>
        <p *ngIf="agregado()" role="status" class="public-notice">
          Producto agregado. <a routerLink="/carrito">Ir al carrito ({{ carrito.cantidad() }})</a>
        </p>
      </section>
    </div>
  `,
})
export class ProductoListaComponent implements OnInit, OnDestroy {
  readonly logoComercio = logoComercio;

  private readonly api = inject(ProductoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private promedioSubscription?: Subscription;

  readonly carrito = inject(NegocioApiService);
  readonly negocio = signal<import('../../../core/services/negocio-api.service').Negocio | null>(null);
  readonly productos = signal<Producto[]>([]);
  readonly promedios = signal<Record<number, PromedioValoracionProducto>>({});
  readonly error = signal('');
  readonly cargando = signal(false);
  readonly agregado = signal(0);

  busqueda = '';
  categoria = '';
  negocioId = 0;
  orden = 'relevancia';
  soloDisponibles = false;

  ngOnInit(): void {
    combineLatest([this.route.paramMap, this.route.queryParamMap]).subscribe(([params, query]) => {
      const id = Number(params.get('id') || query.get('negocio') || 0);
      this.negocioId = Number.isSafeInteger(id) && id > 0 ? id : 0;
      this.negocio.set(null);
      if (this.negocioId) {
        this.carrito.obtenerNegocio(this.negocioId).subscribe({
          next: (negocio) => this.negocio.set(negocio),
          error: () => this.negocio.set(null),
        });
      }
      this.categoria = query.get('categoria') || '';
      this.busqueda = query.get('texto') || '';
      this.cargar();
    });
  }

  ngOnDestroy(): void {
    this.promedioSubscription?.unsubscribe();
  }

  categorias(): string[] {
    return [...new Set(this.productos().map((p) => p.nombreCategoria).filter((v): v is string => !!v))].sort();
  }

  nombreNegocio(): string {
    return this.productos().find((p) => p.negocioId === this.negocioId)?.nombreNegocio || '';
  }

  promedioDe(producto: Producto): PromedioValoracionProducto | undefined {
    return producto.id ? this.promedios()[producto.id] : undefined;
  }

  filtrados(): Producto[] {
    const productos = this.productos().filter(
      (p) =>
        (!this.categoria || p.nombreCategoria === this.categoria) &&
        (!this.soloDisponibles || p.stock > 0) &&
        (!this.negocioId || p.negocioId === this.negocioId),
    );

    if (this.orden === 'precioAsc') return productos.sort((a, b) => a.precio - b.precio);
    if (this.orden === 'precioDesc') return productos.sort((a, b) => b.precio - a.precio);
    if (this.orden === 'nombre') return productos.sort((a, b) => a.nombre.localeCompare(b.nombre));
    return productos;
  }

  imagenNegocioFallida(event: Event): void {
    (event.target as HTMLImageElement).src = '/branding/logo-negocio.png';
  }

  buscar(): void {
    const ruta = this.negocioId ? ['/negocios', this.negocioId, 'productos'] : ['/productos'];
    void this.router.navigate(ruta, {
      queryParams: this.busqueda.trim() ? { texto: this.busqueda.trim() } : {},
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.agregado.set(0);
    this.promedios.set({});
    this.promedioSubscription?.unsubscribe();

    this.api.obtenerProductos(this.busqueda.trim()).subscribe({
      next: (productos) => {
        this.productos.set(productos);
        this.cargando.set(false);
        this.cargarPromedios(productos);
      },
      error: () => {
        this.productos.set([]);
        this.error.set('No se pudo cargar el catálogo. Intentá nuevamente.');
        this.cargando.set(false);
      },
    });
  }

  private cargarPromedios(productos: Producto[]): void {
    const conId = productos.filter((p): p is Producto & { id: number } => Number.isSafeInteger(p.id) && (p.id ?? 0) > 0);
    if (!conId.length) return;

    // El backend expone un promedio por producto. Limitamos la concurrencia para no lanzar
    // decenas de solicitudes simultáneas cuando el catálogo tiene muchos resultados.
    this.promedioSubscription = from(conId)
      .pipe(
        mergeMap(
          (producto) =>
            this.carrito.promedioValoracionProducto(producto.id).pipe(
              catchError(() =>
                of({ productoId: producto.id, puntuacionPromedio: 0, totalValoraciones: 0 }),
              ),
            ),
          6,
        ),
      )
      .subscribe((resumen) => {
        this.promedios.update((actuales) => ({ ...actuales, [resumen.productoId]: resumen }));
      });
  }

  agregar(producto: Producto): void {
    this.carrito.agregar(producto);
    this.agregado.set(producto.id || 0);
  }

  limpiarFiltros(): void {
    this.categoria = '';
    this.soloDisponibles = false;
    this.orden = 'relevancia';
    this.busqueda = '';
    const ruta = this.negocioId ? ['/negocios', this.negocioId, 'productos'] : ['/productos'];
    void this.router.navigate(ruta, { queryParams: {} }).then((ok) => {
      if (ok) this.cargar();
    });
  }
}
