import { PrecioArPipe } from '../../shared/precio-ar.pipe';
import { textoDeError } from '../../core/utils/mensaje-error';
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { Producto } from '../../core/models/producto.model';
import { AuthService } from '../../core/services/auth.service';
import { NegocioApiService, Direccion, Venta } from '../../core/services/negocio-api.service';
import { visualProducto } from '../../shared/producto-visual';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, PrecioArPipe],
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
            <span class="status-pill" [class.delivered]="v.estado === 'ENTREGADO'">{{
              v.estado
            }}</span
            ><strong>{{ v.total | precioAr }}</strong
            ><a
              class="btn btn-soft"
              [routerLink]="['/ventas', v.id, 'detalles']"
              aria-label="Ver detalle de compra"
              >Ver detalle →</a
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
          <div *ngFor="let v of compras()" class="account-order-row">
            <div>
              <strong>Compra #{{ v.id }}</strong
              ><small>{{ v.fechaVenta }}</small
              ><small *ngFor="let item of v.productos"
                >{{ item.cantidad }} × {{ item.nombre }}</small
              >
            </div>
            <span class="status-pill" [class.delivered]="v.estado === 'ENTREGADO'">{{
              v.estado
            }}</span
            ><strong>{{ v.total | precioAr }}</strong
            ><a
              class="btn btn-soft"
              [routerLink]="['/ventas', v.id, 'detalles']"
              aria-label="Ver detalle de compra"
              >Ver detalle →</a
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
              <h2>Nueva valoración</h2>
              <p>Elegí lo que recibiste y contanos tu experiencia.</p>
            </div>
            <button class="btn btn-soft" type="button" (click)="cargarCompras()">
              Actualizar compras
            </button>
          </div>
          <form (ngSubmit)="valorar()" class="sub-form account-form">
            <div class="form-grid">
              <label
                >¿Qué querés valorar?<select
                  name="tipo"
                  [(ngModel)]="tipo"
                  (ngModelChange)="refId = 0; actualizarOpciones()"
                >
                  <option value="producto">Producto</option>
                  <option value="negocio">Negocio</option>
                </select></label
              >
              <label
                >{{ tipo === 'producto' ? 'Producto entregado' : 'Negocio de compra entregada'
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
              No hay {{ tipo === 'producto' ? 'productos' : 'negocios' }} habilitados para valorar.
              Necesitás una compra entregada.
            </p>
            <p *ngIf="opcionesValoracion().length" class="helper-text">
              Solo se pueden valorar compras entregadas, y no podés valorar tu propio negocio ni tus
              propios productos. El servidor comprueba si ya valoraste.
            </p>
            <div class="account-form-actions">
              <button
                class="btn btn-primary"
                type="submit"
                [disabled]="!refId || !opcionesValoracion().length"
              >
                Publicar valoración
              </button>
            </div>
          </form>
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
  opcionesValoracion(): { id: number; nombre: string }[] {
    return this.opcionesDisponibles();
  }
  actualizarOpciones() {
    const opciones = new Map<number, string>();
    for (const compra of this.compras().filter((v) => v.estado === 'ENTREGADO')) {
      if (this.tipo === 'negocio') {
        if (compra.negocioId > 0) opciones.set(compra.negocioId, 'Negocio de compra #' + compra.id);
      } else {
        for (const item of compra.productos || []) {
          if (item.productoId > 0)
            opciones.set(item.productoId, item.nombre + ' · Compra #' + compra.id);
        }
      }
    }
    this.opcionesDisponibles.set([...opciones].map(([id, nombre]) => ({ id, nombre })));
  }
  irA(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  ngOnInit() {
    this.cargar();
    this.cargarDirecciones();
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
    this.error.set('');
    this.mensaje.set('');
    if (
      !this.nueva.calle.trim() ||
      !String(this.nueva.numero).trim() ||
      !this.nueva.ciudad.trim()
    ) {
      this.error.set('Completá la calle, el número y la ciudad para guardar la dirección.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    this.api.crearDireccion({ ...this.nueva, usuarioId: id }).subscribe({
      next: () => {
        this.mensaje.set('Dirección guardada');
        this.cargarDirecciones();
        this.router.navigate(['/cliente/direcciones']);
      },
      error: (e) => {
        this.error.set('No se pudo guardar la dirección. ' + textoDeError(e));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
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
    this.api.misCompras().subscribe({
      next: (r) => {
        this.compras.set(r);
        this.actualizarOpciones();
        if (!this.opcionesValoracion().some((x) => x.id === this.refId)) this.refId = 0;
      },
      error: (e) => this.error.set('No se pudo cargar el historial de compras. ' + textoDeError(e)),
    });
  }
  valorar() {
    const uid = this.auth.usuario()?.id;
    if (!uid || !this.refId) return;
    const op =
      this.tipo === 'producto'
        ? this.api.valorarProducto(this.refId, uid, this.estrellas, this.comentario)
        : this.api.valorarNegocio(this.refId, uid, this.estrellas, this.comentario);
    op.subscribe({
      next: () => {
        this.error.set('');
        this.mensaje.set('Valoración enviada');
        this.refId = 0;
        this.cargarCompras();
      },
      error: (e) => {
        this.mensaje.set('');
        this.error.set(
          e.status === 409
            ? 'Ya valoraste este producto o negocio. Elegí otro.'
            : e.status === 401
              ? 'Tu sesión venció. Volvé a iniciar sesión.'
              : 'No se pudo enviar la valoración. ' +
                textoDeError(e, {
                  403: 'No tenés permiso para valorar esto: solo se valoran compras entregadas, y no podés valorar tu propio negocio ni tus propios productos.',
                }),
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }
}
