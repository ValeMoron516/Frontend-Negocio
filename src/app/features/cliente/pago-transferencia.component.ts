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
  styles: [`
    .status-pill.cancelado {background:#fee2e2!important;color:#b91c1c!important}
    .datos-bancarios {
      background: #f2f7fd;
      border: 1px solid #dce6f2;
      border-radius: 14px;
      padding: 20px;
      margin: 16px 0;
    }
    .btn-whatsapp {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: #168b49 !important;
      color: white !important;
      border: 1px solid #168b49;
      border-radius: 10px;
      padding: 13px 20px;
      text-decoration: none;
    }
    .btn-whatsapp:hover {
      background: #10743b !important;
    }
    .btn-copiar-alias {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
    }
    .payment-icon {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }
  `],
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
        <span class="status-pill" translate="no" [class.delivered]="pedido.estado==='ENTREGADO'" [class.cancelado]="pedido.estado==='CANCELADO'" [textContent]="pedido.estado"></span>
      </div>

      <div class="summary-line"><span>Importe del pedido</span><strong>{{pedido.total | precioAr}}</strong></div>
      <div class="summary-line"><span>Referencia del pago</span><strong>{{pedido.numeroComprobante || 'Todavía no registrada'}}</strong></div>
      <div class="summary-line" *ngIf="pedido.numeroEnvio"><span>Número de envío</span><strong>{{pedido.numeroEnvio}}</strong></div>

      <div *ngIf="pedido.estado==='PENDIENTE'" style="margin-top:1.25rem;">
        <h3>Transferencia bancaria</h3>
        <ng-container *ngIf="datosTransferencia()[pedido.id] as negocio; else datosPendientes">
          <div class="datos-bancarios" *ngIf="negocio.aliasBancario && negocio.titularCuenta; else datosPendientes">
            <p class="helper-text">Transferí el importe exacto al alias del negocio. Verificá el titular en tu banco antes de confirmar.</p>
            <div class="summary-line"><span>Alias</span><strong>{{negocio.aliasBancario}}</strong></div>
            <div class="summary-line"><span>Titular</span><strong>{{negocio.titularCuenta}}</strong></div>
            <button type="button" class="btn btn-soft btn-copiar-alias" (click)="copiarAlias(negocio.aliasBancario!)"><svg class="payment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg> Copiar alias</button>
          </div>
        </ng-container>
        <ng-template #datosPendientes>
          <p class="helper-text" role="status">Este negocio todavía no configuró los datos para transferencias. No transfieras hasta tener el alias y el titular confirmados por el comercio.</p>
        </ng-template>

        <div style="margin-top: 1rem;" *ngIf="datosTransferencia()[pedido.id] as negocio">
          <a *ngIf="negocio.aliasBancario && negocio.titularCuenta && enlaceWhatsApp(negocio,pedido) as enlace" class="btn btn-whatsapp" [href]="enlace" target="_blank" rel="noopener noreferrer"><svg class="payment-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.84 9.84 0 0 0-8.52 14.77L2 22l5.39-1.42A9.96 9.96 0 1 0 12.04 2Zm0 1.67a8.29 8.29 0 1 1-4.22 15.42l-.3-.18-3.19.84.85-3.1-.2-.32A8.28 8.28 0 0 1 12.04 3.67Zm-3.6 3.8c-.2 0-.52.08-.8.38-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.08 4.49 2.47 1.06 2.98.85 3.52.8.54-.05 1.74-.71 1.99-1.4.24-.69.24-1.28.17-1.4-.08-.13-.27-.2-.57-.35l-1.76-.85c-.27-.1-.47-.15-.67.15-.2.3-.77.95-.94 1.15-.17.2-.35.22-.65.07-.3-.15-1.26-.47-2.4-1.48-.89-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52l-.8-1.93c-.2-.5-.4-.43-.55-.44Z"/></svg> Enviar comprobante por WhatsApp ↗</a>
          <p *ngIf="!enlaceWhatsApp(negocio,pedido)" class="helper-text">El comercio todavía no configuró un WhatsApp de contacto válido.</p>
        </div>
        <p class="helper-text">El botón abre WhatsApp con el mensaje preparado. Vos adjuntás el comprobante. Enviarlo no confirma el pago: el negocio debe verificar la acreditación antes de marcarlo PAGADO.</p>
      </div>
      <div class="error-banner" *ngIf="pedido.estado==='CANCELADO'">
        <strong>Pedido cancelado. No realices ninguna transferencia.</strong>
        <p *ngIf="pedido.canceladoPor">Cancelado por: {{pedido.canceladoPor}}</p>
        <p *ngIf="pedido.motivoCancelacion">Motivo: {{pedido.motivoCancelacion}}</p>
      </div>
      <p class="helper-text" *ngIf="pedido.estado!=='PENDIENTE' && pedido.estado!=='CANCELADO'">El estado se actualiza cuando el comercio registra el avance del pedido.</p>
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
