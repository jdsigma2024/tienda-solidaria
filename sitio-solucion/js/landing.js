// =========================================================
// Landing page (SOLUCIÓN)
// =========================================================
import { obtenerJSON } from "./api.js";
import { $, formatoPeso, ICONOS, iniciarComun } from "./comun.js";

iniciarComun();

// ---------------------------------------------------------
// RETO 2 · Cifras de impacto con animación
// ---------------------------------------------------------
function animarNumero(elemento, destino, duracion = 1200) {
  const inicio = performance.now();
  function paso(ahora) {
    const avance = Math.min((ahora - inicio) / duracion, 1);
    elemento.textContent = Math.round(destino * avance).toLocaleString("es-CO");
    if (avance < 1) requestAnimationFrame(paso);
  }
  requestAnimationFrame(paso);
}

async function cargarImpacto() {
  try {
    const impacto = await obtenerJSON("/api/impacto");
    document.querySelectorAll("[data-dato]").forEach((el) => {
      animarNumero(el, impacto[el.dataset.dato]);
    });
    $("#porcentaje").textContent = impacto.porcentaje_para_artesanos;
  } catch (error) {
    $("#impacto-estado").textContent = `No se pudieron cargar las cifras (${error.message}).`;
  }
}

// ---------------------------------------------------------
// RETO 2 · Productos destacados
// ---------------------------------------------------------
async function cargarDestacados() {
  const estado = $("#destacados-estado");
  try {
    const productos = await obtenerJSON("/api/productos?destacados=1");
    const plantilla = $("#tpl-destacado");
    const tarjetas = productos.map((p) => {
      const tarjeta = plantilla.content.firstElementChild.cloneNode(true);
      tarjeta.dataset.categoria = p.categoria;
      tarjeta.querySelector(".icono").textContent = ICONOS[p.categoria] ?? "🎁";
      tarjeta.querySelector(".nombre").textContent = p.nombre;
      tarjeta.querySelector(".taller").textContent = `${p.taller} · ${p.ciudad}`;
      tarjeta.querySelector(".precio").textContent = formatoPeso.format(p.precio);
      return tarjeta;
    });
    $("#lista-destacados").replaceChildren(...tarjetas);
    estado.hidden = true;
  } catch (error) {
    estado.textContent = `No se pudieron cargar los productos (${error.message}).`;
  }
}

cargarImpacto();
cargarDestacados();
