import {Component,OnInit,inject,signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {NegocioApiService,Negocio,Venta} from '../../core/services/negocio-api.service';
import {AuthService} from '../../core/services/auth.service';
import {textoDeError} from '../../core/utils/mensaje-error';
import {PrecioArPipe} from '../../shared/precio-ar.pipe';
@Component({standalone:true,imports:[CommonModule,FormsModule,RouterLink,PrecioArPipe],styles:[`.business-nav-icon{width:18px;height:18px;vertical-align:middle;margin-right:8px}.business-picker{width:100%;max-width:420px;padding:11px;border:1px solid #cbd9eb;border-radius:10px;background:#fff;color:#102b50}.business-data-group{margin:20px 0 12px;padding-top:16px;border-top:1px solid #dce6f2}.business-data-group p{color:#60718a;margin:4px 0 12px}.business-data-group h3{margin:0}`],template:`
<div class="account-layout">
 <aside class="account-sidebar"><div class="account-identity"><div class="account-avatar">{{(auth.usuario()?.nombre||'N').charAt(0).toUpperCase()}}</div><strong>{{auth.usuario()?.nombre||'Mi negocio'}}</strong><small>Gestión comercial</small></div>
 <nav aria-label="Menú del negocio"><a routerLink="/negocio" [queryParams]="{comercio:negocioId()}" [attr.aria-current]="!vistaDatos?'page':null"><img class="ui-icon business-nav-icon" src="/icons/home.svg" alt="">Panel</a><a routerLink="/negocio/productos"><img class="ui-icon business-nav-icon" src="/icons/bag.svg" alt="">Productos y stock</a><a routerLink="/negocio/ventas"><img class="ui-icon business-nav-icon" src="/icons/package.svg" alt="">Pedidos y ventas</a><a routerLink="/negocio/datos" [queryParams]="{comercio:negocioId()}" [attr.aria-current]="vistaDatos?'page':null"><img class="ui-icon business-nav-icon" src="/icons/clipboard.svg" alt="">Datos del comercio</a><a routerLink="/negocios"><img class="ui-icon business-nav-icon" src="/icons/store.svg" alt="">Negocios públicos</a></nav>
 <div class="account-sidebar-note" *ngIf="seleccionado() as n"><strong>{{n.nombre}}</strong><small>Comercio asociado a tu cuenta</small></div></aside>
 <main class="account-main"><header *ngIf="!vistaDatos" class="business-hero"><span class="kicker inverse">PANEL DE MI NEGOCIO</span><ng-container *ngIf="seleccionado() as negocio; else panelSinNegocio"><div class="business-hero-content"><img class="business-hero-image" [src]="negocio.imagenUrl || '/branding/logo-negocio.png'" [alt]="'Imagen de ' + negocio.nombre" (error)="imagenFallida($event)"><div><h1>{{negocio.nombre}}</h1><p>Gestioná productos, pedidos y ventas de tu comercio.</p></div></div></ng-container><ng-template #panelSinNegocio><div class="business-hero-content"><img class="business-hero-image" src="/branding/logo-negocio.png" alt=""><div><h1>Panel de mi negocio</h1><p>Gestioná productos, pedidos y ventas de tus comercios.</p></div></div></ng-template></header>
 <header *ngIf="vistaDatos" class="workspace-page-heading"><div><span class="kicker">TU ESPACIO COMERCIAL</span><h1>Datos del comercio</h1><p>Administrá tu perfil público, contacto y datos de transferencia.</p></div><a class="btn btn-soft" routerLink="/negocio" [queryParams]="{comercio:negocioId()}">← Volver al panel</a></header>
 <p *ngIf="error()" class="error-banner" role="alert">{{error()}}</p><p *ngIf="mensaje()" class="success-banner" role="status">{{mensaje()}}</p>
 <section class="account-panel"><div class="account-section-head"><div><h2>Seleccionar comercio</h2><p>Solo se muestran los negocios asociados a tu cuenta.</p></div><button class="btn btn-soft" type="button" (click)="cargar()" [disabled]="guardando()">Actualizar</button></div>
 <select class="business-picker" [disabled]="guardando()" *ngIf="negociosReales().length" aria-label="Seleccionar mi negocio" [ngModel]="negocioId()" (ngModelChange)="elegir($event)"><option *ngFor="let n of negociosReales()" [ngValue]="n.id">{{n.nombre}}</option></select>
 <p class="empty-soft" *ngIf="!negociosReales().length">No tenés negocios aprobados asociados a tu cuenta.</p></section>
 <ng-container *ngIf="seleccionado() as n"><ng-container *ngIf="!vistaDatos"><div class="business-overview-grid"><div class="account-stat"><small>Mis negocios</small><strong>{{negociosReales().length}}</strong></div><div class="account-stat"><small>Pedidos de {{n.nombre}}</small><strong>{{ventas().length}}</strong></div><div class="account-stat"><small>Total de pedidos consultados</small><strong>{{totalVentas() | precioAr}}</strong></div></div>
 <div class="business-overview-cols"><section class="account-panel"><div class="account-section-head"><h2>Pedidos recientes</h2><a class="btn btn-soft" [routerLink]="['/negocio/ventas',n.id]">Ver todos →</a></div>
 <p *ngIf="cargandoVentas()" class="helper-text">Cargando pedidos...</p><p *ngIf="!cargandoVentas()&&!ventas().length" class="empty-soft">Todavía no hay pedidos registrados para este negocio.</p>
 <div *ngFor="let v of ventas().slice(0,4)" class="account-order-row"><div><strong>Pedido #{{v.id}}</strong><small>{{v.fechaVenta}}</small></div><span class="status-pill" [class.delivered]="v.estado==='ENTREGADO'">{{v.estado}}</span><strong>{{v.total | precioAr}}</strong></div></section>
 <section class="account-panel"><h2>Accesos rápidos</h2><div class="account-quick-links"><a routerLink="/negocio/productos">Gestionar productos →</a><a [routerLink]="['/negocio/ventas',n.id]">Gestionar pedidos y ventas →</a><a routerLink="/negocio/datos" [queryParams]="{comercio:n.id}">Editar datos del comercio →</a></div></section></div></ng-container>
 <section *ngIf="vistaDatos" class="account-panel"><div class="business-profile-summary"><img [src]="imagenUrl || '/branding/logo-negocio.png'" [alt]="'Imagen de ' + n.nombre" (error)="imagenFallida($event)"><div><h2>Datos de {{n.nombre}}</h2><p>Actualizá el perfil, los datos de transferencia y el contacto de tu comercio.</p></div></div>
 <form (ngSubmit)="guardarNegocio()" class="account-form"><div class="business-data-group"><h3>Perfil público</h3><p>Información que identifica a tu comercio.</p></div><div class="form-grid"><label>Nombre<input name="nombre" required maxlength="150" [(ngModel)]="nombre"></label><label>Descripción<input name="descripcion" [(ngModel)]="descripcion"></label><label>URL de la imagen<input name="imagenUrl" type="url" maxlength="500" placeholder="https://..." [(ngModel)]="imagenUrl"></label></div><div class="business-data-group"><h3>Transferencias bancarias</h3><p>Datos que el cliente consulta al confirmar un pedido.</p></div><div class="form-grid"><label>Alias bancario<input name="aliasBancario" maxlength="100" autocomplete="off" [(ngModel)]="aliasBancario"></label><label>Titular de la cuenta<input name="titularCuenta" maxlength="150" autocomplete="name" [(ngModel)]="titularCuenta"></label></div><div class="business-data-group"><h3>Contacto comercial</h3><p>Canal de contacto para enviar comprobantes.</p></div><div class="form-grid"><label>WhatsApp comercial<input name="whatsappComercial" type="tel" inputmode="tel" maxlength="30" autocomplete="tel" [(ngModel)]="whatsappComercial"></label></div><div class="account-form-actions"><button type="submit" class="btn btn-primary" [disabled]="guardando() || !nombre.trim()">{{guardando()?'Guardando...':'Guardar cambios'}}</button></div></form></section></ng-container>
 </main>
</div>`})
export class PanelNegocioComponent implements OnInit {
 private ruta=inject(ActivatedRoute);readonly vistaDatos=this.ruta.snapshot.data['vista']==='datos';
 private api=inject(NegocioApiService);auth=inject(AuthService);
 negocios=signal<Negocio[]>([]);negocioId=signal(0);ventas=signal<Venta[]>([]);
 cargandoVentas=signal(false);guardando=signal(false);error=signal('');mensaje=signal('');
 nombre='';descripcion='';imagenUrl='';aliasBancario='';titularCuenta='';whatsappComercial='';
 ngOnInit(){const id=Number(this.ruta.snapshot.queryParamMap.get('comercio'));if(Number.isSafeInteger(id)&&id>0)this.negocioId.set(id);this.cargar();}
 negociosReales(){return this.negocios().filter(n=>!n.esDemo);}
 imagenFallida(event:Event){const img=event.target as HTMLImageElement;if(!img.src.endsWith('/branding/logo-negocio.png'))img.src='/branding/logo-negocio.png';}
 seleccionado(){return this.negociosReales().find(n=>n.id===this.negocioId())||null;}
 totalVentas(){return this.ventas().reduce((x,v)=>x+Number(v.total||0),0);}
 cargar(){this.error.set('');this.api.misNegocios().subscribe({next:ns=>{this.negocios.set(ns);const reales=this.negociosReales();this.elegir(reales.some(n=>n.id===this.negocioId())?this.negocioId():(reales[0]?.id||0));},error:e=>this.error.set('No se pudieron cargar tus negocios. '+textoDeError(e))});}
 elegir(id:number){const n=this.negociosReales().find(x=>x.id===Number(id));this.negocioId.set(n?.id||0);this.nombre=n?.nombre||'';this.descripcion=n?.descripcion||'';this.imagenUrl=n?.imagenUrl||'';this.aliasBancario=n?.aliasBancario||'';this.titularCuenta=n?.titularCuenta||'';this.whatsappComercial=n?.whatsappComercial||'';this.ventas.set([]);if(n&&!this.vistaDatos)this.cargarVentas(n.id);}
 cargarVentas(id:number){this.cargandoVentas.set(true);this.api.ventasNegocio(id).subscribe({next:vs=>{if(this.negocioId()!==id)return;this.ventas.set(ordenarPedidos(vs));this.cargandoVentas.set(false);},error:e=>{if(this.negocioId()!==id)return;this.error.set('No se pudieron cargar las ventas. '+textoDeError(e));this.cargandoVentas.set(false);}});}
 guardarNegocio(){const n=this.seleccionado();if(!n||!this.nombre.trim())return;this.guardando.set(true);this.error.set('');this.api.actualizarNegocio(n.id,{nombre:this.nombre.trim(),descripcion:this.descripcion.trim(),imagenUrl:this.imagenUrl.trim(),aliasBancario:this.aliasBancario.trim(),titularCuenta:this.titularCuenta.trim(),whatsappComercial:this.whatsappComercial.trim()}).subscribe({next:()=>{this.guardando.set(false);this.mensaje.set('Datos del negocio actualizados.');this.cargar();},error:e=>{this.guardando.set(false);this.error.set('No se pudo actualizar el negocio. '+textoDeError(e));}});}
}

function ordenarPedidos<T extends { estado: string; id: number }>(pedidos: T[]): T[] {
  const prioridad: Record<string, number> = {
    PENDIENTE: 0,
    PAGADO: 1,
    ENVIADO: 2,
    ENTREGADO: 3,
    CANCELADO: 4
  };

  return [...pedidos].sort((a, b) => {
    const pa = prioridad[a.estado.trim().toUpperCase()] ?? 5;
    const pb = prioridad[b.estado.trim().toUpperCase()] ?? 5;
    return pa - pb || b.id - a.id;
  });
}