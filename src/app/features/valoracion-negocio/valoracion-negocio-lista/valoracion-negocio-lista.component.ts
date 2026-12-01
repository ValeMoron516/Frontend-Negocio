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

const AVISO_REVISION =
  'Tu comentario fue enviado y se publicará cuando el administrador lo apruebe.';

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
  // `valoraciones` son las PUBLICADAS (aprobadas): con ellas se calcula el promedio.
  valoraciones = signal<ValoracionNegocio[]>([]);
  // Valoraciones propias del cliente que todavía no se publican (pendientes o rechazadas).
  propiasNoPublicadas = signal<ValoracionNegocio[]>([]);
  cargando = signal<boolean>(true);
  guardando = signal<boolean>(false);
  mensajeError = signal<string | null>(null);
  aviso = signal<string | null>(null);

  // Formulario "Dejar una valoración" (se vincula con [(ngModel)])
  estrellasNueva = signal<number>(5);
  comentarioNuevo = signal<string>('');

  // Edición de una valoración propia
  editandoId = signal<number | null>(null);
  estrellasEdicion = signal<number>(5);
  comentarioEdicion = signal<string>('');

  // Lo que se muestra en la lista: primero las propias sin publicar, después las publicadas.
  visibles = computed(() => [...this.propiasNoPublicadas(), ...this.valoraciones()]);

  promedio = computed(() => {
    const lista = this.valoraciones();
    return lista.length === 0
      ? null
      : lista.reduce((suma, v) => suma + v.estrellas, 0) / lista.length;
  });

  // El backend rechaza una segunda valoración del mismo cliente al mismo negocio (409),
  // así que el formulario solo se muestra si todavía no valoró (publicada o no).
  puedeValorar = computed(
    () =>
      this.perfilService.esCliente() &&
      this.compraEntregada() &&
      !this.cargando() &&
      !this.visibles().some((v) => v.clienteId === this.perfilService.usuarioId()),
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
   * Trae las valoraciones publicadas del negocio (GET /valoraciones-negocio/negocios/{id}/valoraciones)
   * y, si es un cliente, también las suyas que todavía no se publicaron.
   */
  cargarValoraciones(): void {
    this.valoracionService.obtenerPorNegocio(this.negocioId).subscribe({
      next: (datos) => {
        this.valoraciones.set(datos);
        this.cargarPropiasNoPublicadas();
      },
      error: (err) => {
        console.error('Error al obtener las valoraciones del negocio:', err);
        this.valoraciones.set([]);
        this.propiasNoPublicadas.set([]);
        this.cargando.set(false);
        this.mensajeError.set(textoDeError(err));
      },
    });
  }

  /** GET /valoraciones-negocio/clientes/{id}/valoraciones-negocios: trae todas las del cliente. */
  private cargarPropiasNoPublicadas(): void {
    const miId = this.perfilService.usuarioId();
    if (!this.perfilService.esCliente() || !miId) {
      this.propiasNoPublicadas.set([]);
      this.cargando.set(false);
      return;
    }
    this.valoracionService.obtenerPorCliente(miId).subscribe({
      next: (propias) => {
        this.propiasNoPublicadas.set(
          propias.filter(
            (v) => v.negocioId === this.negocioId && v.estadoModeracion !== 'APROBADA',
          ),
        );
        this.cargando.set(false);
      },
      error: () => {
        this.propiasNoPublicadas.set([]);
        this.cargando.set(false);
      },
    });
  }

  textoEstrellas(cantidad: number): string {
    return '★'.repeat(cantidad) + '☆'.repeat(5 - cantidad);
  }

  etiquetaEstado(estado: string | undefined): string {
    return estado === 'PENDIENTE' ? 'Pendiente de revisión' : 'Rechazada';
  }

  ayudaEstado(estado: string | undefined): string {
    return estado === 'PENDIENTE'
      ? 'Solo vos la ves hasta que el administrador la apruebe.'
      : 'El administrador no la aprobó. Podés editar el comentario y enviarlo de nuevo.';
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
    this.aviso.set(null);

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
          if (comentario) {
            this.aviso.set(AVISO_REVISION);
          }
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
   * Si queda un comentario, el backend la vuelve a poner en revisión.
   */
  guardarEdicion(valoracion: ValoracionNegocio): void {
    this.mensajeError.set(null);
    this.aviso.set(null);

    const comentario = this.comentarioEdicion().trim();
    this.valoracionService
      .actualizarValoracion(valoracion.id, {
        estrellas: this.estrellasEdicion(),
        comentario,
      })
      .subscribe({
        next: () => {
          this.editandoId.set(null);
          if (comentario) {
            this.aviso.set(AVISO_REVISION);
          }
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
    this.aviso.set(null);

    this.valoracionService.eliminarValoracion(valoracion.id).subscribe({
      next: () => this.cargarValoraciones(),
      error: (err) => {
        console.error('Error al eliminar la valoración:', err);
        this.mensajeError.set(textoDeError(err));
      },
    });
  }
}