// Menús visuales; la autorización definitiva ocurre en la API (AccessGuard).
export const rolesUI = {
 cliente:{nombre:'Cliente',base:'/cliente',links:[
  {href:'/cliente',label:'Inicio'}, {href:'/cliente/negocios',label:'Negocios'},
  {href:'/cliente/catalogo',label:'Catálogo'}, {href:'/cliente/carrito',label:'Carrito'},
  {href:'/cliente/compras',label:'Mis compras'}, {href:'/cliente/direcciones',label:'Mis direcciones'},
  {href:'/cliente/valoraciones-productos',label:'Valorar productos'},
  {href:'/cliente/valoraciones-negocios',label:'Valorar negocios'}]},
 negocio:{nombre:'Negocio',base:'/panel-negocio',links:[
  {href:'/panel-negocio',label:'Resumen'},{href:'/panel-negocio/productos',label:'Mis productos'},
  {href:'/panel-negocio/ventas',label:'Mis ventas'},
  {href:'/panel-negocio/valoraciones',label:'Valoraciones recibidas'}]},
 admin:{nombre:'Administrador',base:'/administrador',links:[
  {href:'/administrador',label:'Resumen'}, {href:'/usuarios',label:'Usuarios'},
  {href:'/roles',label:'Roles'},{href:'/negocios',label:'Negocios'},
  {href:'/productos',label:'Productos (CRUD demo)'},{href:'/categorias',label:'Categorías'},
  {href:'/ventas',label:'Ventas'}, {href:'/detalles-venta',label:'Detalles de venta'},
  {href:'/valoraciones-productos',label:'Valoraciones de productos'},
  {href:'/valoraciones-negocios',label:'Valoraciones de negocios'},
  {href:'/direcciones',label:'Direcciones (protegidas)'}]}
};
