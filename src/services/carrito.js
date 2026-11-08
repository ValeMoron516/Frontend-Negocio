// Carrito por pestaña: las selecciones de una cuenta no quedan en el equipo tras cerrar sesión.
// No guarda contraseñas ni pagos. El backend calcula el total y valida stock/propiedad al comprar.
export const CART_KEY = 'negocioapp-carrito-sesion-v2';
export function leerCarrito(){
  try {localStorage.removeItem('negocioapp-demo-carrito-v1');const items=JSON.parse(sessionStorage.getItem(CART_KEY)||'[]');return Array.isArray(items)?items:[];}catch{return []}
}
export function guardarCarrito(items){sessionStorage.setItem(CART_KEY,JSON.stringify(items));}
export function agregarCarrito(producto){
  const items=leerCarrito();const negocioId=Number(producto.negocioId);
  if(items.length&&Number(items[0].negocioId)!==negocioId) throw new Error('Una compra solo puede incluir productos del mismo negocio. Finalizá o vaciá el carrito actual.');
  const actual=items.find(item=>Number(item.id)===Number(producto.id));
  if(actual){if(actual.cantidad>=Number(producto.stock||0))throw new Error('No hay más stock disponible para este producto.');actual.cantidad++}
  else{if(Number(producto.stock||0)<1)throw new Error('No hay stock disponible.');items.push({id:producto.id,negocioId,nombre:producto.nombre,nombreNegocio:producto.nombreNegocio||`Negocio #${negocioId}`,precio:Number(producto.precio)||0,cantidad:1,stock:Number(producto.stock)||0})}
  guardarCarrito(items);return items;
}
export function vaciarCarrito(){sessionStorage.removeItem(CART_KEY)}
