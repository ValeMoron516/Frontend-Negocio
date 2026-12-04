import { logoComercio } from '../../shared/logo-comercio';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NegocioApiService, Negocio } from '../../core/services/negocio-api.service';
import { ProductoService } from '../../core/services/producto.service';
import { Producto } from '../../core/models/producto.model';
import { PrecioArPipe } from '../../shared/precio-ar.pipe';
import { IMAGEN_PRODUCTO_FALLBACK } from '../../shared/producto-imagen';
import { ProductoImagenesService } from '../../shared/producto-imagenes.service';
import { textoDeError } from '../../core/utils/mensaje-error';

@Component({
  host: { class: "market-public market-store-detail" },
  selector: 'app-negocio-detalle',
  standalone: true,
  imports: [CommonModule, RouterLink, PrecioArPipe],
  styles: [`
    .store-detail { max-width: 1120px; margin: 0 auto; padding: 28px 20px 60px; }
    .store-detail-hero { display: flex; gap: 28px; align-items: center; padding: 26px;
      border: 1px solid #dce6f2; background: #fff; border-radius: 18px; margin: 18px 0 24px; }
    .store-detail-image { width: 170px; height: 170px; flex-shrink: 0; object-fit: cover;
      background: #eef5fc; border-radius: 14px; }
    .store-detail h1 { margin: 8px 0; }
    .store-detail-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
    .store-detail-products { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin-top: 18px; }
    .store-detail-product { background: white; border: 1px solid #dce6f2; padding: 14px; border-radius: 14px;
      display: flex; flex-direction: column; gap: 8px; color: inherit; text-decoration: none; }
    .store-detail-product:hover { border-color: #2563eb; }
    .store-detail-product img { width: 100%; height: 150px; object-fit: contain; background: #f3f8fd; border-radius: 10px; }
    .store-detail-product strong { color: #092858; }
    .store-detail-product small { color: #60718a; }
    .store-detail-error { color: #b42318; margin: 14px 0; }
    @media (max-width: 620px) { .store-detail-hero { flex-direction: column; align-items: stretch; }
      .store-detail-image { width: 100%; height: 190px; object-fit: contain; } }
  `],
  template: `
    <div class="store-detail">
      <a class="market-back" routerLink="/negocios">← Volver a todos los negocios</a>
      <p *ngIf="cargando()" role="status">Cargando comercio...</p>
      <p *ngIf="error()" role="alert" class="store-detail-error">{{ error() }}</p>
      <ng-container *ngIf="negocio() as n">
        <section class="store-detail-hero">
          <img class="store-detail-image" [src]="logoComercio(n)"
            [alt]="'Imagen de ' + n.nombre" (error)="imagenFallida($event)" />
          <div>
            <span class="kicker">COMERCIO LOCAL</span>
            <h1>{{ n.nombre }}</h1>
            <p>{{ n.descripcion || 'Conocé los productos de este comercio.' }}</p>
            <div class="store-detail-actions">
              <a class="btn btn-primary" [routerLink]="['/negocios', n.id, 'productos']">Ver todos sus productos</a>
              <a class="btn btn-soft" [routerLink]="['/negocios', n.id, 'valoraciones']">Ver valoraciones</a>
            </div>
          </div>
        </section>
        <section aria-label="Productos del comercio">
          <div class="public-section-heading market-store-products-heading">
            <div><span class="market-eyebrow">CATÁLOGO DEL COMERCIO</span><h2>Productos de {{ n.nombre }}</h2></div>
          </div>
          <p *ngIf="cargandoProductos()" role="status">Buscando productos...</p>
          <p *ngIf="errorProductos()" role="alert" class="store-detail-error">{{errorProductos()}}</p>
          <p *ngIf="!cargandoProductos() && !errorProductos() && !productos().length">Este comercio todavía no tiene productos publicados.</p>
          <div class="store-detail-products" *ngIf="!cargandoProductos() && !errorProductos()">
            <a class="store-detail-product" *ngFor="let producto of productos().slice(0, 8)"
              [routerLink]="['/productos', producto.id]">
              <img [src]="imagenProducto(producto.id)" [alt]="'Imagen de ' + producto.nombre" (error)="imagenProductoFallida($event)" loading="lazy" />
              <strong>{{producto.nombre}}</strong>
              <small>{{producto.descripcion}}</small>
              <strong class="market-store-price">{{producto.precio | precioAr}}</strong>
              <small class="market-store-stock" [class.market-out-of-stock]="producto.stock <= 0">{{producto.stock > 0 ? 'Disponible' : 'Sin stock'}}</small>
            </a>
          </div>
        </section>
      </ng-container>
    </div>
  `
})
export class NegocioDetalleComponent implements OnInit {
  readonly logoComercio = logoComercio;

  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(NegocioApiService);
  private readonly productosApi = inject(ProductoService);
  readonly negocio = signal<Negocio | null>(null);
  readonly productos = signal<Producto[]>([]);
  readonly cargando = signal(true);
  readonly cargandoProductos = signal(true);
  readonly error = signal('');
  readonly errorProductos = signal('');
  private readonly imagenesApi = inject(ProductoImagenesService);
  readonly portadas = signal<Record<number, string>>({});

  imagenProducto(id?: number): string {
    return id === undefined ? IMAGEN_PRODUCTO_FALLBACK : (this.portadas()[id] || IMAGEN_PRODUCTO_FALLBACK);
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isSafeInteger(id) || id <= 0) {
      this.error.set('El comercio indicado no es válido.');
      this.cargando.set(false);
      return;
    }
    this.api.negocioPorId(id).subscribe({
      next: n => { this.negocio.set(n); this.cargando.set(false); this.cargarProductos(id); },
      error: e => { this.error.set('No se pudo cargar el comercio. ' + textoDeError(e)); this.cargando.set(false); }
    });
  }
  private cargarProductos(id: number): void {
    this.productosApi.obtenerProductos().subscribe({
      next: lista => {
        const productos = lista.filter(p => p.negocioId === id);
        this.productos.set(productos);
        this.portadas.set({});
        this.cargandoProductos.set(false);

        for (const producto of productos.slice(0, 8)) {
          const productoId = producto.id;
          if (productoId === undefined) continue;
          this.imagenesApi.obtenerImagenes(producto.imagenUrl).subscribe(imagenes => {
            this.portadas.update(actual => ({
              ...actual,
              [productoId]: imagenes[0] || IMAGEN_PRODUCTO_FALLBACK
            }));
          });
        }
      },
      error: e => { this.errorProductos.set('No se pudieron cargar los productos. ' + textoDeError(e)); this.cargandoProductos.set(false); }
    });
  }
  imagenFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    if (!imagen.src.endsWith('/branding/logo-negocio.png')) imagen.src = '/branding/logo-negocio.png';
  }
  imagenProductoFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    if (!imagen.src.endsWith(IMAGEN_PRODUCTO_FALLBACK)) imagen.src = IMAGEN_PRODUCTO_FALLBACK;
  }
}
