import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Producto } from '../../../core/models/producto.model';
import { PromedioValoracionProducto, ValoracionProducto } from '../../../core/models/valoracion-producto.model';
import { NegocioApiService } from '../../../core/services/negocio-api.service';
import { ProductoService } from '../../../core/services/producto.service';
import { PrecioArPipe } from '../../../shared/precio-ar.pipe';
import { urlImagenProducto } from '../../../shared/producto-imagen';

@Component({
  standalone: true,
  selector: 'app-producto-detalle',
  imports: [CommonModule, RouterLink, PrecioArPipe],
  templateUrl: './producto-detalle.component.html',
  styleUrl: './producto-detalle.component.css',
})
export class ProductoDetalleComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productosApi = inject(ProductoService);
  private readonly carrito = inject(NegocioApiService);

  readonly producto = signal<Producto | null>(null);
  readonly promedio = signal<PromedioValoracionProducto | null>(null);
  readonly valoraciones = signal<ValoracionProducto[]>([]);
  readonly cargando = signal(true);
  readonly cargandoValoraciones = signal(true);
  readonly error = signal('');
  readonly errorValoraciones = signal('');
  readonly agregado = signal(false);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isSafeInteger(id) || id <= 0) {
        this.producto.set(null);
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

  imagenUrl(producto: Producto): string {
    return urlImagenProducto(producto.imagenUrl);
  }

  imagenFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    if (imagen.dataset['fallbackApplied'] === 'true') return;
    imagen.dataset['fallbackApplied'] = 'true';
    imagen.src = '/icons/package.svg';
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
    this.agregado.set(false);

    this.productosApi.obtenerProducto(id).subscribe({
      next: (producto) => {
        this.producto.set(producto);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No pudimos encontrar ese producto. Puede que ya no esté disponible.');
        this.cargando.set(false);
      },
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
