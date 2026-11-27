import {CommonModule} from '@angular/common';
import {Component, OnInit, inject, signal} from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {PrecioArPipe} from '../../shared/precio-ar.pipe';
import {DatosTransferenciaNegocio, Negocio, NegocioApiService, Venta} from '../../core/services/negocio-api.service';

/**
 * Instrucciones de pago para compras propias. No da por acreditado un pago.
 * Los datos comerciales son opcionales hasta que el módulo del comerciante los exponga.
 */
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, PrecioArPipe],
  template: `
    <header class="page-topline">
      <div>
        <span class="kicker">COMPRAS Y TRANSFERENCIAS</span>
        <h1>Pago de tus pedidos</h1>
        <p>Consultá el importe y los datos del negocio. La transferencia se realiza desde tu banco.</p>
      </div>
      <a routerLink="/cliente/compras" class="btn btn-soft">Mis compras →</a>
    </header>

    <p class="error-banner" role="alert" *ngIf="error()">{{error()}}</p>
    <p class="success-banner" role="status" *ngIf="mensaje()">{{mensaje()}}</p>
    <p class="helper-text" *ngIf="cargando()">Cargando tus pedidos…</p>
    <p class="empty-soft" *ngIf="!cargando() && !pedidos().length && !error()">
      No encontramos pedidos para mostrar. <a routerLink="/cliente/compras">Ir al historial</a>.
    </p>

    <section class="checkout-card" *ngFor="let pedido of pedidos()" style="margin-bottom: 1.25rem;">
      <div class="account-section-head">
        <div>
          <h2>Pedido #{{pedido.id}}</h2>
          <p>{{nombreNegocio(pedido.negocioId)}} · {{pedido.fechaVenta}}</p>
        </div>
        <span class="status-pill" [class.delivered]="pedido.estado==='ENTREGADO'">{{pedido.estado}}</span>
      </div>

      <div class="summary-line"><span>Importe del pedido</span><strong>{{pedido.total | precioAr}}</strong></div>
      <div class="summary-line"><span>Referencia del pago</span><strong>{{pedido.numeroComprobante || 'Todavía no registrada'}}</strong></div>
      <div class="summary-line" *ngIf="pedido.numeroEnvio"><span>Número de envío</span><strong>{{pedido.numeroEnvio}}</strong></div>

      <div *ngIf="pedido.estado==='PENDIENTE'" style="margin-top:1.25rem;">
        <h3>Transferencia bancaria</h3>
        <ng-container *ngIf="datosTransferencia()[pedido.id] as negocio; else datosPendientes">
          <div *ngIf="negocio.aliasBancario && negocio.titularCuenta; else datosPendientes">
            <p class="helper-text">Transferí el importe exacto al alias del negocio. Verificá el titular en tu banco antes de confirmar.</p>
            <div class="summary-line"><span>Alias</span><strong>{{negocio.aliasBancario}}</strong></div>
            <div class="summary-line"><span>Titular</span><strong>{{negocio.titularCuenta}}</strong></div>
            <button type="button" class="btn btn-soft" (click)="copiarAlias(negocio.aliasBancario!)">Copiar alias</button>
          </div>
        </ng-container>
        <ng-template #datosPendientes>
          <p class="helper-text" role="status">Este negocio todavía no configuró los datos para transferencias. No transfieras hasta tener el alias y el titular confirmados por el comercio.</p>
        </ng-template>

        <div style="margin-top: 1rem;" *ngIf="datosTransferencia()[pedido.id] as negocio">
          <a *ngIf="negocio.aliasBancario && negocio.titularCuenta && enlaceWhatsApp(negocio,pedido) as enlace" class="btn btn-primary" [href]="enlace" target="_blank" rel="noopener noreferrer">Contactar por WhatsApp y adjuntar comprobante ↗</a>
          <p *ngIf="!enlaceWhatsApp(negocio,pedido)" class="helper-text">El comercio todavía no configuró un WhatsApp de contacto válido.</p>
        </div>
        <p class="helper-text">El botón abre WhatsApp con el mensaje preparado. Vos adjuntás el comprobante. Enviarlo no confirma el pago: el negocio debe verificar la acreditación antes de marcarlo PAGADO.</p>
      </div>
      <p class="helper-text" *ngIf="pedido.estado!=='PENDIENTE'">El estado se actualiza cuando el comercio registra el avance del pedido.</p>
    </section>
  `
})
export class PagoTransferenciaComponent implements OnInit {
  private api = inject(NegocioApiService);
  private route = inject(ActivatedRoute);
  pedidos = signal<Venta[]>([]);
  negocios = signal<Record<number, Negocio>>({});
  datosTransferencia = signal<Record<number, DatosTransferenciaNegocio>>({});
  cargando = signal(true);
  error = signal('');
  mensaje = signal('');

  ngOnInit(): void {
    const ids = [...new Set((this.route.snapshot.queryParamMap.get('pedidos') || '')
      .split(',').map(x => Number(x.trim())).filter(x => Number.isSafeInteger(x) && x > 0))];
    if (!ids.length) {
      this.cargando.set(false);
      this.error.set('No se recibió un número de pedido válido. Consultá Mis compras.');
      return;
    }
    // Solo las compras propias, filtradas por el servidor, son visibles aquí.
    this.api.misCompras().subscribe({
      next: compras => {
        const propias = compras.filter(v => ids.includes(v.id));
        this.pedidos.set(propias);
        this.cargando.set(false);
        if (propias.length !== ids.length) this.error.set('Algunos pedidos no se encontraron en tu cuenta.');
        for (const pedido of propias.filter(v => v.estado === 'PENDIENTE')) {
          this.api.datosTransferenciaVenta(pedido.id).subscribe({
            next: datos => this.datosTransferencia.update(actual => ({...actual, [pedido.id]: datos})),
            error: () => { /* Los datos no están disponibles; se muestra el aviso. */ }
          });
        }
        for (const negocioId of new Set(propias.map(v => v.negocioId))) {
          this.api.negocioPorId(negocioId).subscribe({
            next: negocio => this.negocios.update(actual => ({...actual, [negocioId]: negocio})),
            error: () => { /* Se muestra el aviso de datos aún no disponibles. */ }
          });
        }
      },
      error: () => {this.cargando.set(false); this.error.set('No se pudieron consultar tus compras. Iniciá sesión nuevamente si venció.');}
    });
  }

  nombreNegocio(id: number): string {return this.negocios()[id]?.nombre || 'Negocio #' + id;}

  async copiarAlias(alias: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(alias);
      this.mensaje.set('Alias copiado. Verificá el titular antes de transferir.');
    } catch {
      this.error.set('No se pudo copiar automáticamente. Seleccioná y copiá el alias manualmente.');
    }
  }

  enlaceWhatsApp(negocio: DatosTransferenciaNegocio, pedido: Venta): string | null {
    const telefono = (negocio.whatsappComercial || '').replace(/\D/g, '');
    if (!/^\d{10,15}$/.test(telefono)) return null;
    const mensaje = `Hola, quiero enviar el comprobante del pedido #${pedido.id}, importe ${new Intl.NumberFormat('es-AR', {style:'currency', currency:'ARS'}).format(pedido.total)}. Adjunto el comprobante en este chat.`;
    return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
  }
}
