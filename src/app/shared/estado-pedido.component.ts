import {Component, Input} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Venta} from '../core/services/negocio-api.service';
@Component({selector:'app-estado-pedido',standalone:true,imports:[CommonModule],template:`
<div class="estado-flujo" *ngIf="venta.estado.trim().toUpperCase()!=='CANCELADO'; else cancelado">
  <span *ngFor="let paso of pasos; let i=index" [class.activo]="i<=indice()" [attr.aria-current]="i===indice()?'step':null">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="paso.icono"/></svg>{{paso.nombre}}
  </span>
</div><ng-template #cancelado><div class="estado-cancelado"><strong>⊗ Cancelado</strong><small *ngIf="venta.canceladoPor">Por: {{venta.canceladoPor==='CLIENTE'?'cliente':'comerciante'}}</small><small *ngIf="venta.motivoCancelacion">Motivo: {{venta.motivoCancelacion}}</small></div></ng-template>`,styles:[`.estado-flujo{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.estado-flujo span{display:inline-flex;align-items:center;gap:5px;color:#64748b;background:#f1f5f9;border-radius:8px;padding:7px 9px;font-size:.78rem}.estado-flujo span.activo{color:#176b43;background:#dcfce7}.estado-flujo span[aria-current=step]{outline:2px solid currentColor}.estado-flujo svg{width:19px;height:19px}.estado-cancelado{background:#fff1f2;color:#9f1239;border-radius:8px;padding:10px;margin:10px 0}.estado-cancelado small{display:block;margin-top:4px}`]})
export class EstadoPedidoComponent {
 @Input({required:true}) venta!:Venta;
 pasos=[{estado:'PENDIENTE',nombre:'Pendiente',icono:'M12 8v4l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'},{estado:'PAGADO',nombre:'Pagado',icono:'M3 6h18v13H3z M3 10h18 M6 15h4'},{estado:'ENVIADO',nombre:'Enviado',icono:'M2 5h13v13H2z M15 9h4l3 4v5h-7 M6 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M18 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4'},{estado:'ENTREGADO',nombre:'Entregado',icono:'M3 5h18v15H3z M3 10h18 M8 15l3 3 5-6'}];
 indice(){return this.pasos.findIndex(p=>p.estado===this.venta.estado.trim().toUpperCase());}
}
