import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DetalleVenta } from '../../../core/models/detalle-venta.model';
import { DetalleVentaService } from '../../../core/services/detalle-venta.service';
import { NegocioApiService, Venta } from '../../../core/services/negocio-api.service';
import { PerfilService } from '../../../core/services/perfil.service';
import { textoDeError } from '../../../core/utils/mensaje-error';
import { PrecioArPipe } from '../../../shared/precio-ar.pipe';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-detalle-venta-lista',
  standalone: true,
  imports: [PrecioArPipe, FormsModule, RouterLink],
  templateUrl: './detalle-venta-lista.component.html',
  styleUrl: './detalle-venta-lista.component.css'
})
export class DetalleVentaListaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly detalleVentaService = inject(DetalleVentaService);
  readonly perfilService = inject(PerfilService);
  private readonly negocioApi = inject(NegocioApiService);

  /**
   * Opcional: si la pantalla de ventas conoce el estado de la venta, puede pasarlo
   * para ocultar los botones cuando no está PENDIENTE. Si no se informa, los botones
   * se muestran igual y el backend rechaza la operación con un 409.
   */
  readonly estadoVenta = input<string | null>(null);

  // El id de la venta viene en la URL: /ventas/:ventaId/detalles
  readonly ventaId = Number(this.route.snapshot.paramMap.get('ventaId'));
  readonly endpointUrl = `${environment.apiUrl}/detalles-ventas/venta/${this.ventaId}/detalles`;

  // Estado del componente usando Signals
  detalles = signal<DetalleVenta[]>([]);
  // Datos del pedido (cliente y dirección de entrega). Si no se pueden consultar, simplemente no se muestran.
  venta = signal<Venta | null>(null);
  cargando = signal<boolean>(true);
  guardando = signal<boolean>(false);
  mensajeError = signal<string | null>(null);

  // Formulario "Agregar producto" (se vincula con [(ngModel)])
  productoIdNuevo = signal<number | null>(null);
  cantidadNueva = signal<number>(1);

  // Edición de la cantidad de un renglón
  editandoId = signal<number | null>(null);
  cantidadEdicion = signal<number>(1);

  total = computed(() =>
    this.detalles().reduce((suma, d) => suma + d.cantidad * d.precioUnitario, 0)
  );

  // Según el backend (AccessGuard): el CLIENTE dueño de la venta o un ADMIN.
  // El backend vuelve a verificarlo en cada petición.
  // Pantalla de consulta: jamás modifica un pedido al consultar sus detalles.
  // Las operaciones de cambios de estado siguen exclusivamente en Pedidos y ventas.
  puedeModificar = computed(() => false);

  // El backend no permite dejar una venta sin productos (409).
  puedeEliminar = computed(() => this.puedeModificar() && this.detalles().length > 1);

  ngOnInit(): void {
    this.cargarDetalles();
    this.negocioApi.ventaPorId(this.ventaId).subscribe({
      next: (v) => this.venta.set(v),
      error: () => this.venta.set(null)
    });
  }

  /**
   * Trae los renglones de la venta (GET /detalles-ventas/venta/{id}/detalles).
   */
  cargarDetalles(): void {
    this.detalleVentaService.obtenerPorVenta(this.ventaId).subscribe({
      next: (datos) => {
        this.detalles.set(datos);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al obtener los detalles de la venta:', err);
        this.detalles.set([]);
        this.cargando.set(false);
        this.mensajeError.set(textoDeError(err));
      }
    });
  }

  /**
   * Agrega un producto a la venta (POST /detalles-ventas).
   */
  agregarDetalle(): void {
    const productoId = this.productoIdNuevo();
    const cantidad = this.cantidadNueva();
    if (!productoId || !cantidad || cantidad < 1) {
      return;
    }

    this.guardando.set(true);
    this.mensajeError.set(null);

    this.detalleVentaService
      .agregarDetalle({ ventaId: this.ventaId, productoId, cantidad })
      .subscribe({
        next: () => {
          this.guardando.set(false);
          this.productoIdNuevo.set(null);
          this.cantidadNueva.set(1);
          this.cargarDetalles();
        },
        error: (err) => {
          console.error('Error al agregar el detalle:', err);
          this.guardando.set(false);
          this.mensajeError.set(textoDeError(err));
        }
      });
  }

  iniciarEdicion(detalle: DetalleVenta): void {
    this.cantidadEdicion.set(detalle.cantidad);
    this.editandoId.set(detalle.id);
  }

  cancelarEdicion(): void {
    this.editandoId.set(null);
  }

  cantidadEdicionValida(): boolean {
    const cantidad = this.cantidadEdicion();
    return Number.isInteger(cantidad) && cantidad >= 1;
  }

  /**
   * Guarda la nueva cantidad (PUT /detalles-ventas/{id}).
   */
  guardarCantidad(detalle: DetalleVenta): void {
    if (!this.cantidadEdicionValida()) {
      return;
    }
    this.mensajeError.set(null);

    this.detalleVentaService.actualizarCantidad(detalle.id, this.cantidadEdicion()).subscribe({
      next: () => {
        this.editandoId.set(null);
        this.cargarDetalles();
      },
      error: (err) => {
        console.error('Error al actualizar la cantidad:', err);
        this.mensajeError.set(textoDeError(err));
      }
    });
  }

  /**
   * Quita un producto de la venta (DELETE /detalles-ventas/{id}).
   */
  eliminarDetalle(detalle: DetalleVenta): void {
    const nombre = detalle.nombreProducto ?? 'este producto';
    if (!confirm('¿Quitar ' + nombre + ' de la venta?')) {
      return;
    }
    this.mensajeError.set(null);

    this.detalleVentaService.eliminarDetalle(detalle.id).subscribe({
      next: () => this.cargarDetalles(),
      error: (err) => {
        console.error('Error al eliminar el detalle:', err);
        this.mensajeError.set(textoDeError(err));
      }
    });
  }
}