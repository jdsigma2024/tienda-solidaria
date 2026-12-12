// =========================================================
// Tienda: catálogo, filtros, carrito y pago (INICIO)
// Complete los RETOS en orden. Cada reto indica el Paso de la guía.
// =========================================================
import { obtenerJSON, enviarPedido } from "./api.js";
import { $, formatoPeso, ICONOS, iniciarComun, leerCarrito, guardarCarrito } from "./comun.js";

iniciarComun();

let productos = [];             // datos que llegan de la API
let carrito = leerCarrito();    // [{ id, nombre, precio, cantidad }]
const filtros = { categoria: "", texto: "", orden: "relevancia" };

// ---------------------------------------------------------
// RETO 3 · Catálogo: de JSON a tarjetas  (Paso 9)
// ---------------------------------------------------------
function crearTarjeta(p) {
  const tarjeta = $("#tpl-producto").content.firstElementChild.cloneNode(true);
  tarjeta.querySelector(".nombre").textContent = p.nombre; // ejemplo listo

  // TODO RETO 3: categoría (data-categoria, icono y etiqueta), descripción, taller,
  //              población, precio con formatoPeso y estado de existencias

  return tarjeta;
}

function pintarCatalogo() {
  const lista = aplicarFiltros();
  $("#catalogo").replaceChildren(...lista.map(crearTarjeta));
  $("#total-resultados").textContent = lista.length;
  const estado = $("#estado");
  estado.hidden = lista.length > 0;
  if (lista.length === 0) {
    estado.className = "estado";
    estado.textContent = "No hay productos con esos filtros.";
  }
}

// ---------------------------------------------------------
// RETO 4 · Filtros: categoría, búsqueda y orden  (Paso 10)
// ---------------------------------------------------------
function aplicarFiltros() {
  // TODO RETO 4: filtrar por filtros.categoria y filtros.texto, y ordenar por precio
  return productos;
}

function crearBotonesCategoria() {
  // TODO RETO 4: un botón por categoría (más «Todas») con aria-pressed
}

// TODO RETO 4: escuchar "input" en #buscar y "change" en #orden


// ---------------------------------------------------------
// RETO 5 · Carrito de compras  (Paso 11)
// ---------------------------------------------------------
function avisar(texto) {
  const aviso = $("#aviso");
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(avisar.temporizador);
  avisar.temporizador = setTimeout(() => aviso.classList.remove("visible"), 2200);
}

function agregar(id) {
  // TODO RETO 5: buscar el producto, revisar existencias, sumar al carrito y actualizarCarrito()
}

function cambiarCantidad(id, diferencia) {
  // TODO RETO 5: sumar o restar unidades; si llega a 0, quitar la línea
}

const totalCarrito = () => 0; // TODO RETO 5: usar reduce

function pintarCarrito() {
  const items = carrito.map((l) => {
    const li = document.createElement("li");
    const nombre = document.createElement("span");
    nombre.className = "linea-nombre";
    nombre.textContent = l.nombre;
    const subtotal = document.createElement("span");
    subtotal.className = "linea-subtotal";
    subtotal.textContent = formatoPeso.format(l.precio * l.cantidad);
    const controles = document.createElement("div");
    controles.className = "cantidad";
    controles.innerHTML = `
      <button type="button" data-accion="restar" aria-label="Quitar una unidad">−</button>
      <span>${l.cantidad}</span>
      <button type="button" data-accion="sumar" aria-label="Agregar una unidad">+</button>
      <button type="button" class="quitar" data-accion="quitar">Quitar</button>`; // solo números y texto fijo
    controles.dataset.id = l.id;
    li.append(nombre, subtotal, controles);
    return li;
  });
  $("#lista-carrito").replaceChildren(...items);
  $("#carrito-vacio").hidden = carrito.length > 0;
  $("#total-carrito").textContent = formatoPeso.format(totalCarrito());
  $("#btn-pagar").disabled = carrito.length === 0;
}

function actualizarCarrito() {
  guardarCarrito(carrito);
  pintarCarrito();
}

// TODO RETO 5: delegación de eventos en #catalogo (.btn-agregar) y en #lista-carrito


// ---------------------------------------------------------
// RETO 7 · Pago: validar y enviar el pedido con POST  (Paso 13)
// ---------------------------------------------------------
const dialogo = $("#dialogo-pago");
const formulario = $("#form-pago");
const mensaje = $("#mensaje-pago");

function mostrarErrores(errores = {}) {
  formulario.querySelectorAll("[data-error]").forEach((span) => {
    const campo = formulario.elements[span.dataset.error];
    span.textContent = errores[span.dataset.error] ?? "";
    campo.setAttribute("aria-invalid", Boolean(errores[span.dataset.error]));
  });
}

function validarEnNavegador() {
  const errores = {};
  const { nombre, correo, ciudad } = formulario.elements;
  if (!nombre.validity.valid) errores.nombre = "Escriba su nombre completo (mínimo 3 letras).";
  if (!correo.validity.valid) errores.correo = "Escriba un correo válido, por ejemplo ana@correo.co.";
  if (!ciudad.validity.valid) errores.ciudad = "Escriba la ciudad de entrega.";
  return errores;
}

$("#btn-pagar").addEventListener("click", () => {
  mensaje.textContent = "";
  mensaje.className = "mensaje";
  mostrarErrores();
  $("#total-pago").textContent = formatoPeso.format(totalCarrito());
  $("#btn-confirmar").hidden = false;
  formulario.classList.remove("enviado");
  dialogo.showModal();
});
$("#btn-cancelar").addEventListener("click", () => dialogo.close());
dialogo.addEventListener("close", () => { $("#btn-cancelar").textContent = "Cancelar"; });

formulario.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const errores = validarEnNavegador();
  mostrarErrores(errores);
  if (Object.keys(errores).length > 0) return;

  // TODO RETO 7: armar el pedido, llamar a enviarPedido() y atender 201, 400 y 409
});

// ---------------------------------------------------------
// Inicio: cargar productos con estados de carga y error
// ---------------------------------------------------------
async function iniciar() {
  const estado = $("#estado");
  estado.hidden = false;
  estado.className = "estado";
  estado.textContent = "Cargando productos…";
  try {
    productos = await obtenerJSON("/api/productos");
    crearBotonesCategoria();
    pintarCatalogo();
  } catch (error) {
    estado.classList.add("error");
    estado.textContent = `No se pudieron cargar los productos: ${error.message}.`;
    const reintentar = document.createElement("button");
    reintentar.textContent = "Reintentar";
    reintentar.addEventListener("click", iniciar);
    estado.append(reintentar);
  }
  pintarCarrito();
}

iniciar();
