import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductoService } from '../core/services/producto.service';
import { Producto } from '../core/models/producto.model';
import { NegocioApiService, Negocio } from '../core/services/negocio-api.service';
import { PrecioArPipe } from '../shared/precio-ar.pipe';

/** Portada pública: se puede explorar y armar el carrito sin iniciar sesión. */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PrecioArPipe],
  template: `
    <section class="public-hero" aria-labelledby="titulo-inicio">
      <div class="public-hero-copy">
        <span class="kicker inverse">NEGOCIOS DE TU CIUDAD</span>
        <h1 id="titulo-inicio">Comprá en los negocios de tu ciudad</h1>
        <p>Explorá productos, compará precios y agregá al carrito sin registrarte.</p>
        <form class="public-search" (ngSubmit)="buscar()" role="search">
          <label class="sr-only" for="busqueda-inicio">Buscar en NegocioApp</label>
          <input
            id="busqueda-inicio"
            type="search"
            name="busquedaInicio"
            [(ngModel)]="busqueda"
            placeholder="¿Qué estás buscando?"
          />
          <label class="sr-only" for="tipo-busqueda-inicio">Buscar en</label>
          <select
            id="tipo-busqueda-inicio"
            name="tipoBusqueda"
            [(ngModel)]="tipoBusqueda"
            aria-label="Buscar productos o negocios"
          >
            <option value="productos">Productos</option>
            <option value="negocios">Negocios</option>
          </select>
          <button class="btn btn-primary" type="submit">Buscar</button>
        </form>
      </div>
      <div class="public-hero-steps" aria-label="Cómo funciona">
        <span>Explorá productos</span>
        <span>Conocé los comercios</span>
        <span>Armá tu carrito</span>
      </div>
    </section>

    <section class="public-section" aria-labelledby="productos-inicio">
      <div class="public-section-heading">
        <div>
          <h2 id="productos-inicio">Productos destacados</h2>
          <p>Elegí artículos de los comercios locales.</p>
        </div>
        <a routerLink="/productos" class="text-link">Ver todos los productos →</a>
      </div>
      <p *ngIf="errorProductos()" class="error-banner" role="alert">{{ errorProductos() }}</p>
      <p *ngIf="cargandoProductos()" role="status">Cargando productos...</p>
      <div class="public-product-grid" *ngIf="!cargandoProductos()">
        <article class="public-product-card" *ngFor="let p of destacados()">
          <h3>{{ p.nombre }}</h3>
          <p class="public-product-seller">{{ p.nombreNegocio || 'Negocio local' }}</p>
          <strong class="public-price">{{ p.precio | precioAr }}</strong>
          <button
            class="btn btn-primary public-add"
            type="button"
            [disabled]="p.stock <= 0"
            (click)="agregar(p)"
          >
            {{ p.stock <= 0 ? 'Sin stock' : 'Agregar al carrito' }}
          </button>
        </article>
      </div>
      <p
        *ngIf="!cargandoProductos() && !destacados().length && !errorProductos()"
        class="empty-soft"
      >
        No hay productos disponibles por ahora.
      </p>
      <p *ngIf="aviso()" class="public-notice" role="status">
        {{ aviso() }} <a routerLink="/carrito">Ver carrito ({{ carrito.cantidad() }})</a>
      </p>
    </section>

    <section class="public-section" aria-labelledby="negocios-inicio">
      <div class="public-section-heading">
        <div>
          <h2 id="negocios-inicio">Negocios de la ciudad</h2>
          <p>Encontrá comercios y descubrí lo que venden.</p>
        </div>
        <a routerLink="/negocios" class="text-link">Ver todos los negocios →</a>
      </div>
      <p *ngIf="errorNegocios()" class="error-banner" role="alert">{{ errorNegocios() }}</p>
      <p *ngIf="cargandoNegocios()" role="status">Cargando negocios...</p>
      <div class="public-store-grid" *ngIf="!cargandoNegocios()">
        <article
          class="public-store-link public-store-card"
          *ngFor="let n of negocios().slice(0, 3)"
        >
          <div class="store-card-content">
            <strong>{{ n.nombre }}</strong
            ><small>{{ n.descripcion || 'Comercio local' }}</small>
            <div class="store-card-actions">
              <a [routerLink]="['/negocios', n.id]">Ver productos →</a
              ><a [routerLink]="['/negocios', n.id, 'valoraciones']">Opiniones →</a>
            </div>
          </div>
        </article>
      </div>
      <p *ngIf="!cargandoNegocios() && !negocios().length && !errorNegocios()" class="empty-soft">
        Todavía no hay negocios disponibles.
      </p>
    </section>
  `,
})
export class InicioVisualComponent implements OnInit {
  private readonly productosApi = inject(ProductoService);
  private readonly router = inject(Router);
  readonly carrito = inject(NegocioApiService);
  busqueda = '';
  tipoBusqueda = 'productos';
  productos = signal<Producto[]>([]);
  negocios = signal<Negocio[]>([]);
  cargandoProductos = signal(true);
  cargandoNegocios = signal(true);
  errorProductos = signal('');
  errorNegocios = signal('');
  aviso = signal('');

  destacados(): Producto[] {
    return this.productos()
      .filter((p) => p.stock > 0)
      .slice(0, 4);
  }
  buscar(): void {
    const texto = this.busqueda.trim();
    if (this.tipoBusqueda === 'negocios') {
      void this.router.navigate(['/negocios'], { queryParams: texto ? { nombre: texto } : {} });
    } else {
      void this.router.navigate(['/productos'], { queryParams: texto ? { texto } : {} });
    }
  }
  agregar(producto: Producto): void {
    this.carrito.agregar(producto);
    this.aviso.set(`${producto.nombre} agregado al carrito.`);
  }
  ngOnInit(): void {
    this.productosApi.obtenerProductos().subscribe({
      next: (xs) => {
        this.productos.set(xs);
        this.cargandoProductos.set(false);
      },
      error: () => {
        this.errorProductos.set('No se pudo cargar el catálogo.');
        this.cargandoProductos.set(false);
      },
    });
    this.carrito.buscarNegocios().subscribe({
      next: (xs) => {
        this.negocios.set(xs);
        this.cargandoNegocios.set(false);
      },
      error: () => {
        this.errorNegocios.set('No se pudieron cargar los negocios.');
        this.cargandoNegocios.set(false);
      },
    });
  }
}
