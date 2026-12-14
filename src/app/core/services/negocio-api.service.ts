import {Injectable,inject,signal} from '@angular/core';import {HttpClient} from '@angular/common/http';import {environment} from '../../../environments/environment';import {Producto} from '../models/producto.model';import type {ValoracionProducto,PromedioValoracionProducto} from '../models/valoracion-producto.model';
export interface Direccion {id?:number;usuarioId:number;calle:string;numero:string;ciudad:string;codigoPostal:string;}
export interface ItemCarrito {producto:Producto;cantidad:number;}
export interface Venta {clienteNombre?:string|null;clienteTelefono?:string|null;direccionEntrega?:string|null;canceladoPor?:string|null;motivoCancelacion?:string|null;numeroComprobante?:string|null;numeroEnvio?:string|null;id:number;negocioId:number;direccionId:number;estado:string;total:number;fechaVenta:string;productos:{productoId:number;nombre:string;cantidad:number;precioUnitario:number}[];}
/** Contrato opcional acordado para integrar los datos que configura el comerciante. */
export interface Negocio {id:number;usuarioId:number;nombre:string;descripcion:string;habilitado?:boolean;esDemo?:boolean;aliasBancario?:string|null;titularCuenta?:string|null;whatsappComercial?:string|null;imagenUrl?:string|null;}
export interface DatosTransferenciaNegocio {aliasBancario:string|null;titularCuenta:string|null;whatsappComercial:string|null;}
export interface SolicitudNegocio {id:number;solicitanteId:number;nombre:string;descripcion:string;estado:string;motivoRechazo?:string;}
export interface ComercioAdmin {id:number;nombre:string;descripcion:string;habilitado:boolean;}
export interface UsuarioAdmin {id:number;nombre:string;apellido?:string;email:string;telefono?:string;fechaRegistro?:string;}
export interface Pagina<T> {data:T[];meta?:{totalPages?:number;page?:number;totalElements?:number;[k:string]:unknown};}
@Injectable({providedIn:'root'}) export class NegocioApiService {
 private http=inject(HttpClient); private base=environment.apiUrl;
 private initial():ItemCarrito[]{try{const xs=JSON.parse(localStorage.getItem('negocio_carrito')||'[]');return Array.isArray(xs)?xs.filter((x:ItemCarrito)=>x&&x.producto&&x.producto.id&&x.cantidad>0):[]}catch{return []}}
 carrito=signal<ItemCarrito[]>(this.initial());
 
 
 
 
 
 
 cantidad(){return this.carrito().reduce((n,item)=>n+item.cantidad,0);}
 cambiarCantidad(id:number,delta:number){const list=this.carrito().map(item=>({...item}));const item=list.find(x=>x.producto.id===id);if(!item)return;item.cantidad=Math.max(1,Math.min(item.producto.stock,item.cantidad+delta));this.carrito.set(list);this.guardar();}
 private guardar(){localStorage.setItem('negocio_carrito',JSON.stringify(this.carrito()));}
 agregar(p:Producto){if(!p.id||p.stock<=0)return;const list=this.carrito().map(x=>({...x}));const item=list.find(x=>x.producto.id===p.id);if(item){if(item.cantidad<p.stock)item.cantidad++}else list.push({producto:p,cantidad:1});this.carrito.set(list);this.guardar();}
 quitar(id:number){this.carrito.update(xs=>xs.filter(x=>x.producto.id!==id));this.guardar();}
 limpiar(){this.carrito.set([]);this.guardar();}
 total(){return this.carrito().reduce((sum,item)=>sum+item.cantidad*item.producto.precio,0);}
 direcciones(usuarioId:number){return this.http.get<Direccion[]>(this.base+'/direcciones?usuarioId='+usuarioId);}
 crearDireccion(d:Direccion){return this.http.post<Direccion>(this.base+'/direcciones',d);}
 eliminarDireccion(id:number){return this.http.delete<void>(this.base+'/direcciones/'+id);}
 comprar(usuarioId:number,direccionId:number,negocioId:number,items:ItemCarrito[]){return this.http.post<Venta>(this.base+'/ventas',{usuarioId,direccionId,negocioId,productos:items.map(x=>({productoId:x.producto.id,cantidad:x.cantidad}))});}
 datosTransferenciaVenta(ventaId:number){return this.http.get<DatosTransferenciaNegocio>(this.base+'/ventas/'+ventaId+'/datos-transferencia');}
 ventaPorId(id:number){return this.http.get<Venta>(this.base+'/ventas/'+id);}
 misCompras(){return this.http.get<Venta[]>(this.base+'/ventas/mias');}
 valorarProducto(productoId:number,usuarioId:number,estrellas:number,comentario:string){return this.http.post(this.base+'/valoraciones',{productoId,usuarioId,estrellas,comentario});}
 valorarNegocio(negocioId:number,clienteId:number,estrellas:number,comentario:string){return this.http.post(this.base+'/valoraciones-negocio',{negocioId,clienteId,estrellas,comentario});}
 valoracionesProducto(productoId:number){return this.http.get<ValoracionProducto[]>(this.base+'/valoraciones',{params:{productoId}});}
 promedioValoracionProducto(productoId:number){return this.http.get<PromedioValoracionProducto>(this.base+'/valoraciones/promedio',{params:{productoId}});}
 negocioPorId(id:number){return this.http.get<Negocio>(this.base+'/negocio/'+id);}
 obtenerNegocio(id:number){return this.http.get<Negocio>(this.base+"/negocio/"+id);}
 misNegocios(){return this.http.get<Negocio[]>(this.base+'/negocio/mios');}
 comerciosAdmin(){return this.http.get<ComercioAdmin[]>(this.base+'/negocio/admin/listado');}
 cambiarHabilitacion(id:number,habilitado:boolean){return this.http.patch<ComercioAdmin>(this.base+'/negocio/admin/'+id+'/habilitacion',{habilitado});}
 solicitudesNegocio(){return this.http.get<SolicitudNegocio[]>(this.base+'/solicitudes-negocio');}
 misSolicitudes(){return this.http.get<SolicitudNegocio[]>(this.base+'/solicitudes-negocio/mias');}
 buscarNegocios(nombre=''){return this.http.get<Negocio[]>(this.base+'/negocio/buscarPorNombre',{params:{nombre}});}
 usuarios(page=1){return this.http.get<Pagina<UsuarioAdmin>>(this.base+'/usuarios',{params:{page,limit:20}});}
 solicitarNegocio(nombre:string,descripcion:string){return this.http.post(this.base+'/solicitudes-negocio',{nombre,descripcion});}
 aprobarSolicitud(id:number){return this.http.post(this.base+'/solicitudes-negocio/'+id+'/aprobar',{});}
 rechazarSolicitud(id:number,motivo:string){return this.http.post(this.base+'/solicitudes-negocio/'+id+'/rechazar',{motivo});}
 ventasNegocio(id:number){return this.http.get<Venta[]>(this.base+'/ventas/negocio/'+id);}
 actualizarNegocio(id:number,datos:Partial<Negocio>){return this.http.put<Negocio>(this.base+'/negocio/'+id,datos);}
 subirLogoNegocio(id:number,logo:File){const datos=new FormData();datos.append('logo',logo,logo.name);return this.http.post<Negocio>(this.base+'/negocio/'+id+'/logo',datos);}
 confirmarRecepcion(id:number){return this.http.patch<Venta>(this.base+'/ventas/'+id+'/confirmar-recepcion',{});}
 cancelarPedido(id:number,motivo:string,comercio=false){return this.http.patch<Venta>(this.base+'/ventas/'+id+(comercio?'/cancelar-comercio':'/cancelar-cliente'),{motivo});}
 cambiarEstado(id:number,estado:string,numeroComprobante?:string,numeroEnvio?:string){return this.http.patch<Venta>(this.base+'/ventas/'+id+'/estado',{estado,numeroComprobante,numeroEnvio});}
}