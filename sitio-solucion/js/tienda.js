// =========================================================
// Tienda: catálogo, filtros, carrito y pago (SOLUCIÓN)
// =========================================================
import { obtenerJSON, enviarPedido } from "./api.js";
import { $, formatoPeso, ICONOS, iniciarComun, leerCarrito, guardarCarrito } from "./comun.js";

iniciarComun();

let productos = [];             // datos que llegan de la API
let carrito = leerCarrito();    // [{ id, nombre, precio, cantidad }]
const filtros = { categoria: "", texto: "", orden: "relevancia" };

// ---------------------------------------------------------
// RETO 3 · Catálogo: de JSON a tarjetas
// ---------------------------------------------------------
function crearTarjeta(p) {
  const tarjeta = $("#tpl-producto").content.firstElementChild.cloneNode(true);
  tarjeta.dataset.categoria = p.categoria;
  tarjeta.querySelector(".icono").textContent = ICONOS[p.categoria] ?? "🎁";
  tarjeta.querySelector(".etiqueta").textContent = p.categoria;
  tarjeta.querySelector(".nombre").textContent = p.nombre;
  tarjeta.querySelector(".descripcion").textContent = p.descripcion;
  tarjeta.querySelector(".taller").textContent = `Hecho por: ${p.taller} · ${p.ciudad}`;
  tarjeta.querySelector(".poblacion").textContent = p.poblacion;
  tarjeta.querySelector(".precio").textContent = formatoPeso.format(p.precio);

  const stock = tarjeta.querySelector(".stock");
  const boton = tarjeta.querySelector(".btn-agregar");
  boton.dataset.id = p.id;
  if (p.stock === 0) {
    tarjeta.classList.add("agotado");
    stock.textContent = "Agotado";
    boton.disabled = true;
    boton.textContent = "Sin unidades";
  } else if (p.stock <= 5) {
    stock.classList.add("pocos");
    stock.textContent = `¡Últimas ${p.stock} unidades!`;
  } else {
    stock.textContent = `${p.stock} disponibles`;
  }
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
// RETO 4 · Filtros: categoría, búsqueda y orden
// ---------------------------------------------------------
function aplicarFiltros() {
  let lista = productos.filter((p) =>
    (filtros.categoria === "" || p.categoria === filtros.categoria) &&
    (filtros.texto === "" || `${p.nombre} ${p.descripcion} ${p.taller}`.toLowerCase().includes(filtros.texto))
  );
  if (filtros.orden === "menor") lista = lista.toSorted((a, b) => a.precio - b.precio);
  if (filtros.orden === "mayor") lista = lista.toSorted((a, b) => b.precio - a.precio);
  return lista;
}

function crearBotonesCategoria() {
  const categorias = ["", ...new Set(productos.map((p) => p.categoria))];
  const botones = categorias.map((categoria) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = categoria ? `${ICONOS[categoria] ?? ""} ${categoria}` : "Todas";
    boton.setAttribute("aria-pressed", categoria === filtros.categoria);
    boton.addEventListener("click", () => {
      filtros.categoria = categoria;
      document.querySelectorAll("#categorias button").forEach((b) => b.setAttribute("aria-pressed", b === boton));
      pintarCatalogo();
    });
    return boton;
  });
  $("#categorias").replaceChildren(...botones);
}

$("#buscar").addEventListener("input", (ev) => {
  filtros.texto = ev.target.value.trim().toLowerCase();
  pintarCatalogo();
});
$("#orden").addEventListener("change", (ev) => {
  filtros.orden = ev.target.value;
  pintarCatalogo();
});

// ---------------------------------------------------------
// RETO 5 · Carrito de compras
// ---------------------------------------------------------
function avisar(texto) {
  const aviso = $("#aviso");
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(avisar.temporizador);
  avisar.temporizador = setTimeout(() => aviso.classList.remove("visible"), 2200);
}

function agregar(id) {
  const producto = productos.find((p) => p.id === id);
  const linea = carrito.find((l) => l.id === id);
  if ((linea?.cantidad ?? 0) >= producto.stock) {
    avisar(`No hay más unidades de «${producto.nombre}»`);
    return;
  }
  if (linea) linea.cantidad += 1;
  else carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
  actualizarCarrito();
  avisar(`«${producto.nombre}» se agregó al carrito`);
}

function cambiarCantidad(id, diferencia) {
  const linea = carrito.find((l) => l.id === id);
  const producto = productos.find((p) => p.id === id);
  if (diferencia > 0 && producto && linea.cantidad >= producto.stock) return avisar("No hay más unidades disponibles");
  linea.cantidad += diferencia;
  if (linea.cantidad <= 0) carrito = carrito.filter((l) => l.id !== id);
  actualizarCarrito();
}

const totalCarrito = () => carrito.reduce((suma, l) => suma + l.precio * l.cantidad, 0);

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

// Delegación de eventos: un solo listener para todos los botones
$("#catalogo").addEventListener("click", (ev) => {
  const boton = ev.target.closest(".btn-agregar");
  if (boton) agregar(Number(boton.dataset.id));
});
$("#lista-carrito").addEventListener("click", (ev) => {
  const boton = ev.target.closest("button[data-accion]");
  if (!boton) return;
  const id = Number(boton.parentElement.dataset.id);
  const accion = boton.dataset.accion;
  if (accion === "sumar") cambiarCantidad(id, 1);
  if (accion === "restar") cambiarCantidad(id, -1);
  if (accion === "quitar") cambiarCantidad(id, -Infinity);
});

// ---------------------------------------------------------
// RETO 7 · Pago: validar y enviar el pedido con POST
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

formulario.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const errores = validarEnNavegador();
  mostrarErrores(errores);
  if (Object.keys(errores).length > 0) return;

  const datos = new FormData(formulario);
  const pedido = {
    cliente: { nombre: datos.get("nombre"), correo: datos.get("correo"), ciudad: datos.get("ciudad") },
    items: carrito.map(({ id, cantidad }) => ({ id, cantidad })),
  };
  const boton = $("#btn-confirmar");
  boton.disabled = true;
  boton.textContent = "Enviando…";
  try {
    const { estado, datos: respuesta } = await enviarPedido(pedido);
    if (estado === 201) {
      mensaje.className = "mensaje exito";
      mensaje.textContent = `${respuesta.mensaje} Código del pedido: ${respuesta.codigo}.`;
      boton.hidden = true;
      formulario.classList.add("enviado");
      $("#btn-cancelar").textContent = "Cerrar";
      carrito = [];
      actualizarCarrito();
      formulario.reset();
      productos = await obtenerJSON("/api/productos"); // existencias actualizadas
      pintarCatalogo();
    } else if (estado === 400) {
      mostrarErrores(respuesta.errores);
      mensaje.textContent = respuesta.errores?.items ?? respuesta.error;
    } else {
      mensaje.textContent = respuesta.error; // 404 o 409 (sin existencias)
    }
  } catch {
    mensaje.textContent = "No hay conexión con el servidor. Intente de nuevo.";
  } finally {
    boton.disabled = false;
    boton.textContent = "Confirmar compra";
  }
});
dialogo.addEventListener("close", () => { $("#btn-cancelar").textContent = "Cancelar"; });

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
