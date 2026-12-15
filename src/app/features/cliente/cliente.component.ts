import { EstadoPedidoComponent } from '../../shared/estado-pedido.component';
import { CancelarPedidoComponent } from '../../shared/cancelar-pedido.component';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, exhaustMap, EMPTY, catchError as ignorarError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { forkJoin, of, catchError, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ValoracionNegocioService } from '../../core/services/valoracion-negocio.service';
import { ValoracionProducto } from '../../core/models/valoracion-producto.model';
import { PrecioArPipe } from '../../shared/precio-ar.pipe';
import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { Producto } from '../../core/models/producto.model';
import { AuthService } from '../../core/services/auth.service';
import { NegocioApiService, Direccion, Venta } from '../../core/services/negocio-api.service';
import { visualProducto } from '../../shared/producto-visual';
import { textoDeError } from '../../core/utils/mensaje-error';
type PendienteValoracion = {
  tipo: 'producto' | 'negocio';
  id: number;
  nombre: string;
  compraId: number;
};
type HistorialValoracion = {
  tipo: 'producto' | 'negocio';
  id: number;
  nombre: string;
  estrellas: number;
  comentario: string | null;
  fecha: string | null;
  estadoModeracion?: string;
};

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive,
    PrecioArPipe,
    EstadoPedidoComponent,
    CancelarPedidoComponent,
  ],
  styles: [
    `
      .status-pill.cancelado {
        background: #fee2e2 !important;
        color: #b91c1c !important;
      }
      .review-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 18px;
      }
      .review-row {
        display: flex;
        gap: 12px;
        align-items: center;
        justify-content: space-between;
        padding: 15px 0;
        border-bottom: 1px solid #dce6f2;
        flex-wrap: wrap;
      }
      .review-row small {
        display: block;
        color: #60718a;
        margin-top: 4px;
      }
      .review-stars {
        color: #a65e00;
        font-weight: 700;
      }
      .review-form {
        margin-top: 20px;
      }
      .review-label {
        font-size: 0.8rem;
        color: #60718a;
      }
      .review-row:last-child {
        border-bottom: 0;
      }
    `,
  ],
  template: ` <div class="account-layout">
    <aside class="account-sidebar">
      <div class="account-identity">
        <div class="account-avatar">
          {{ (auth.usuario()?.nombre || 'C').charAt(0).toUpperCase() }}
        </div>
        <strong>{{ auth.usuario()?.nombre || 'Mi cuenta' }}</strong
        ><small>Cuenta de cliente</small>
      </div>
      <nav aria-label="Opciones de mi cuenta">
        <a routerLink="/cliente/compras" routerLinkActive="selected"><span>▣</span> Mis compras</a>
        <a routerLink="/cliente/direcciones" routerLinkActive="selected"
          ><span>⌖</span> Direcciones</a
        >
        <a routerLink="/cliente/valoraciones" routerLinkActive="selected"
          ><span>☆</span> Valoraciones</a
        >
      </nav>
      <a *ngIf="auth.esRol('NEGOCIO')" routerLink="/negocio" class="account-switch"
        >Acceder a Mi negocio →</a
      >
    </aside>
    <main class="account-main">
      <p class="error-banner" role="alert" *ngIf="error()">{{ error() }}</p>
      <p class="success-banner" role="status" *ngIf="mensaje()">{{ mensaje() }}</p>
      <ng-container *ngIf="vista === 'resumen'">
        <header class="account-heading">
          <span class="kicker">MI CUENTA</span>
          <h1>Tu cuenta</h1>
          <p>Gestioná tus compras y accesos de forma simple.</p>
        </header>
        <div class="account-action-grid">
          <a routerLink="/cliente/compras" class="account-action"
            ><span class="account-action-icon">▣</span><strong>Mis compras</strong
            ><small>Historial y seguimiento</small><span class="account-chevron">›</span></a
          >
          <a routerLink="/cliente/direcciones" class="account-action"
            ><span class="account-action-icon">⌖</span><strong>Direcciones</strong
            ><small>Gestionar entregas</small><span class="account-chevron">›</span></a
          >
          <a routerLink="/cliente/valoraciones" class="account-action"
            ><span class="account-action-icon">☆</span><strong>Valoraciones</strong
            ><small>Calificar compras entregadas</small><span class="account-chevron">›</span></a
          >
          <a *ngIf="auth.esRol('NEGOCIO')" routerLink="/negocio" class="account-action"
            ><span class="account-action-icon">▤</span><strong>Mi negocio</strong
            ><small>Administrar mi comercio</small><span class="account-chevron">›</span></a
          >
          <a routerLink="/solicitar-negocio" class="account-action"
            ><span class="account-action-icon">＋</span><strong>Registrar negocio</strong
            ><small>Enviar una solicitud al administrador</small
            ><span class="account-chevron">›</span></a
          >
        </div>
        <h2 class="account-subtitle">Explorar</h2>
        <div class="account-explore">
          <a routerLink="/productos">Ver productos <small>Explorá el catálogo completo</small></a
          ><a routerLink="/negocios"
            >Ver negocios <small>Conocé los comercios disponibles</small></a
          >
        </div>
        <section class="account-panel">
          <div class="account-section-head">
            <div>
              <h2>Compras recientes</h2>
              <p>Consultá tus últimas compras.</p>
            </div>
            <a class="btn btn-soft" routerLink="/cliente/compras">Ver historial →</a>
          </div>
          <div *ngIf="!compras().length" class="empty-soft">
            Todavía no tenés compras registradas.
          </div>
          <div *ngFor="let v of compras().slice(0, 3)" class="account-order-row">
            <div>
              <strong>Compra #{{ v.id }}</strong
              ><small>{{ v.fechaVenta }} · {{ v.productos.length }} producto(s)</small>
            </div>
            <span
              class="status-pill"
              translate="no"
              [class.delivered]="v.estado === 'ENTREGADO'"
              [class.cancelado]="v.estado === 'CANCELADO'"
              [textContent]="v.estado"
            ></span
            ><strong>{{ v.total | precioAr }}</strong
            ><a
              class="btn btn-soft"
              [routerLink]="['/cliente/pagos']"
              [queryParams]="{ pedidos: v.id }"
              [attr.aria-label]="v.estado === 'CANCELADO' ? 'Ver detalle' : 'Pago y seguimiento'"
              [textContent]="v.estado === 'CANCELADO' ? 'Ver detalle' : 'Pago y seguimiento'"
            >
              →</a
            >
          </div>
        </section>
      </ng-container>
      <ng-container *ngIf="vista === 'compras'">
        <header class="account-heading">
          <span class="kicker">MI CUENTA</span>
          <h1>Mis compras</h1>
          <p>Consultá los pedidos y sus estados.</p>
        </header>
        <section class="account-panel">
          <div class="account-section-head">
            <h2>Historial de compras</h2>
            <button class="btn btn-soft" type="button" (click)="cargarCompras()">Actualizar</button>
          </div>
          <p class="empty-soft" *ngIf="!compras().length">Todavía no tenés compras registradas.</p>
          <div *ngFor="let v of compras(); trackBy: identificarPedido" class="account-order-row">
            <div>
              <strong>Compra #{{ v.id }}</strong
              ><small>{{ v.fechaVenta }}</small
              ><small *ngFor="let item of v.productos"
                >{{ item.cantidad }} × {{ item.nombre }}</small
              ><app-estado-pedido [venta]="v" /><app-cancelar-pedido
                *ngIf="v.estado === 'PENDIENTE'"
                [ocupado]="cancelando() !== 0"
                (confirmado)="cancelar(v.id, $event)"
              /><button
                *ngIf="v.estado === 'ENVIADO'"
                type="button"
                class="btn btn-primary"
                [disabled]="recibiendo() !== 0"
                (click)="confirmarRecepcion(v.id)"
              >
                {{ recibiendo() === v.id ? 'Confirmando…' : 'Recibí mi pedido' }}</button
              ><a
                *ngIf="v.estado === 'ENTREGADO'"
                routerLink="/cliente/valoraciones"
                [queryParams]="{ compra: v.id }"
                >Ver valoraciones de esta compra →</a
              >
            </div>
            <span
              class="status-pill"
              translate="no"
              [class.delivered]="v.estado === 'ENTREGADO'"
              [class.cancelado]="v.estado === 'CANCELADO'"
              [textContent]="v.estado"
            ></span
            ><strong>{{ v.total | precioAr }}</strong
            ><a
              class="btn btn-soft"
              [routerLink]="['/cliente/pagos']"
              [queryParams]="{ pedidos: v.id }"
              [attr.aria-label]="v.estado === 'CANCELADO' ? 'Ver detalle' : 'Pago y seguimiento'"
              [textContent]="v.estado === 'CANCELADO' ? 'Ver detalle' : 'Pago y seguimiento'"
            >
              →</a
            >
          </div>
        </section>
      </ng-container>
      <ng-container *ngIf="vista === 'direcciones' || vista === 'nueva-direccion'">
        <header class="account-heading">
          <span class="kicker">MI CUENTA</span>
          <h1>{{ vista === 'nueva-direccion' ? 'Agregar dirección' : 'Mis direcciones' }}</h1>
          <p>Gestioná los domicilios de entrega de tus compras.</p>
        </header>
        <section class="account-panel" *ngIf="vista === 'direcciones'">
          <div class="account-section-head">
            <h2>Direcciones guardadas</h2>
            <a routerLink="/cliente/direcciones/nueva" class="btn btn-primary"
              >＋ Agregar dirección</a
            >
          </div>
          <p *ngIf="!direcciones().length" class="empty-soft">
            Todavía no tenés direcciones registradas.
          </p>
          <article *ngFor="let d of direcciones()" class="account-address-row">
            <span class="account-address-icon">⌖</span>
            <div>
              <strong>{{ d.calle }} {{ d.numero }}</strong>
              <p>{{ d.ciudad }} · CP {{ d.codigoPostal }}</p>
            </div>
            <button
              class="btn btn-danger-subtle"
              type="button"
              (click)="borrarDireccion(d.id!)"
              [disabled]="!d.id"
            >
              Eliminar
            </button>
          </article>
        </section>
        <section class="account-panel" *ngIf="vista === 'nueva-direccion'">
          <form (ngSubmit)="crearDireccion()" class="sub-form account-form">
            <div class="form-grid">
              <label
                >Calle *<input
                  name="calle"
                  required
                  [(ngModel)]="nueva.calle"
                  placeholder="Ej.: San Martín" /></label
              ><label
                >Número *<input
                  name="numero"
                  required
                  [(ngModel)]="nueva.numero"
                  placeholder="Ej.: 123" /></label
              ><label
                >Ciudad *<input
                  name="ciudad"
                  required
                  [(ngModel)]="nueva.ciudad"
                  placeholder="Ej.: Rojas" /></label
              ><label
                >Código postal<input
                  name="cp"
                  [(ngModel)]="nueva.codigoPostal"
                  placeholder="Ej.: 2705"
              /></label>
            </div>
            <div class="account-form-actions">
              <a routerLink="/cliente/direcciones" class="btn btn-soft">Cancelar</a
              ><button type="submit" class="btn btn-primary">Guardar dirección</button>
            </div>
          </form>
        </section>
      </ng-container>
      <ng-container *ngIf="vista === 'valoraciones'">
        <header class="account-heading">
          <span class="kicker">MI CUENTA</span>
          <h1>Valoraciones</h1>
          <p>Calificá productos y negocios de tus compras entregadas.</p>
        </header>
        <section class="account-panel">
          <div class="account-section-head">
            <div>
              <h2>Mis valoraciones</h2>
              <p>Una opinión por producto o comercio.</p>
            </div>
            <button
              class="btn btn-soft"
              type="button"
              (click)="cargarCompras()"
              [disabled]="cargandoValoraciones() || enviando()"
            >
              Actualizar
            </button>
          </div>
          <div class="review-tabs">
            <button
              type="button"
              class="btn"
              [ngClass]="pestana() === 'pendientes' ? 'btn-primary' : 'btn-soft'"
              [attr.aria-pressed]="pestana() === 'pendientes'"
              (click)="pestana.set('pendientes')"
            >
              <span translate="no" [textContent]="'Por valorar (' + pendientes().length + ')'"></span></button
            ><button
              type="button"
              class="btn"
              [ngClass]="pestana() === 'historial' ? 'btn-primary' : 'btn-soft'"
              [attr.aria-pressed]="pestana() === 'historial'"
              (click)="pestana.set('historial')"
            >
              <span translate="no" [textContent]="'Historial (' + historial().length + ')'"></span>
            </button>
          </div>
          <p *ngIf="cargandoValoraciones()" role="status">Cargando compras y valoraciones...</p>
          <p *ngIf="!cargandoValoraciones() && !listo()" role="alert">
            No se pudo verificar tu historial. Actualizá antes de valorar.
          </p>
          <ng-container *ngIf="listo() && !cargandoValoraciones()">
            <ng-container *ngIf="pestana() === 'pendientes'">
              <p class="empty-soft" *ngIf="!pendientes().length">
                No tenés valoraciones pendientes de compras entregadas.
              </p>
              <article class="review-row" *ngFor="let item of pendientes()">
                <div>
                  <span class="review-label">{{
                    item.tipo === 'producto' ? 'Producto' : 'Comercio'
                  }}</span
                  ><strong style="display:block">{{ item.nombre }}</strong
                  ><small>Compra #{{ item.compraId }} · Entregada</small>
                </div>
                <button
                  class="btn btn-primary"
                  type="button"
                  (click)="elegirValoracion(item)"
                  [disabled]="enviando()"
                >
                  {{ item.tipo === 'producto' ? 'Valorar producto' : 'Valorar negocio' }}
                </button>
              </article>
              <div *ngIf="refId" id="form-valoracion">
                <h2 style="margin-top:24px">Nueva valoración</h2>
                <form (ngSubmit)="valorar()" class="sub-form account-form review-form">
                  <div class="form-grid">
                    <label
                      >¿Qué querés valorar?<select
                        name="tipo"
                        [ngModel]="tipo"
                        (ngModelChange)="cambiarTipo($event)"
                      >
                        <option value="producto" [disabled]="!hayPendientes('producto')">
                          Producto
                        </option>
                        <option value="negocio" [disabled]="!hayPendientes('negocio')">
                          Negocio
                        </option>
                      </select></label
                    >
                    <label
                      >{{
                        tipo === 'producto' ? 'Producto entregado' : 'Negocio de compra entregada'
                      }}<select
                        name="refId"
                        required
                        [(ngModel)]="refId"
                        [disabled]="!opcionesValoracion().length"
                      >
                        <option [ngValue]="0">Seleccioná una opción</option>
                        <option *ngFor="let opcion of opcionesValoracion()" [ngValue]="opcion.id">
                          {{ opcion.nombre }}
                        </option>
                      </select></label
                    >
                    <label
                      >Calificación<select name="estrellas" [(ngModel)]="estrellas">
                        <option *ngFor="let n of [1, 2, 3, 4, 5]" [ngValue]="n">
                          {{ n }} estrella{{ n === 1 ? '' : 's' }}
                        </option>
                      </select></label
                    >
                    <label
                      >Comentario<input
                        name="comentario"
                        [(ngModel)]="comentario"
                        maxlength="500"
                        placeholder="¿Cómo fue tu experiencia?"
                    /></label>
                  </div>
                  <p *ngIf="!opcionesValoracion().length" class="helper-text" role="status">
                    No hay {{ tipo === 'producto' ? 'productos' : 'negocios' }} habilitados para
                    valorar. Necesitás una compra entregada.
                  </p>
                  <p *ngIf="opcionesValoracion().length" class="helper-text">
                    Solo se pueden valorar compras entregadas, y no podés valorar tu propio negocio
                    ni tus propios productos. El servidor comprueba si ya valoraste. Si escribís un
                    comentario, se publica cuando el administrador lo revisa.
                  </p>
                  <div class="account-form-actions">
                    <button
                      class="btn btn-primary"
                      type="submit"
                      [disabled]="enviando() || !listo() || !refId || !opcionesValoracion().length"
                    >
                      Publicar valoración
                    </button>
                  </div>
                </form>
              </div>
            </ng-container>
            <ng-container *ngIf="pestana() === 'historial'">
              <p class="empty-soft" *ngIf="!historial().length">
                Todavía no enviaste valoraciones.
              </p>
              <article class="review-row" *ngFor="let item of historial()">
                <div>
                  <span class="review-label">{{
                    item.tipo === 'producto' ? 'Producto' : 'Comercio'
                  }}</span
                  ><strong style="display:block">{{ item.nombre }}</strong
                  ><span class="review-stars">★ {{ item.estrellas }}/5</span
                  ><small>{{ item.fecha | date: 'dd/MM/yyyy' }}</small>
                  <p *ngIf="item.comentario">{{ item.comentario }}</p>
                </div>
                <span
                  class="status-pill"
                  [style.background]="
                    item.estadoModeracion === 'PENDIENTE'
                      ? '#fef3c7'
                      : item.estadoModeracion === 'RECHAZADA'
                        ? '#fee2e2'
                        : item.estadoModeracion === 'APROBADA'
                          ? '#dcfce7'
                          : '#e2e8f0'
                  "
                  [style.color]="
                    item.estadoModeracion === 'PENDIENTE'
                      ? '#92400e'
                      : item.estadoModeracion === 'RECHAZADA'
                        ? '#b91c1c'
                        : item.estadoModeracion === 'APROBADA'
                          ? '#166534'
                          : '#475569'
                  "
                  >{{
                    item.estadoModeracion === 'PENDIENTE'
                      ? 'Pendiente de moderación'
                      : item.estadoModeracion === 'RECHAZADA'
                        ? 'Rechazada'
                        : item.estadoModeracion === 'APROBADA'
                          ? 'Aprobada'
                          : 'Sin confirmar'
                  }}</span
                >
              </article>
            </ng-container>
          </ng-container>
        </section>
      </ng-container>
    </main>
  </div>`,
})
export class ClienteComponent implements OnInit {
  private productosApi = inject(ProductoService);
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  vista = this.ruta.snapshot.data['vista'] || 'resumen';
  auth = inject(AuthService);
  api = inject(NegocioApiService);
  visual = visualProducto;
  productos = signal<Producto[]>([]);
  direcciones = signal<Direccion[]>([]);
  compras = signal<Venta[]>([]);
  error = signal('');
  mensaje = signal('');
  busqueda = '';
  nueva: Direccion = { usuarioId: 0, calle: '', numero: '', ciudad: '', codigoPostal: '' };
  tipo = 'producto';
  opcionesDisponibles = signal<{ id: number; nombre: string }[]>([]);
  refId = 0;
  estrellas = 5;
  comentario = '';
  private http = inject(HttpClient);
  private valoracionesNegocio = inject(ValoracionNegocioService);
  pendientes = signal<PendienteValoracion[]>([]);
  historial = signal<HistorialValoracion[]>([]);
  totalPendientes = computed(() => this.pendientes().length);
  totalPublicadas = computed(() => this.historial().length);
  pestana = signal<'pendientes' | 'historial'>('pendientes');
  listo = signal(false);
  cargandoValoraciones = signal(false);
  enviando = signal(false);
  opcionesValoracion() {
    return this.pendientes().filter((x) => x.tipo === this.tipo);
  }
  actualizarOpciones() {
    if (!this.opcionesValoracion().some((x) => x.id === this.refId)) this.refId = 0;
  }
  hayPendientes(tipo: string) {
    return this.pendientes().some((x) => x.tipo === tipo);
  }
  cambiarTipo(tipo: string) {
    this.tipo = tipo;
    this.refId = this.opcionesValoracion()[0]?.id || 0;
  }
  elegirValoracion(item: PendienteValoracion) {
    this.tipo = item.tipo;
    this.refId = item.id;
    this.estrellas = 5;
    this.comentario = '';
    this.error.set('');
    this.mensaje.set('');
    setTimeout(() => this.irA('form-valoracion'), 0);
  }
  private cargarValoraciones() {
    const uid = this.auth.usuario()?.id;
    if (!uid) return;
    this.listo.set(false);
    this.cargandoValoraciones.set(true);
    forkJoin({
      compras: this.api.misCompras(),
      productos: this.http.get<ValoracionProducto[]>(
        environment.apiUrl + '/valoraciones/mis-valoraciones',
      ),
      negocios: this.valoracionesNegocio.obtenerPorCliente(uid),
      comercios: this.api.buscarNegocios().pipe(catchError(() => of([]))),
      propios: this.auth.esRol('NEGOCIO') ? this.api.misNegocios() : of([]),
    })
      .pipe(finalize(() => this.cargandoValoraciones.set(false)))
      .subscribe({
        next: (r) => {
          this.compras.set(ordenarPedidos(r.compras));
          const propias = new Set(r.propios.map((n) => n.id));
          const nombresNegocios = new Map(
            [...r.comercios, ...r.propios].map((n) => [n.id, n.nombre]),
          );
          const nombresProductos = new Map<number, string>();
          for (const v of r.compras)
            for (const p of v.productos || []) nombresProductos.set(p.productoId, p.nombre);
          const hist: HistorialValoracion[] = [
            ...r.productos
              .filter((x) => x.usuarioId === uid)
              .map((x) => ({
                tipo: 'producto' as const,
                id: x.productoId,
                nombre: nombresProductos.get(x.productoId) || 'Producto #' + x.productoId,
                estrellas: x.estrellas,
                comentario: x.comentario,
                fecha: x.fecha,
                estadoModeracion: x.estadoModeracion,
              })),
            ...r.negocios.map((x) => ({
              tipo: 'negocio' as const,
              id: x.negocioId,
              nombre: nombresNegocios.get(x.negocioId) || 'Comercio #' + x.negocioId,
              estrellas: x.estrellas,
              comentario: x.comentario,
              fecha: x.fecha,
              estadoModeracion: x.estadoModeracion,
            })),
          ];
          hist.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
          this.historial.set(hist);
          const publicadas = new Set(hist.map((x) => x.tipo + ':' + x.id));
          const pendientes = new Map<string, PendienteValoracion>();
          for (const v of r.compras.filter((x) => x.estado.trim().toUpperCase() === 'ENTREGADO')) {
            if (propias.has(v.negocioId)) continue;
            const agregar = (item: PendienteValoracion) => {
              const key = item.tipo + ':' + item.id;
              if (!publicadas.has(key) && !pendientes.has(key)) pendientes.set(key, item);
            };
            if (v.negocioId > 0)
              agregar({
                tipo: 'negocio',
                id: v.negocioId,
                nombre: nombresNegocios.get(v.negocioId) || 'Comercio #' + v.negocioId,
                compraId: v.id,
              });
            for (const p of v.productos || [])
              if (p.productoId > 0)
                agregar({ tipo: 'producto', id: p.productoId, nombre: p.nombre, compraId: v.id });
          }
          const compra = Number(this.ruta.snapshot.queryParamMap.get('compra'));
          const items = [...pendientes.values()];
          if (compra > 0)
            items.sort((a, b) => Number(b.compraId === compra) - Number(a.compraId === compra));
          this.pendientes.set(items);
          this.actualizarOpciones();
          this.listo.set(true);
        },
        error: (e) => {
          this.error.set('No se pudo cargar el historial de valoraciones. ' + textoDeError(e));
          this.listo.set(false);
        },
      });
  }
  irA(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  private destroyRef = inject(DestroyRef);
  cancelando = signal(0);
  recibiendo = signal(0);
  confirmarRecepcion(id: number) {
    if (this.recibiendo()) return;
    this.recibiendo.set(id);
    this.error.set('');
    this.mensaje.set('');
    this.api
      .confirmarRecepcion(id)
      .pipe(
        finalize(() => this.recibiendo.set(0)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (v) => {
          this.compras.update((items) => ordenarPedidos(items.map((x) => (x.id === id ? v : x))));
          this.mensaje.set('Recepción confirmada. Ya podés valorar tu compra.');
        },
        error: (e) => {
          this.error.set(textoDeError(e));
          this.cargarCompras();
        },
      });
  }
  cancelar(id: number, motivo: string) {
    if (this.cancelando()) return;
    this.cancelando.set(id);
    this.error.set('');
    this.mensaje.set('');
    this.api
      .cancelarPedido(id, motivo)
      .pipe(
        finalize(() => this.cancelando.set(0)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (v) => {
          this.compras.update((items) => ordenarPedidos(items.map((x) => (x.id === id ? v : x))));
          this.mensaje.set('Pedido cancelado.');
        },
        error: (e) => {
          this.error.set(textoDeError(e));
          this.cargarCompras();
        },
      });
  }
  identificarPedido(index: number, pedido: { id: number }): number {
    return pedido.id;
  }
  ngOnInit() {
    if (this.vista === 'compras' || this.vista === 'resumen')
      interval(15000)
        .pipe(
          exhaustMap(() =>
            this.cancelando() ? EMPTY : this.api.misCompras().pipe(ignorarError(() => EMPTY)),
          ),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe((r) => {
          if (!this.cancelando()) this.compras.set(ordenarPedidos(r));
        });
    if (this.vista !== 'valoraciones') {
      this.cargar();
      this.cargarDirecciones();
    }
    this.cargarCompras();
  }
  cargar() {
    this.productosApi
      .obtenerProductos(this.busqueda)
      .subscribe({
        next: (r) => this.productos.set(r),
        error: (e) => this.error.set('No se pudo cargar el catálogo. ' + textoDeError(e)),
      });
  }
  cargarDirecciones() {
    const id = this.auth.usuario()?.id;
    if (!id) return;
    this.api
      .direcciones(id)
      .subscribe({
        next: (d) => this.direcciones.set(d),
        error: (e) => this.error.set('No se pudieron cargar las direcciones. ' + textoDeError(e)),
      });
  }
  crearDireccion() {
    const id = this.auth.usuario()?.id;
    if (!id) return;
    this.api.crearDireccion({ ...this.nueva, usuarioId: id }).subscribe({
      next: () => {
        this.mensaje.set('Dirección guardada');
        this.cargarDirecciones();
        this.router.navigate(['/cliente/direcciones']);
      },
      error: (e) => this.error.set('No se pudo guardar la dirección. ' + textoDeError(e)),
    });
  }
  borrarDireccion(id: number) {
    if (!confirm('¿Eliminar esta dirección?')) return;
    this.api
      .eliminarDireccion(id)
      .subscribe({
        next: () => this.cargarDirecciones(),
        error: (e) => this.error.set('No se pudo borrar la dirección. ' + textoDeError(e)),
      });
  }
  cargarCompras() {
    if (this.vista === 'valoraciones') {
      this.cargarValoraciones();
      return;
    }
    this.api.misCompras().subscribe({
      next: (r) => {
        this.compras.set(ordenarPedidos(r));
        this.actualizarOpciones();
        if (!this.opcionesValoracion().some((x) => x.id === this.refId)) this.refId = 0;
      },
      error: (e) => this.error.set('No se pudo cargar el historial. ' + textoDeError(e)),
    });
  }
  valorar() {
    const uid = this.auth.usuario()?.id;
    if (
      !uid ||
      !this.refId ||
      !this.listo() ||
      this.enviando() ||
      !this.opcionesValoracion().some((x) => x.id === this.refId)
    )
      return;
    this.enviando.set(true);
    const op =
      this.tipo === 'producto'
        ? this.api.valorarProducto(this.refId, uid, this.estrellas, this.comentario)
        : this.api.valorarNegocio(this.refId, uid, this.estrellas, this.comentario);
    op.pipe(finalize(() => this.enviando.set(false))).subscribe({
      next: () => {
        this.error.set('');
        this.mensaje.set(
          this.comentario.trim().length > 0
            ? 'Valoración enviada. Tu comentario se publicará cuando el administrador lo apruebe.'
            : 'Valoración enviada y publicada.',
        );
        this.refId = 0;
        this.comentario = '';
        this.pestana.set('historial');
        this.cargarCompras();
      },
      error: (e) => {
        this.mensaje.set('');
        this.error.set(
          e.status === 409
            ? 'Ya valoraste este producto o negocio. Elegí otro.'
            : e.status === 401
              ? 'Tu sesión venció. Volvé a iniciar sesión.'
              : e.status === 403
                ? 'No tenés permiso para valorar esto: solo se valoran compras entregadas, y no podés valorar tu propio negocio ni tus propios productos.'
                : 'No se pudo valorar. ' + textoDeError(e),
        );
        if (e.status === 409) this.cargarCompras();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }
}

function ordenarPedidos<T extends { estado: string; id: number }>(pedidos: T[]): T[] {
  const prioridad: Record<string, number> = {
    PENDIENTE: 0,
    PAGADO: 1,
    ENVIADO: 2,
    ENTREGADO: 3,
    CANCELADO: 4,
  };

  return [...pedidos].sort((a, b) => {
    const pa = prioridad[a.estado.trim().toUpperCase()] ?? 5;
    const pb = prioridad[b.estado.trim().toUpperCase()] ?? 5;
    return pa - pb || b.id - a.id;
  });
}
