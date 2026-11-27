import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ValoracionNegocio } from '../../../core/models/valoracion-negocio.model';
import { ValoracionNegocioService } from '../../../core/services/valoracion-negocio.service';
import { PerfilService } from '../../../core/services/perfil.service';
import { textoDeError } from '../../../core/utils/mensaje-error';
import { NegocioApiService } from '../../../core/services/negocio-api.service';

// Mensajes propios para los errores que el backend puede devolver al crear una valoración
const ERRORES_AL_CREAR: Record<number, string> = {
  403: 'Solo podés valorar un negocio en el que tengas una compra entregada.',
  409: 'Ya valoraste este negocio.',
};

@Component({
  selector: 'app-valoracion-negocio-lista',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './valoracion-negocio-lista.component.html',
  styleUrl: './valoracion-negocio-lista.component.css',
})
export class ValoracionNegocioListaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly valoracionService = inject(ValoracionNegocioService);
  readonly perfilService = inject(PerfilService);
  private readonly apiNegocio = inject(NegocioApiService);
  readonly compraEntregada = signal(false);

  // El id del negocio viene en la URL: /negocios/:negocioId/valoraciones
  readonly negocioId = Number(this.route.snapshot.paramMap.get('negocioId'));
  readonly opcionesEstrellas = [5, 4, 3, 2, 1];

  // Estado del componente usando Signals
  valoraciones = signal<ValoracionNegocio[]>([]);
  cargando = signal<boolean>(true);
  guardando = signal<boolean>(false);
  mensajeError = signal<string | null>(null);

  // Formulario "Dejar una valoración" (se vincula con [(ngModel)])
  estrellasNueva = signal<number>(5);
  comentarioNuevo = signal<string>('');

  // Edición de una valoración propia
  editandoId = signal<number | null>(null);
  estrellasEdicion = signal<number>(5);
  comentarioEdicion = signal<string>('');

  promedio = computed(() => {
    const lista = this.valoraciones();
    return lista.length === 0
      ? null
      : lista.reduce((suma, v) => suma + v.estrellas, 0) / lista.length;
  });

  // El backend rechaza una segunda valoración del mismo cliente al mismo negocio (409),
  // así que el formulario solo se muestra si todavía no valoró.
  puedeValorar = computed(
    () =>
      this.perfilService.esCliente() &&
      this.compraEntregada() &&
      !this.cargando() &&
      !this.valoraciones().some((v) => v.clienteId === this.perfilService.usuarioId()),
  );

  ngOnInit(): void {
    this.cargarValoraciones();
    if (this.perfilService.esCliente()) {
      this.apiNegocio.misCompras().subscribe({
        next: (compras) =>
          this.compraEntregada.set(
            compras.some((v) => v.estado === 'ENTREGADO' && v.negocioId === this.negocioId),
          ),
        error: () => this.compraEntregada.set(false),
      });
    }
  }

  /**
   * Trae las valoraciones del negocio (GET /valoraciones-negocio/negocios/{id}/valoraciones).
   */
  cargarValoraciones(): void {
    this.valoracionService.obtenerPorNegocio(this.negocioId).subscribe({
      next: (datos) => {
        this.valoraciones.set(datos);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al obtener las valoraciones del negocio:', err);
        this.valoraciones.set([]);
        this.cargando.set(false);
        this.mensajeError.set(textoDeError(err));
      },
    });
  }

  textoEstrellas(cantidad: number): string {
    return '★'.repeat(cantidad) + '☆'.repeat(5 - cantidad);
  }

  // Según el backend (AccessGuard): el autor de la valoración o un ADMIN.
  puedeGestionar(valoracion: ValoracionNegocio): boolean {
    return this.perfilService.esAdmin() || valoracion.clienteId === this.perfilService.usuarioId();
  }

  /**
   * Crea una valoración (POST /valoraciones-negocio). El cliente sale del token JWT.
   */
  crearValoracion(): void {
    this.guardando.set(true);
    this.mensajeError.set(null);

    const comentario = this.comentarioNuevo().trim();
    this.valoracionService
      .crearValoracion({
        negocioId: this.negocioId,
        estrellas: this.estrellasNueva(),
        comentario: comentario || undefined,
      })
      .subscribe({
        next: () => {
          this.guardando.set(false);
          this.estrellasNueva.set(5);
          this.comentarioNuevo.set('');
          this.cargarValoraciones();
        },
        error: (err) => {
          console.error('Error al crear la valoración:', err);
          this.guardando.set(false);
          this.mensajeError.set(textoDeError(err, ERRORES_AL_CREAR));
        },
      });
  }

  iniciarEdicion(valoracion: ValoracionNegocio): void {
    this.estrellasEdicion.set(valoracion.estrellas);
    this.comentarioEdicion.set(valoracion.comentario ?? '');
    this.editandoId.set(valoracion.id);
  }

  cancelarEdicion(): void {
    this.editandoId.set(null);
  }

  /**
   * Guarda los cambios (PATCH /valoraciones-negocio/{id}).
   */
  guardarEdicion(valoracion: ValoracionNegocio): void {
    this.mensajeError.set(null);

    this.valoracionService
      .actualizarValoracion(valoracion.id, {
        estrellas: this.estrellasEdicion(),
        comentario: this.comentarioEdicion().trim(),
      })
      .subscribe({
        next: () => {
          this.editandoId.set(null);
          this.cargarValoraciones();
        },
        error: (err) => {
          console.error('Error al actualizar la valoración:', err);
          this.mensajeError.set(textoDeError(err));
        },
      });
  }

  /**
   * Elimina una valoración (DELETE /valoraciones-negocio/{id}).
   */
  eliminarValoracion(valoracion: ValoracionNegocio): void {
    if (!confirm('¿Eliminar esta valoración?')) {
      return;
    }
    this.mensajeError.set(null);

    this.valoracionService.eliminarValoracion(valoracion.id).subscribe({
      next: () => this.cargarValoraciones(),
      error: (err) => {
        console.error('Error al eliminar la valoración:', err);
        this.mensajeError.set(textoDeError(err));
      },
    });
  }
}
