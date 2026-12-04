import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';
import { Producto } from '../core/models/producto.model';
import { PromedioValoracionProducto } from '../core/models/valoracion-producto.model';
import { PrecioArPipe } from './precio-ar.pipe';
import { IMAGEN_PRODUCTO_FALLBACK } from './producto-imagen';
import { ProductoImagenesService } from './producto-imagenes.service';

/** Tarjeta pública compartida por el inicio y el catálogo. */
@Component({
  selector: 'app-producto-tarjeta',
  standalone: true,
  imports: [CommonModule, RouterLink, PrecioArPipe],
  styles: [':host { display: block; min-width: 0; height: 100%; }'],
  template: `
    <article class="public-product-card">
      <a
        class="public-product-card-link"
        [routerLink]="['/productos', producto.id]"
        [attr.aria-label]="'Ver detalle de ' + producto.nombre"
      >
        <div class="public-product-image-link">
          <img
            class="public-product-image"
            [src]="imagenPrincipal()"
            [alt]="'Fotografía de ' + producto.nombre"
            loading="lazy"
            (error)="imagenProductoFallida($event)"
          />
        </div>

        <h3>{{ producto.nombre }}</h3>
        <p class="public-product-seller">
          {{ producto.nombreNegocio || 'Negocio local' }}
        </p>
        <p class="public-product-description">
          {{ producto.descripcion || producto.nombreCategoria || 'Producto disponible' }}
        </p>

        <div class="product-rating-summary" aria-label="Puntaje promedio del producto">
          <ng-container *ngIf="promedio as resumen; else puntajePendiente">
            <span *ngIf="resumen.totalValoraciones > 0; else sinValoraciones">
              <span class="product-rating-star" aria-hidden="true">★</span>
              {{ resumen.puntuacionPromedio | number: '1.1-1' }}/5
              <small>({{ resumen.totalValoraciones }})</small>
            </span>
            <ng-template #sinValoraciones>
              <span class="product-rating-empty">Sin valoraciones</span>
            </ng-template>
          </ng-container>
          <ng-template #puntajePendiente>
            <span class="product-rating-loading">Cargando puntaje…</span>
          </ng-template>
        </div>

        <strong class="public-price">{{ producto.precio | precioAr }}</strong>
      </a>

      <button
        type="button"
        class="btn btn-primary public-add"
        [disabled]="producto.stock <= 0"
        (click)="agregarProducto.emit(producto)"
      >
        {{ producto.stock <= 0 ? 'Sin stock' : agregado ? '✓ Agregado al carrito' : 'Agregar al carrito' }}
      </button>
    </article>
  `,
})
export class ProductoTarjetaComponent implements OnChanges, OnDestroy {
  private readonly imagenesApi = inject(ProductoImagenesService);
  private imagenesSubscription?: Subscription;
  readonly imagenPrincipal = signal(IMAGEN_PRODUCTO_FALLBACK);
  @Input({ required: true }) producto!: Producto;
  @Input() promedio: PromedioValoracionProducto | null = null;
  @Input() agregado = false;

  @Output() readonly agregarProducto = new EventEmitter<Producto>();

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['producto']) return;

    this.imagenesSubscription?.unsubscribe();
    this.imagenPrincipal.set(IMAGEN_PRODUCTO_FALLBACK);
    this.imagenesSubscription = this.imagenesApi.obtenerImagenes(this.producto?.imagenUrl).subscribe((imagenes) => {
      this.imagenPrincipal.set(imagenes[0] || IMAGEN_PRODUCTO_FALLBACK);
    });
  }

  ngOnDestroy(): void {
    this.imagenesSubscription?.unsubscribe();
  }

  imagenProductoFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    if (imagen.src.endsWith(IMAGEN_PRODUCTO_FALLBACK)) return;
    imagen.src = IMAGEN_PRODUCTO_FALLBACK;
  }
}
