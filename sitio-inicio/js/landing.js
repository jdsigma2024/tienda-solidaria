// =========================================================
// Landing page (INICIO)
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
  // TODO RETO 2 (Paso 8): pida "/api/impacto" y anime cada elemento [data-dato]
}

// ---------------------------------------------------------
// RETO 2 · Productos destacados
// ---------------------------------------------------------
async function cargarDestacados() {
  // TODO RETO 2 (Paso 8): pida "/api/productos?destacados=1" y clone #tpl-destacado
}

cargarImpacto();
cargarDestacados();
