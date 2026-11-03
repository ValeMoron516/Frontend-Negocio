// Menú compartido. Agregar rutas aquí para reflejarlas en todo el frontend.
export const gruposNavegacion = [
  {
    nombre: "Catálogo",
    enlaces: [
      { nombre: "Inicio", ruta: "/" },
      { nombre: "Productos", ruta: "/productos" },
      { nombre: "Categorías", ruta: "/categorias" },
      { nombre: "Negocios", ruta: "/negocios" },
    ],
  },
  {
    nombre: "Operaciones",
    enlaces: [
      { nombre: "Ventas", ruta: "/ventas" },
      { nombre: "Detalles de venta", ruta: "/detalles-venta" },
      { nombre: "Direcciones", ruta: "/direcciones" },
    ],
  },
  {
    nombre: "Valoraciones",
    enlaces: [
      { nombre: "De productos", ruta: "/valoraciones-productos" },
      { nombre: "De negocios", ruta: "/valoraciones-negocios" },
    ],
  },
  {
    nombre: "Administración",
    enlaces: [
      { nombre: "Usuarios", ruta: "/usuarios" },
      { nombre: "Roles", ruta: "/roles" },
    ],
  },
];
