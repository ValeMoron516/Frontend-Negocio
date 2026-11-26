import { PrecioArPipe } from '../../shared/precio-ar.pipe';
import { textoDeError } from '../../core/utils/mensaje-error';
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NegocioApiService, Direccion } from '../../core/services/negocio-api.service';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PrecioArPipe],
  template: ` <header class="page-topline">
      <div>
        <span class="kicker">TU COMPRA, BAJO CONTROL</span>
        <h1>
          <img class="heading-icon" src="/icons/cart.svg" alt="" aria-hidden="true" /> Mi carrito
          <span class="results-count">{{ api.cantidad() }} productos</span>
        </h1>
        <p>Revisá tus artículos y elegí dónde recibirlos.</p>
      </div>
      <a routerLink="/productos" class="btn btn-soft">← Seguir comprando</a>
    </header>
    <p class="error-banner" role="alert" *ngIf="error()">{{ error() }}</p>
    <p class="success-banner" *ngIf="mensaje()">{{ mensaje() }}</p>
    <div class="checkout-grid">
      <div>
        <section class="checkout-card">
          <h2>Productos seleccionados</h2>
          <div *ngIf="api.carrito().length === 0" class="empty-soft">
            Tu carrito está vacío. <a routerLink="/productos">Explorá el catálogo</a> para agregar
            productos.
          </div>
          <article class="cart-line" *ngFor="let item of api.carrito()">
            <span class="public-cart-textmark" aria-hidden="true">Producto</span>
            <div class="cart-info">
              <h3>{{ item.producto.nombre }}</h3>
              <p>{{ item.producto.nombreNegocio || 'Negocio local' }}</p>
              <span class="in-stock" *ngIf="item.producto.stock > 0">● En stock</span>
            </div>
            <div class="quantity-controls">
              <button
                type="button"
                [attr.aria-label]="'Quitar una unidad de ' + item.producto.nombre"
                [disabled]="item.cantidad <= 1"
                (click)="api.cambiarCantidad(item.producto.id!, -1)"
              >
                −</button
              ><strong>{{ item.cantidad }}</strong
              ><button
                type="button"
                [attr.aria-label]="'Agregar una unidad de ' + item.producto.nombre"
                [disabled]="item.cantidad >= item.producto.stock"
                (click)="api.cambiarCantidad(item.producto.id!, 1)"
              >
                +
              </button>
            </div>
            <strong class="line-price">{{ item.cantidad * item.producto.precio | precioAr }}</strong
            ><button
              class="remove-item"
              type="button"
              (click)="api.quitar(item.producto.id!)"
              [attr.aria-label]="'Quitar ' + item.producto.nombre"
            >
              ✕
            </button>
          </article>
          <button
            *ngIf="api.carrito().length"
            class="btn btn-soft"
            type="button"
            (click)="api.limpiar()"
          >
            Vaciar carrito
          </button>
        </section>
        <section class="checkout-card">
          <h2>
            <img class="ui-icon" src="/icons/pin.svg" alt="" aria-hidden="true" /> Dirección de
            entrega
          </h2>
          <p class="helper-text" *ngIf="!auth.estaAutenticado()">
            Podés preparar el carrito sin una cuenta. Para confirmar la compra, iniciá sesión o
            registrate. Tus productos se conservarán.
          </p>
          <div *ngIf="auth.estaAutenticado()">
            <label class="field-label"
              >Elegí una de tus direcciones
              <select name="direccion" [(ngModel)]="direccionId">
                <option [ngValue]="0">Seleccionar dirección</option>
                <option *ngFor="let d of direcciones()" [ngValue]="d.id">
                  {{ d.calle }} {{ d.numero }}, {{ d.ciudad }}
                </option>
              </select></label
            >
            <p class="muted-text" *ngIf="!direcciones().length">
              Antes de comprar, <a routerLink="/cliente">guardá una dirección en Mi cuenta</a>.
            </p>
            <a routerLink="/cliente" fragment="direcciones" class="text-link"
              >Administrar mis direcciones →</a
            >
          </div>
          <a
            *ngIf="!auth.estaAutenticado()"
            routerLink="/login"
            [queryParams]="{ returnUrl: '/carrito' }"
            class="btn btn-soft"
            >Iniciar sesión para comprar</a
          >
        </section>
      </div>
      <aside class="checkout-summary">
        <h2>Resumen del pedido</h2>
        <div class="summary-line">
          <span>Productos ({{ api.cantidad() }})</span><strong>{{ api.total() | precioAr }}</strong>
        </div>
        <div class="summary-line">
          <span>Importe final</span><small>Se verifica al confirmar con el servidor.</small>
        </div>
        <h3 class="summary-total">Total estimado: {{ api.total() | precioAr }}</h3>
        <button
          type="button"
          class="btn btn-primary checkout-confirm"
          [disabled]="
            procesando() || !api.carrito().length || (auth.estaAutenticado() && !direccionId)
          "
          (click)="confirmar()"
        >
          {{
            procesando()
              ? 'Procesando compra…'
              : auth.estaAutenticado()
                ? 'Confirmar compra →'
                : 'Ingresar para confirmar →'
          }}
        </button>
        <div class="checkout-note">
          <img class="ui-icon" src="/icons/lock.svg" alt="" aria-hidden="true" /> El sistema
          verifica stock y precio antes de registrar la venta. Se genera una compra por negocio.
        </div>
      </aside>
    </div>`,
})
export class CarritoComponent implements OnInit {
  api = inject(NegocioApiService);
  auth = inject(AuthService);
  private router = inject(Router);
  direcciones = signal<Direccion[]>([]);
  direccionId = 0;
  error = signal('');
  mensaje = signal('');
  procesando = signal(false);
  ngOnInit() {
    const uid = this.auth.usuario()?.id;
    if (uid)
      this.api
        .direcciones(uid)
        .subscribe({
          next: (d) => this.direcciones.set(d),
          error: (e) =>
            this.error.set('No se pudieron consultar tus direcciones. ' + textoDeError(e)),
        });
  }
  confirmar() {
    if (!this.auth.estaAutenticado()) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/carrito' } });
      return;
    }
    const uid = this.auth.usuario()?.id;
    if (!uid || !this.direccionId) {
      this.error.set('Elegí una dirección antes de confirmar.');
      return;
    }
    const items = this.api.carrito();
    const grupos = new Map<number, typeof items>();
    for (const item of items) {
      const id = item.producto.negocioId;
      if (!grupos.has(id)) grupos.set(id, []);
      grupos.get(id)!.push(item);
    }
    if ([...grupos.keys()].some((id) => !id)) {
      this.error.set('Hay productos sin negocio válido');
      return;
    }
    this.procesando.set(true);
    const pedidos = [...grupos.entries()];
    const siguiente = (index: number) => {
      if (index === pedidos.length) {
        this.api.limpiar();
        this.procesando.set(false);
        this.router.navigate(['/cliente']);
        return;
      }
      const [negocioId, lineas] = pedidos[index];
      this.api.comprar(uid, this.direccionId, negocioId, lineas).subscribe({
        next: () => {
          for (const item of lineas) this.api.quitar(item.producto.id!);
          siguiente(index + 1);
        },
        error: (e) => {
          this.procesando.set(false);
          this.error.set(
            'La compra se detuvo. ' +
              textoDeError(e) +
              ' Revisá el historial en Mis compras antes de reintentar, para evitar duplicados.',
          );
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
      });
    };
    siguiente(0);
  }
}
