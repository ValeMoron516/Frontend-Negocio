import {
  listarProductos, listarTodasCategorias, obtenerProducto,
  crearProducto, actualizarProducto, eliminarProducto,
} from "../services/productos.js";

const moneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 });
const entero = new Intl.NumberFormat("es-AR");
const $ = (selector) => document.querySelector(selector);

function td(texto, clase = "") {
  const celda = document.createElement("td");
  if (clase) celda.className = clase;
  celda.textContent = texto == null || texto === "" ? "—" : String(texto);
  return celda;
}

function boton(texto, clase, accion, id) {
  const elemento = document.createElement("button");
  elemento.type = "button";
  elemento.className = `accion ${clase}`;
  elemento.textContent = texto;
  elemento.dataset.accion = accion;
  elemento.dataset.id = String(id);
  return elemento;
}

function celdaProducto(producto) {
  const celda = document.createElement("td");
  const nombre = document.createElement("div");
  nombre.className = "nombre-producto";
  nombre.textContent = producto.nombre ?? "Sin nombre";
  const descripcion = document.createElement("div");
  descripcion.className = "descripcion";
  descripcion.textContent = producto.descripcion || `ID ${producto.id}`;
  celda.append(nombre, descripcion);
  return celda;
}

function celdaStock(valor) {
  const celda = document.createElement("td");
  const badge = document.createElement("span");
  const stock = Number(valor) || 0;
  badge.className = `stock ${stock <= 0 ? "cero" : stock <= 5 ? "bajo" : ""}`;
  badge.textContent = stock <= 0 ? "Agotado" : `${entero.format(stock)} unidades`;
  celda.append(badge);
  return celda;
}

function pintarFilas(productos) {
  const cuerpo = $("#productos-body");
  cuerpo.replaceChildren();
  for (const producto of productos) {
    const fila = document.createElement("tr");
    fila.append(
      celdaProducto(producto),
      td(producto.nombreNegocio || `Negocio #${producto.negocioId ?? "?"}`),
      td(producto.nombreCategoria || (producto.categoriaId ? `Categoría #${producto.categoriaId}` : "Sin categoría")),
      td(moneda.format(Number(producto.precio) || 0), "precio"),
      celdaStock(producto.stock),
    );
    const acciones = document.createElement("td");
    const grupo = document.createElement("div");
    grupo.className = "acciones";
    grupo.append(
      boton("Editar", "", "editar", producto.id),
      boton("Eliminar", "peligro", "eliminar", producto.id),
    );
    acciones.append(grupo);
    fila.append(acciones);
    cuerpo.append(fila);
  }
}

function mostrarError(elemento, mensaje) {
  elemento.textContent = mensaje;
  elemento.hidden = false;
}

function limpiarEstado() {
  $("#alerta").hidden = true;
  $("#alerta").textContent = "";
  $("#mensaje-exito").hidden = true;
}

export function iniciarModuloProductos() {
  // Astro incluye este script únicamente en la página de Productos.
  if (!$("#modulo-productos")) return;

  const estado = { page: 1, limit: 20, filtros: {}, totalPages: 1, consulta: null, editando: null, categorias: [] };
  const modal = $("#dialogo-producto");
  const formulario = $("#form-producto");
  const campo = (nombre) => formulario.elements.namedItem(nombre);

  const obtenerFiltros = () => ({
    texto: $("#f-texto").value.trim(),
    categoria: $("#f-categoria").value,
    precioMin: $("#f-min").value,
    precioMax: $("#f-max").value,
  });

  async function cargarTabla({ preservarExito = false } = {}) {
    estado.consulta?.abort();
    const controller = new AbortController();
    estado.consulta = controller;
    if (!preservarExito) limpiarEstado();
    $("#cargando").hidden = false;
    $("#tabla-wrap").hidden = true;
    $("#vacio").hidden = true;
    $("#paginacion").hidden = true;
    $("#resumen").textContent = "Cargando productos…";

    try {
      const resultado = await listarProductos({
        page: estado.page, limit: estado.limit, ...estado.filtros, signal: controller.signal,
      });
      const productos = Array.isArray(resultado?.data) ? resultado.data : [];
      const meta = resultado?.meta || {};
      estado.totalPages = Math.max(1, Number(meta.totalPages) || 1);
      $("#resumen").textContent = `${entero.format(Number(meta.totalItems) || productos.length)} producto(s) encontrado(s)`;
      pintarFilas(productos);
      $("#tabla-wrap").hidden = productos.length === 0;
      $("#vacio").hidden = productos.length !== 0;
      $("#paginacion").hidden = false;
      $("#paginas-texto").textContent = `Página ${estado.page} de ${estado.totalPages}`;
      $("#btn-prev").disabled = estado.page <= 1;
      $("#btn-next").disabled = estado.page >= estado.totalPages;
    } catch (error) {
      if (error.name === "AbortError") return;
      $("#resumen").textContent = "No fue posible consultar productos";
      mostrarError($("#alerta"), error.message || "Error inesperado al cargar el catálogo.");
    } finally {
      if (estado.consulta === controller) $("#cargando").hidden = true;
    }
  }

  async function cargarCategorias() {
    try {
      const categorias = await listarTodasCategorias();
      estado.categorias = categorias;
      const selects = [$("#f-categoria"), campo("categoriaId")];
      for (const select of selects) {
        select.querySelectorAll("option:not(:first-child)").forEach((opcion) => opcion.remove());
        for (const categoria of categorias) {
          const opcion = document.createElement("option");
          opcion.value = String(categoria.id);
          opcion.textContent = categoria.nombre || `Categoría #${categoria.id}`;
          select.append(opcion);
        }
      }
    } catch {
      // El listado de productos funciona aunque el módulo de categorías no responda.
      // En el formulario de alta existe un campo para introducir el ID manualmente.
      $("#f-categoria").title = "No se pudieron cargar las categorías";
    }
  }

  function abrirFormulario(producto = null) {
    estado.editando = producto?.id ?? null;
    formulario.reset();
    $("#error-form").hidden = true;
    $("#dialogo-titulo").textContent = producto ? `Editar producto #${producto.id}` : "Nuevo producto";
    $("#btn-guardar").textContent = producto ? "Guardar cambios" : "Crear producto";
    $("#aviso-edicion").hidden = !producto;
    campo("negocioId").disabled = !!producto;
    if (producto) {
      campo("negocioId").value = producto.negocioId ?? "";
      campo("categoriaId").value = producto.categoriaId ?? "";
      // Si el ID no está entre las 100 categorías consultadas, usa el campo manual.
      if (producto.categoriaId && !campo("categoriaId").value) {
        campo("categoriaIdManual").value = producto.categoriaId;
      }
      campo("nombre").value = producto.nombre ?? "";
      campo("descripcion").value = producto.descripcion ?? "";
      campo("precio").value = producto.precio ?? "";
      campo("stock").value = producto.stock ?? "";
    }
    modal.showModal();
    campo("nombre").focus();
  }

  $("#btn-nuevo").addEventListener("click", () => abrirFormulario());
  $("#btn-cerrar").addEventListener("click", () => modal.close());
  $("#btn-cancelar").addEventListener("click", () => modal.close());

  $("#form-filtros").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const filtros = obtenerFiltros();
    const minimo = filtros.precioMin === "" ? null : Number(filtros.precioMin);
    const maximo = filtros.precioMax === "" ? null : Number(filtros.precioMax);
    if ((minimo !== null && minimo < 0) || (maximo !== null && maximo < 0) ||
       (minimo !== null && maximo !== null && minimo > maximo)) {
      limpiarEstado();
      mostrarError($("#alerta"), "Revisá el rango de precios: el mínimo no puede ser mayor al máximo ni contener valores negativos.");
      return;
    }
    estado.filtros = filtros;
    estado.page = 1;
    cargarTabla();
  });

  $("#btn-limpiar").addEventListener("click", () => {
    $("#form-filtros").reset();
    estado.filtros = {};
    estado.page = 1;
    cargarTabla();
  });
  $("#btn-recargar").addEventListener("click", () => cargarTabla());
  $("#f-limit").addEventListener("change", (evento) => {
    estado.limit = Number(evento.target.value);
    estado.page = 1;
    cargarTabla();
  });
  $("#btn-prev").addEventListener("click", () => {
    if (estado.page > 1) { estado.page--; cargarTabla(); }
  });
  $("#btn-next").addEventListener("click", () => {
    if (estado.page < estado.totalPages) { estado.page++; cargarTabla(); }
  });

  $("#productos-body").addEventListener("click", async (evento) => {
    const objetivo = evento.target.closest("button[data-accion]");
    if (!objetivo) return;
    const id = objetivo.dataset.id;
    objetivo.disabled = true;
    if (objetivo.dataset.accion === "editar") {
      limpiarEstado();
      try { abrirFormulario(await obtenerProducto(id)); }
      catch (error) { mostrarError($("#alerta"), error.message); }
    } else if (objetivo.dataset.accion === "eliminar") {
      const aceptado = window.confirm(`¿Eliminar el producto #${id}? Esta operación modifica la base de datos y no se puede deshacer.`);
      if (aceptado) {
        limpiarEstado();
        try {
          await eliminarProducto(id);
          // Si era el único en la última página, volver a la anterior.
          if ($( "#productos-body" ).children.length === 1 && estado.page > 1) estado.page--;
          await cargarTabla({ preservarExito: true });
          $("#mensaje-exito").textContent = `Producto #${id} eliminado correctamente.`;
          $("#mensaje-exito").hidden = false;
        } catch (error) { mostrarError($("#alerta"), error.message); }
      }
    }
    objetivo.disabled = false;
  });

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    $("#error-form").hidden = true;
    const categoriaId = Number(campo("categoriaIdManual").value || campo("categoriaId").value);
    const precio = Number(campo("precio").value);
    const stock = Number(campo("stock").value);
    const negocioId = Number(campo("negocioId").value);
    if (!Number.isInteger(categoriaId) || categoriaId < 1) {
      mostrarError($("#error-form"), "Elegí una categoría o escribí su ID válido.");
      return;
    }
    if (!Number.isFinite(precio) || precio < 0 || !Number.isInteger(stock) || stock < 0) {
      mostrarError($("#error-form"), "Precio y stock deben ser valores positivos o cero; el stock debe ser entero.");
      return;
    }
    const datos = {
      categoriaId,
      nombre: campo("nombre").value.trim(),
      descripcion: campo("descripcion").value.trim(),
      precio,
      stock,
    };
    if (!estado.editando) {
      if (!Number.isInteger(negocioId) || negocioId < 1) {
        mostrarError($("#error-form"), "Ingresá el ID de un negocio existente.");
        return;
      }
      datos.negocioId = negocioId;
    }
    const guardar = $("#btn-guardar");
    guardar.disabled = true;
    try {
      const idAnterior = estado.editando;
      const resultado = idAnterior ? await actualizarProducto(idAnterior, datos) : await crearProducto(datos);
      modal.close();
      estado.page = idAnterior ? estado.page : 1;
      await cargarTabla({ preservarExito: true });
      $("#mensaje-exito").textContent = `Producto #${resultado?.id ?? idAnterior ?? "nuevo"} ${idAnterior ? "actualizado" : "creado"} correctamente.`;
      $("#mensaje-exito").hidden = false;
    } catch (error) {
      mostrarError($("#error-form"), error.message || "No se pudo guardar el producto.");
    } finally { guardar.disabled = false; }
  });

  cargarCategorias();
  cargarTabla();
}
