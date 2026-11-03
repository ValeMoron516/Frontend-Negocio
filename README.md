# Frontend-Negocio

Base compartida del frontend de **NegocioApp**, desarrollada con **Astro**.

> Estado: **estructura inicial**. Los módulos tienen rutas y pantallas de presentación, pero no incluyen todavía operaciones CRUD, autenticación, autorizaciones ni conexiones activas con el backend (salvo un servicio preparado de productos que aún no se invoca).

## Iniciar

Requisitos: Node.js y npm compatibles con la versión de Astro especificada en `package.json`.

```bash
npm install
npm run dev
```

Abrir la dirección indicada por Astro (habitualmente `http://localhost:4321`).

Para comprobar la compilación:

```bash
npm run build
```

## Estructura

```text
src/
  components/
    Header.astro             Encabezado compartido
    Sidebar.astro            Menú de módulos
    ModulePage.astro         Plantilla inicial para módulos pendientes
  config/
    navigation.js            Lista de rutas visibles
  layouts/
    MainLayout.astro         Estructura general, header, sidebar y slot
  pages/
    index.astro              Inicio
    productos.astro          Productos (página original conservada)
    categorias.astro
    negocios.astro
    ventas.astro
    detalles-venta.astro
    direcciones.astro
    valoraciones-productos.astro
    valoraciones-negocios.astro
    usuarios.astro
    roles.astro
  services/
    api.js                   Ayudante para futuras consultas HTTP
    productos.js             Consulta de productos preparada, no utilizada
    ...                      Archivos de servicio pendientes por módulo
  styles/
    global.css               Estilos compartidos
```

Astro crea rutas a partir de archivos bajo `src/pages`. Por ejemplo, `src/pages/ventas.astro` corresponde a `/ventas`.

## Para el equipo

1. Cada persona trabaja en su propia rama `feature/nombre-modulo`.
2. Crear Pull Requests hacia `main`; no subir directo a `main` sin revisar.
3. Respetar los archivos compartidos (`MainLayout.astro`, `Header.astro`, `Sidebar.astro`, `global.css` y `navigation.js`). Coordinar antes de modificarlos para evitar conflictos de Git.
4. Desarrollar las páginas de cada módulo junto con sus componentes, y agregar las funciones a los servicios correspondientes.
5. Verificar endpoints y respuestas reales en Postman antes de integrar Spring Boot; no asumir las rutas o los campos.

## API

La variable `PUBLIC_API_URL` tiene como valor por defecto `http://localhost:8080/api/v1`. Se puede configurar localmente copiando `.env.example` a `.env`, sin subir secretos al repositorio.

El frontend por ahora **no consulta automáticamente el backend**. La disponibilidad de CORS, autenticación, permisos, paginación y validaciones deberá verificarse durante la integración real.

## Estado de los módulos

- Inicio: navegación funcional.
- Productos: pantalla inicial ya existente; servicio GET preparado pero no conectado.
- Otras pantallas: estructura navegable y texto de tarea pendiente.
- CRUD, login, reportes y otras funciones: **pendientes**.
