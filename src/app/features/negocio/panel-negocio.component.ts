import { logoComercio } from '../../shared/logo-comercio';
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NegocioApiService, Negocio, Venta } from '../../core/services/negocio-api.service';
import { AuthService } from '../../core/services/auth.service';
import { textoDeError } from '../../core/utils/mensaje-error';
import { PrecioArPipe } from '../../shared/precio-ar.pipe';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PrecioArPipe],
  styles: [
    `
      .business-nav-icon {
        width: 18px;
        height: 18px;
        vertical-align: middle;
        margin-right: 8px;
      }
      .business-picker {
        width: 100%;
        max-width: 420px;
        padding: 11px;
        border: 1px solid #cbd9eb;
        border-radius: 10px;
        background: #fff;
        color: #102b50;
      }
      .business-data-group {
        margin: 20px 0 12px;
        padding-top: 16px;
        border-top: 1px solid #dce6f2;
      }
      .business-data-group p {
        color: #60718a;
        margin: 4px 0 12px;
      }
      .business-data-group h3 {
        margin: 0;
      }
    `,
  ],
  template: ` <div class="account-layout">
    <aside class="account-sidebar">
      <div class="account-identity">
        <div class="account-avatar">
          {{ (auth.usuario()?.nombre || 'N').charAt(0).toUpperCase() }}
        </div>
        <strong>{{ auth.usuario()?.nombre || 'Mi negocio' }}</strong
        ><small>Gestión comercial</small>
      </div>
      <nav aria-label="Menú del negocio">
        <a
          routerLink="/negocio"
          [queryParams]="{ comercio: negocioId() || null }"
          class="selected"
          aria-current="page"
          ><img class="ui-icon business-nav-icon" src="/icons/home.svg" alt="" />Panel</a
        >
        <a routerLink="/negocio/productos" [queryParams]="{ comercio: negocioId() || null }"
          ><img class="ui-icon business-nav-icon" src="/icons/bag.svg" alt="" />Productos y stock</a
        >
        <a routerLink="/negocio/ventas" [queryParams]="{ comercio: negocioId() || null }"
          ><img class="ui-icon business-nav-icon" src="/icons/package.svg" alt="" />Pedidos y
          ventas</a
        >
        <a routerLink="/negocios"
          ><img class="ui-icon business-nav-icon" src="/icons/store.svg" alt="" />Negocios
          públicos</a
        >
      </nav>
      <div class="account-sidebar-note" *ngIf="seleccionado() as n">
        <strong>{{ n.nombre }}</strong
        ><small>Comercio asociado a tu cuenta</small>
      </div>
    </aside>
    <main class="account-main">
      <header class="business-hero">
        <div class="business-hero-topline">
          <span class="kicker inverse">PANEL DE MI NEGOCIO</span
          ><button
            type="button"
            class="business-settings-trigger"
            aria-label="Editar datos del negocio"
            title="Editar datos del negocio"
            [disabled]="!seleccionado()"
            (click)="abrirAjustes(settingsDialog)"
          >
            <span aria-hidden="true">⚙</span>
          </button>
        </div>
        <ng-container *ngIf="seleccionado() as negocio; else panelSinNegocio"
          ><div class="business-hero-content">
            <img
              class="business-hero-image"
              [src]="negocio.imagenUrl || '/branding/logo-negocio.png'"
              [alt]="'Imagen de ' + negocio.nombre"
              (error)="imagenFallida($event)"
            />
            <div>
              <h1>{{ negocio.nombre }}</h1>
              <p>Gestioná productos, pedidos y ventas de tu comercio.</p>
            </div>
          </div></ng-container
        >
        <ng-template #panelSinNegocio
          ><div class="business-hero-content">
            <img class="business-hero-image" src="/branding/logo-negocio.png" alt="" />
            <div>
              <h1>Panel de mi negocio</h1>
              <p>Gestioná productos, pedidos y ventas de tus comercios.</p>
            </div>
          </div></ng-template
        >
      </header>
      <dialog
        #settingsDialog
        class="business-settings-dialog"
        aria-labelledby="business-settings-title"
        (click)="cerrarAjustesDesdeFondo($event, settingsDialog)"
      >
        <div class="business-settings-header">
          <div>
            <span class="kicker">AJUSTES DEL COMERCIO</span>
            <h2 id="business-settings-title">Datos del negocio</h2>
            <p>{{ seleccionado()?.nombre }}</p>
          </div>
          <button
            type="button"
            class="business-settings-close"
            aria-label="Cerrar ajustes"
            title="Cerrar"
            (click)="settingsDialog.close()"
          >
            ×
          </button>
        </div>
        <p *ngIf="error()" class="error-banner" role="alert">{{ error() }}</p>
        <form (ngSubmit)="guardarNegocio(settingsDialog)" class="account-form">
          <div class="form-grid">
            <label
              >Nombre<input name="nombre" required maxlength="150" [(ngModel)]="nombre" /></label
            ><label>Descripción<input name="descripcion" [(ngModel)]="descripcion" /></label
            ><label
              >Alias bancario<input
                name="aliasBancario"
                maxlength="100"
                autocomplete="off"
                [(ngModel)]="aliasBancario" /></label
            ><label
              >Titular de la cuenta<input
                name="titularCuenta"
                maxlength="150"
                autocomplete="name"
                [(ngModel)]="titularCuenta" /></label
            ><label
              >WhatsApp comercial<input
                name="whatsappComercial"
                type="tel"
                inputmode="tel"
                maxlength="30"
                autocomplete="tel"
                [(ngModel)]="whatsappComercial" /></label
            ><label
              >Logo del negocio (JPG, PNG o WebP, hasta 5 MB)<input
                name="logo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                (change)="elegirLogo($event)" /></label
            ><img
              *ngIf="vistaPreviaLogo || imagenUrl"
              [src]="vistaPreviaLogo || imagenUrl"
              alt="Vista previa del logo"
              style="max-width:120px;max-height:120px;border-radius:8px;object-fit:cover;margin-top:8px"
            />
          </div>
          <div class="business-settings-actions">
            <button
              type="button"
              class="btn btn-soft"
              [disabled]="guardando()"
              (click)="settingsDialog.close()"
            >
              Cancelar</button
            ><button
              type="submit"
              class="btn btn-primary"
              [disabled]="guardando() || !nombre.trim()"
            >
              {{ guardando() ? 'Guardando...' : 'Guardar cambios' }}
            </button>
          </div>
        </form>
      </dialog>
      <p *ngIf="error()" class="error-banner" role="alert">{{ error() }}</p>
      <p *ngIf="mensaje()" class="success-banner" role="status">{{ mensaje() }}</p>
      <section class="account-panel">
        <div class="account-section-head">
          <div>
            <h2>Seleccionar comercio</h2>
            <p>Solo se muestran los negocios asociados a tu cuenta.</p>
          </div>
          <button class="btn btn-soft" type="button" (click)="cargar()" [disabled]="guardando()">
            Actualizar
          </button>
        </div>
        <select
          class="business-picker"
          [disabled]="guardando()"
          *ngIf="negociosReales().length"
          aria-label="Seleccionar mi negocio"
          [ngModel]="negocioId()"
          (ngModelChange)="elegir($event)"
        >
          <option *ngFor="let n of negociosReales()" [ngValue]="n.id">{{ n.nombre }}</option>
        </select>
        <p class="empty-soft" *ngIf="!negociosReales().length">
          No tenés negocios aprobados asociados a tu cuenta.
        </p>
      </section>
      <ng-container *ngIf="seleccionado() as n">
        <div class="business-overview-grid">
          <div class="account-stat">
            <small>Mis negocios</small><strong>{{ negociosReales().length }}</strong>
          </div>
          <div class="account-stat">
            <small>Pedidos de {{ n.nombre }}</small
            ><strong>{{ ventas().length }}</strong>
          </div>
          <div class="account-stat">
            <small>Total de pedidos consultados</small
            ><strong>{{ totalVentas() | precioAr }}</strong>
          </div>
        </div>
        <div class="business-overview-cols">
          <section class="account-panel">
            <div class="account-section-head">
              <h2>Pedidos recientes</h2>
              <a class="btn btn-soft" [routerLink]="['/negocio/ventas', n.id]">Ver todos →</a>
            </div>
            <p *ngIf="cargandoVentas()" class="helper-text">Cargando pedidos...</p>
            <p *ngIf="!cargandoVentas() && !ventas().length" class="empty-soft">
              Todavía no hay pedidos registrados para este negocio.
            </p>
            <div *ngFor="let v of ventas().slice(0, 4)" class="account-order-row">
              <div>
                <strong>Pedido #{{ v.id }}</strong
                ><small>{{ v.fechaVenta }}</small>
              </div>
              <span class="status-pill" [class.delivered]="v.estado === 'ENTREGADO'">{{
                v.estado
              }}</span
              ><strong>{{ v.total | precioAr }}</strong>
            </div>
          </section>
          <section class="account-panel">
            <h2>Accesos rápidos</h2>
            <div class="account-quick-links">
              <a routerLink="/negocio/productos">Gestionar productos →</a
              ><a [routerLink]="['/negocio/ventas', n.id]">Gestionar pedidos y ventas →</a>
            </div>
          </section>
        </div>
      </ng-container>
    </main>
  </div>`,
})
export class PanelNegocioComponent implements OnInit {
  private ruta = inject(ActivatedRoute);
  private api = inject(NegocioApiService);
  auth = inject(AuthService);
  negocios = signal<Negocio[]>([]);
  negocioId = signal(0);
  ventas = signal<Venta[]>([]);
  cargandoVentas = signal(false);
  guardando = signal(false);
  error = signal('');
  mensaje = signal('');
  nombre = '';
  descripcion = '';
  imagenUrl = '';
  archivoLogo: File | null = null;
  vistaPreviaLogo = '';
  aliasBancario = '';
  titularCuenta = '';
  whatsappComercial = '';
  ngOnInit() {
    const id = Number(this.ruta.snapshot.queryParamMap.get('comercio'));
    if (Number.isSafeInteger(id) && id > 0) this.negocioId.set(id);
    this.cargar();
  }
  negociosReales() {
    return this.negocios().filter((n) => !n.esDemo);
  }
  imagenFallida(event: Event) {
    (event.target as HTMLImageElement).src = '/branding/logo-negocio.png';
  }
  abrirAjustes(dialog: HTMLDialogElement) {
    const negocio = this.seleccionado();
    if (!negocio) return;
    this.nombre = negocio.nombre || '';
    this.descripcion = negocio.descripcion || '';
    this.imagenUrl = negocio.imagenUrl || '';
    this.aliasBancario = negocio.aliasBancario || '';
    this.titularCuenta = negocio.titularCuenta || '';
    this.whatsappComercial = negocio.whatsappComercial || '';
    this.archivoLogo = null;
    this.vistaPreviaLogo = '';
    this.error.set('');
    dialog.showModal();
  }
  elegirLogo(evento: Event) {
    const entrada = evento.target as HTMLInputElement;
    const archivo = entrada.files?.[0] || null;
    this.error.set('');
    if (!archivo) {
      this.archivoLogo = null;
      this.vistaPreviaLogo = '';
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(archivo.type)) {
      entrada.value = '';
      this.archivoLogo = null;
      this.vistaPreviaLogo = '';
      this.error.set('El logo debe ser JPG, PNG o WebP.');
      return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      entrada.value = '';
      this.archivoLogo = null;
      this.vistaPreviaLogo = '';
      this.error.set('El logo puede pesar como máximo 5 MB.');
      return;
    }
    this.archivoLogo = archivo;
    this.vistaPreviaLogo = URL.createObjectURL(archivo);
  }
  cerrarAjustesDesdeFondo(event: MouseEvent, dialog: HTMLDialogElement) {
    if (event.target === dialog) dialog.close();
  }
  seleccionado() {
    return this.negociosReales().find((n) => n.id === this.negocioId()) || null;
  }
  totalVentas() {
    return this.ventas().reduce((x, v) => x + Number(v.total || 0), 0);
  }
  cargar() {
    this.error.set('');
    this.api.misNegocios().subscribe({
      next: (ns) => {
        this.negocios.set(ns);
        const reales = this.negociosReales();
        this.elegir(
          reales.some((n) => n.id === this.negocioId()) ? this.negocioId() : reales[0]?.id || 0,
        );
      },
      error: (e) => this.error.set('No se pudieron cargar tus negocios (HTTP ' + e.status + ').'),
    });
  }
  elegir(id: number) {
    const n = this.negociosReales().find((x) => x.id === Number(id));
    this.negocioId.set(n?.id || 0);
    this.nombre = n?.nombre || '';
    this.descripcion = n?.descripcion || '';
    this.imagenUrl = n?.imagenUrl || '';
    this.aliasBancario = n?.aliasBancario || '';
    this.titularCuenta = n?.titularCuenta || '';
    this.whatsappComercial = n?.whatsappComercial || '';
    this.ventas.set([]);
    if (n) this.cargarVentas(n.id);
  }
  cargarVentas(id: number) {
    this.cargandoVentas.set(true);
    this.api.ventasNegocio(id).subscribe({
      next: (vs) => {
        if (this.negocioId() !== id) return;
        this.ventas.set(vs);
        this.cargandoVentas.set(false);
      },
      error: (e) => {
        if (this.negocioId() !== id) return;
        this.error.set('No se pudieron cargar las ventas (HTTP ' + e.status + ').');
        this.cargandoVentas.set(false);
      },
    });
  }
  guardarNegocio(dialog: HTMLDialogElement) {
    const n = this.seleccionado();
    if (!n || !this.nombre.trim()) return;
    this.guardando.set(true);
    this.error.set('');
    this.api
      .actualizarNegocio(n.id, {
        nombre: this.nombre.trim(),
        descripcion: this.descripcion.trim(),
        imagenUrl: this.imagenUrl.trim(),
        aliasBancario: this.aliasBancario.trim(),
        titularCuenta: this.titularCuenta.trim(),
        whatsappComercial: this.whatsappComercial.trim(),
      })
      .subscribe({
        next: () => {
          const terminar = () => {
            this.guardando.set(false);
            this.archivoLogo = null;
            this.vistaPreviaLogo = '';
            this.mensaje.set('Datos del negocio actualizados.');
            dialog.close();
            this.cargar();
          };
          if (!this.archivoLogo) {
            terminar();
            return;
          }
          this.api.subirLogoNegocio(n.id, this.archivoLogo).subscribe({
            next: () => terminar(),
            error: (e) => {
              this.guardando.set(false);
              this.error.set(
                'Se guardaron los datos, pero no se pudo subir el logo (HTTP ' + e.status + ').',
              );
            },
          });
        },
        error: (e) => {
          this.guardando.set(false);
          this.error.set('No se pudo actualizar el negocio (HTTP ' + e.status + ').');
        },
      });
  }
}
