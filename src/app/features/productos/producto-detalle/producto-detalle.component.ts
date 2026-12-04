import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Producto } from '../../../core/models/producto.model';
import { PromedioValoracionProducto, ValoracionProducto } from '../../../core/models/valoracion-producto.model';
import { NegocioApiService } from '../../../core/services/negocio-api.service';
import { ProductoService } from '../../../core/services/producto.service';
import { PrecioArPipe } from '../../../shared/precio-ar.pipe';
import { IMAGEN_PRODUCTO_FALLBACK } from '../../../shared/producto-imagen';
import { ProductoImagenesService } from '../../../shared/producto-imagenes.service';

@Component({
  host: { class: "market-public market-product-detail" },
  standalone: true,
  selector: 'app-producto-detalle',
  imports: [CommonModule, RouterLink, PrecioArPipe],
  templateUrl: './producto-detalle.component.html',
  styleUrl: './producto-detalle.component.css',
})
export class ProductoDetalleComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly productosApi = inject(ProductoService);
  private readonly carrito = inject(NegocioApiService);
  private readonly imagenesApi = inject(ProductoImagenesService);
  private imagenesSubscription?: Subscription;

  readonly producto = signal<Producto | null>(null);
  readonly promedio = signal<PromedioValoracionProducto | null>(null);
  readonly valoraciones = signal<ValoracionProducto[]>([]);
  readonly cargando = signal(true);
  readonly cargandoValoraciones = signal(true);
  readonly error = signal('');
  readonly errorValoraciones = signal('');
  readonly agregado = signal(false);
  readonly imagenes = signal<string[]>([IMAGEN_PRODUCTO_FALLBACK]);
  readonly indiceImagenActual = signal(0);
  readonly imagenActual = computed(() => this.imagenes()[this.indiceImagenActual()] || IMAGEN_PRODUCTO_FALLBACK);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isSafeInteger(id) || id <= 0) {
        this.producto.set(null);
        this.imagenesSubscription?.unsubscribe();
        this.imagenes.set([IMAGEN_PRODUCTO_FALLBACK]);
        this.indiceImagenActual.set(0);
        this.promedio.set(null);
        this.valoraciones.set([]);
        this.cargando.set(false);
        this.cargandoValoraciones.set(false);
        this.errorValoraciones.set('');
        this.error.set('El identificador del producto no es válido.');
        return;
      }
      this.cargarProducto(id);
      this.cargarValoraciones(id);
    });
  }

  ngOnDestroy(): void {
    this.imagenesSubscription?.unsubscribe();
  }

  seleccionarImagen(indice: number): void {
    if (indice < 0 || indice >= this.imagenes().length) return;
    this.indiceImagenActual.set(indice);
  }

  imagenAnterior(): void {
    const cantidad = this.imagenes().length;
    if (cantidad <= 1) return;
    this.indiceImagenActual.update((indice) => (indice - 1 + cantidad) % cantidad);
  }

  imagenSiguiente(): void {
    const cantidad = this.imagenes().length;
    if (cantidad <= 1) return;
    this.indiceImagenActual.update((indice) => (indice + 1) % cantidad);
  }

  imagenFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    if (imagen.src.endsWith(IMAGEN_PRODUCTO_FALLBACK)) return;
    imagen.src = IMAGEN_PRODUCTO_FALLBACK;
  }

  agregarAlCarrito(): void {
    const producto = this.producto();
    if (!producto || producto.stock <= 0) return;
    this.carrito.agregar(producto);
    this.agregado.set(true);
  }

  private cargarProducto(id: number): void {
    this.cargando.set(true);
    this.error.set('');
    this.producto.set(null);
    this.imagenesSubscription?.unsubscribe();
    this.imagenes.set([IMAGEN_PRODUCTO_FALLBACK]);
    this.indiceImagenActual.set(0);
    this.agregado.set(false);

    this.productosApi.obtenerProducto(id).subscribe({
      next: (producto) => {
        this.producto.set(producto);
        this.cargarImagenes(producto);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No pudimos encontrar ese producto. Puede que ya no esté disponible.');
        this.cargando.set(false);
      },
    });
  }

  private cargarImagenes(producto: Producto): void {
    this.imagenesSubscription?.unsubscribe();
    this.imagenes.set([IMAGEN_PRODUCTO_FALLBACK]);
    this.indiceImagenActual.set(0);

    this.imagenesSubscription = this.imagenesApi.obtenerImagenes(producto.imagenUrl).subscribe((imagenes) => {
      this.imagenes.set(imagenes.length ? imagenes : [IMAGEN_PRODUCTO_FALLBACK]);
      this.indiceImagenActual.set(0);
    });
  }

  private cargarValoraciones(id: number): void {
    this.cargandoValoraciones.set(true);
    this.errorValoraciones.set('');
    this.promedio.set(null);
    this.valoraciones.set([]);

    forkJoin({
      promedio: this.carrito.promedioValoracionProducto(id).pipe(catchError(() => of(null))),
      valoraciones: this.carrito.valoracionesProducto(id).pipe(catchError(() => of(null))),
    }).subscribe(({ promedio, valoraciones }) => {
      this.promedio.set(promedio);
      if (valoraciones === null) {
        this.errorValoraciones.set('No pudimos cargar las opiniones en este momento.');
      } else {
        this.valoraciones.set(valoraciones);
      }
      this.cargandoValoraciones.set(false);
    });
  }
}
