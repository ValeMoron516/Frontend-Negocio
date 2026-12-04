import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ModeracionValoracionesService } from '../../core/services/moderacion-valoraciones.service';
import {
  ESTADOS_MODERACION,
  EstadoModeracion,
} from '../../core/models/moderacion-valoraciones.model';
import { textoDeError } from '../../core/utils/mensaje-error';

type TipoValoracion = 'negocio' | 'producto';

/** Forma común para mostrar en pantalla tanto valoraciones de negocio como de producto. */
interface ItemModeracion {
  id: number;
  tipo: TipoValoracion;
  estrellas: number;
  comentario: string | null;
  fecha: string;
  autorId: number;
  destino: string;
  estado: EstadoModeracion;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="page-topline">
      <div>
        <span class="kicker">ADMINISTRACIÓN</span>
        <h1>Moderación de valoraciones</h1>
        <p>
          Revisá los comentarios antes de que se publiquen. Las valoraciones sin comentario se
          publican solas.
        </p>
      </div>
      <a routerLink="/admin" class="btn btn-soft">← Administración</a>
    </header>

    <p class="error-banner" role="alert" *ngIf="error()">{{ error() }}</p>
    <p class="success-banner" role="status" *ngIf="mensaje()">{{ mensaje() }}</p>

    <section class="checkout-card">
      <div class="catalog-toolbar" role="group" aria-label="Tipo de valoración">
        <button
          type="button"
          class="btn"
          [class.btn-primary]="tipo() === 'negocio'"
          [class.btn-soft]="tipo() !== 'negocio'"
          (click)="cambiarTipo('negocio')"
        >
          Valoraciones de negocios
        </button>
        <button
          type="button"
          class="btn"
          [class.btn-primary]="tipo() === 'producto'"
          [class.btn-soft]="tipo() !== 'producto'"
          (click)="cambiarTipo('producto')"
        >
          Valoraciones de productos
        </button>
      </div>

      <div class="catalog-toolbar" role="group" aria-label="Estado de la valoración">
        <button
          type="button"
          class="btn"
          *ngFor="let e of estados"
          [class.btn-primary]="estado() === e"
          [class.btn-soft]="estado() !== e"
          (click)="cambiarEstado(e)"
        >
          {{ etiquetaEstado(e) }}
        </button>
        <button type="button" class="btn btn-soft" (click)="cargar()" [disabled]="cargando()">
          ⟳ Actualizar
        </button>
      </div>

      <p *ngIf="cargando()" role="status">Cargando valoraciones...</p>

      <div class="approval-list" *ngIf="!cargando()">
        <article class="approval-row" *ngFor="let i of items()">
          <div class="approval-info">
            <h3>{{ '★'.repeat(i.estrellas) + '☆'.repeat(5 - i.estrellas) }} · {{ i.destino }}</h3>
            <p>{{ i.comentario || 'Sin comentario' }}</p>
            <small>Cliente #{{ i.autorId }} · {{ i.fecha | date: 'dd/MM/yyyy HH:mm' }}</small>
            <span class="status-pill" [class.delivered]="i.estado === 'APROBADA'">{{
              etiquetaEstado(i.estado)
            }}</span>
          </div>
          <div class="approval-actions">
            <button
              type="button"
              class="btn btn-success"
              *ngIf="i.estado !== 'APROBADA'"
              (click)="moderar(i, 'aprobar')"
              [disabled]="procesando() !== null"
            >
              ✓ Aprobar
            </button>
            <button
              type="button"
              class="btn btn-danger-subtle"
              *ngIf="i.estado !== 'RECHAZADA'"
              (click)="moderar(i, 'rechazar')"
              [disabled]="procesando() !== null"
            >
              ✕ Rechazar
            </button>
          </div>
        </article>
      </div>

      <p class="empty-soft" *ngIf="!cargando() && !items().length && !error()">
        No hay valoraciones {{ etiquetaEstado(estado()).toLowerCase() }}.
      </p>
    </section>
  `,
})
export class ModeracionValoracionesComponent implements OnInit {
  private readonly api = inject(ModeracionValoracionesService);

  readonly estados = ESTADOS_MODERACION;
  tipo = signal<TipoValoracion>('negocio');
  estado = signal<EstadoModeracion>('PENDIENTE');
  items = signal<ItemModeracion[]>([]);
  cargando = signal(false);
  procesando = signal<number | null>(null);
  error = signal('');
  mensaje = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  etiquetaEstado(estado: EstadoModeracion): string {
    if (estado === 'PENDIENTE') return 'Pendientes';
    if (estado === 'APROBADA') return 'Aprobadas';
    return 'Rechazadas';
  }

  cambiarTipo(tipo: TipoValoracion): void {
    this.tipo.set(tipo);
    this.mensaje.set('');
    this.cargar();
  }

  cambiarEstado(estado: EstadoModeracion): void {
    this.estado.set(estado);
    this.mensaje.set('');
    this.cargar();
  }

  cargar(): void {
    const tipo = this.tipo();
    const estado = this.estado();
    this.cargando.set(true);
    this.error.set('');

    // Si el administrador cambia de pestaña mientras carga, se ignora la respuesta vieja.
    const vigente = () => this.tipo() === tipo && this.estado() === estado;
    const alFallar = (e: unknown) => {
      if (!vigente()) return;
      this.items.set([]);
      this.cargando.set(false);
      this.error.set('No se pudieron cargar las valoraciones. ' + textoDeError(e));
    };

    if (tipo === 'negocio') {
      this.api.listarNegocios(estado).subscribe({
        next: (lista) => {
          if (!vigente()) return;
          this.items.set(
            lista.map((v) => ({
              id: v.id,
              tipo,
              estrellas: v.estrellas,
              comentario: v.comentario,
              fecha: v.fecha,
              autorId: v.clienteId,
              destino: 'Negocio #' + v.negocioId,
              estado: v.estadoModeracion ?? estado,
            })),
          );
          this.cargando.set(false);
        },
        error: alFallar,
      });
    } else {
      this.api.listarProductos(estado).subscribe({
        next: (lista) => {
          if (!vigente()) return;
          this.items.set(
            lista.map((v) => ({
              id: v.id,
              tipo,
              estrellas: v.estrellas,
              comentario: v.comentario,
              fecha: v.fecha,
              autorId: v.usuarioId,
              destino: 'Producto #' + v.productoId,
              estado: v.estadoModeracion ?? estado,
            })),
          );
          this.cargando.set(false);
        },
        error: alFallar,
      });
    }
  }

  moderar(item: ItemModeracion, accion: 'aprobar' | 'rechazar'): void {
    if (this.procesando() !== null) return;
    this.procesando.set(item.id);
    this.error.set('');
    this.mensaje.set('');

    let llamada: Observable<unknown>;
    if (item.tipo === 'negocio') {
      llamada =
        accion === 'aprobar' ? this.api.aprobarNegocio(item.id) : this.api.rechazarNegocio(item.id);
    } else {
      llamada =
        accion === 'aprobar'
          ? this.api.aprobarProducto(item.id)
          : this.api.rechazarProducto(item.id);
    }

    llamada.subscribe({
      next: () => {
        this.procesando.set(null);
        this.mensaje.set(
          accion === 'aprobar'
            ? 'Valoración aprobada: ya es pública.'
            : 'Valoración rechazada: no se va a mostrar.',
        );
        this.cargar();
      },
      error: (e) => {
        this.procesando.set(null);
        this.error.set('No se pudo moderar la valoración. ' + textoDeError(e));
      },
    });
  }
}