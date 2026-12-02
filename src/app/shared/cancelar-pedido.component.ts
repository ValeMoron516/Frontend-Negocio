import {Component, Input, Output, EventEmitter} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
@Component({selector:'app-cancelar-pedido',standalone:true,imports:[CommonModule,FormsModule],template:`
<button *ngIf="!abierto" type="button" class="cancelar" [disabled]="ocupado" (click)="abierto=true">⊗ Cancelar {{comercio?'venta':'pedido'}}</button>
<div *ngIf="abierto" class="confirmacion"><strong>¿Confirmar cancelación?</strong><p>Se devolverá el stock y no se podrá reactivar el pedido. Si ya transferiste dinero, contactá al comercio antes de cancelar.</p>
<label>Motivo<select [(ngModel)]="motivo" [disabled]="ocupado"><option value="">Seleccioná un motivo</option><option *ngFor="let m of motivos()" [value]="m">{{m}}</option></select></label>
<label *ngIf="motivo==='Otro motivo'">Detalle<input [(ngModel)]="detalle" maxlength="250" [disabled]="ocupado"></label>
<div class="acciones"><button type="button" class="btn btn-soft" [disabled]="ocupado" (click)="abierto=false">Volver</button><button type="button" class="cancelar" [disabled]="ocupado||!texto()" (click)="confirmado.emit(texto())">Confirmar cancelación</button></div></div>`,styles:[`.cancelar{border:1px solid #be123c;color:#be123c;background:#fff;border-radius:9px;padding:10px 14px;font-weight:600;cursor:pointer}.cancelar:disabled{opacity:.5;cursor:not-allowed}.confirmacion{background:#fff7f7;border:1px solid #fecdd3;border-radius:12px;padding:14px;margin:8px 0;min-width:0}.confirmacion label{display:block;margin:8px 0}.confirmacion select,.confirmacion input{display:block;width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:6px}.acciones{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}`]})
export class CancelarPedidoComponent {
 @Input() comercio=false; @Input() ocupado=false; @Output() confirmado=new EventEmitter<string>();
 abierto=false; motivo=''; detalle='';
 motivos(){return this.comercio?['Producto no disponible','Imposibilidad de entrega','Error en el pedido','Otro motivo']:['Me arrepentí de la compra','No puedo realizar el pago','Me equivoqué de producto','Otro motivo'];}
 texto(){return (this.motivo==='Otro motivo'?this.detalle:this.motivo).trim();}
}
