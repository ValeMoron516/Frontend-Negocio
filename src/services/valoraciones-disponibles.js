// Los candidatos salen exclusivamente del historial autenticado y de sus detalles.
// Es una ayuda para la interfaz: el servidor debe volver a verificar la elegibilidad al publicar.
import {misCompras} from './ventas.js';
import {listarDetallesVenta} from './detalles-venta.js';

export async function opcionesParaValorar(tipo){
  const compras=await misCompras();
  if(!Array.isArray(compras))throw new Error('No se pudo consultar el historial de compras.');
  const entregadas=compras.filter(c=>String(c.estado||'').toUpperCase()==='ENTREGADO');
  const opciones=new Map();
  for(const compra of entregadas){
    const ventaId=Number(compra.id);
    if(!Number.isSafeInteger(ventaId)||ventaId<1)continue;
    if(tipo==='negocio'){
      const negocioId=Number(compra.negocioId);
      if(Number.isSafeInteger(negocioId)&&negocioId>0&&!opciones.has(negocioId)){
        opciones.set(negocioId,{id:negocioId,ventaId,tipo:'negocio',nombre:`Negocio #${negocioId}`});
      }
      continue;
    }
    const detalles=await listarDetallesVenta(ventaId);
    if(!Array.isArray(detalles))continue;
    for(const detalle of detalles){
      const productoId=Number(detalle.productoId);
      if(!Number.isSafeInteger(productoId)||productoId<1||opciones.has(productoId))continue;
      opciones.set(productoId,{
        id:productoId,ventaId,tipo:'producto',
        nombre:detalle.nombreProducto||`Producto #${productoId}`,
      });
    }
  }
  return [...opciones.values()];
}
