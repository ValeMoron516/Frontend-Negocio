// Consultas GET documentadas en los controladores de NegocioApp.
// Estas pantallas NO sustituyen autenticación ni autorización en Spring Boot.
export const modulosAdmin = {
  negocios: {
    titulo: 'Negocios registrados', subtitulo: 'Explorá comercios y sus propietarios por identificador.',
    seccion: 'Administración / Comercios', api: '/negocio/buscarPorNombre?nombre=',
    detalle: '/negocio/', tipo: 'lista', filtro: 'nombre',
    filtroEtiqueta: 'Buscar por nombre', filtroPlaceholder: 'Ej.: TecnoGanga',
    columnas: [ ['id','ID'],['nombre','Negocio'],['usuarioId','Propietario (ID)'],['descripcion','Descripción'] ],
    detalleLabel: 'ID del negocio', detalleAyuda:'Consultá la ficha de un comercio sin modificarla.',
  },
  categorias: {
    titulo:'Categorías del catálogo', subtitulo:'Revisá las categorías disponibles para clasificar productos.',
    seccion:'Administración / Catálogo', api:'/categorias', detalle:'/categorias/', tipo:'paginada',
    columnas:[['id','ID'],['nombre','Categoría'],['descripcion','Descripción']],
    detalleLabel:'ID de categoría', detalleAyuda:'Consultá una categoría por su identificador.',
  },
  ventas: {
    titulo:'Ventas registradas', subtitulo:'Consultá las operaciones de venta sin cambiar su estado.',
    seccion:'Administración / Operaciones', api:'/ventas', detalle:'/ventas/', tipo:'lista', filtro:'negocioId',
    filtroEtiqueta:'Filtrar por ID del negocio', filtroPlaceholder:'Ej.: 1',
    columnas:[['id','ID'],['negocioId','Negocio (ID)'],['fechaVenta','Fecha'],['estado','Estado'],['total','Total ($)']],
    detalleLabel:'ID de la venta', detalleAyuda:'Muestra la venta y su resumen de productos (sin direcciones ni datos de contacto).',
  },
  'detalles-venta': {
    titulo:'Detalles de venta', subtitulo:'Revisá los renglones que componen las ventas registradas.',
    seccion:'Administración / Operaciones', api:'/detalles-ventas', detalle:'/detalles-ventas/detalle-venta/', tipo:'lista', filtro:'ventaId',
    filtroEtiqueta:'Filtrar por ID de venta', filtroPlaceholder:'Ej.: 1',
    columnas:[['id','ID'],['ventaId','Venta (ID)'],['nombreProducto','Producto'],['cantidad','Cantidad'],['precioUnitario','Precio unitario ($)']],
    detalleLabel:'ID del detalle', detalleAyuda:'Consultá el detalle de un renglón de venta.',
  },
  'valoraciones-productos': {
    titulo:'Valoraciones de productos', subtitulo:'Consultá las opiniones registradas sobre los productos.',
    seccion:'Administración / Calidad', api:'/valoraciones', tipo:'lista', filtro:'productoId', queryFilter:'productoId',
    filtroEtiqueta:'ID de producto', filtroPlaceholder:'Ej.: 1',
    columnas:[['id','ID'],['productoId','Producto (ID)'],['estrellas','Estrellas'],['comentario','Comentario'],['fecha','Fecha']],
    detalleLabel:'', detalleAyuda:'El backend no dispone de un GET individual de valoraciones de productos.',
  },
  'valoraciones-negocios': {
    titulo:'Valoraciones de negocios', subtitulo:'Consultá las reseñas sobre los comercios.',
    seccion:'Administración / Calidad', api:'/valoraciones-negocio/valoraciones-negocios',
    detalle:'/valoraciones-negocio/valoraciones-negocios/', tipo:'lista', filtro:'negocioId',
    filtroEtiqueta:'Filtrar por ID del negocio', filtroPlaceholder:'Ej.: 1',
    columnas:[['id','ID'],['negocioId','Negocio (ID)'],['estrellas','Estrellas'],['comentario','Comentario'],['fecha','Fecha']],
    detalleLabel:'ID de valoración', detalleAyuda:'Consultá una valoración individual.',
  },
};
