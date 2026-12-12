// =========================================================
// Código compartido por la landing y la tienda (INICIO)
// =========================================================
import { API_URL } from "./config.js";

export const $ = (selector) => document.querySelector(selector);

export const formatoPeso = new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "COP", maximumFractionDigits: 0,
});

export const ICONOS = { "Artesanías": "🧶", "Libros": "📚", "Mascotas": "🐾", "Despensa": "☕" };

// ---------- almacenamiento local (con try/catch: puede no estar disponible) ----------
function leer(clave, porDefecto) {
  try { return JSON.parse(localStorage.getItem(clave)) ?? porDefecto; } catch { return porDefecto; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin almacenamiento */ }
}

// ---------- carrito compartido entre páginas ----------
export function leerCarrito() { return leer("mqt-carrito", []); }

export function guardarCarrito(carrito) {
  guardar("mqt-carrito", carrito);
  actualizarContador(carrito);
}

export function actualizarContador(carrito = leerCarrito()) {
  const unidades = carrito.reduce((suma, linea) => suma + linea.cantidad, 0);
  $("#contador-carrito").textContent = unidades;
}

// ---------------------------------------------------------
// RETO 6 · Accesibilidad: tamaño de letra y alto contraste  (Paso 12)
// ---------------------------------------------------------
// TODO RETO 6: preferencias guardadas, aplicarPreferencias() y los botones A−, A+ y contraste

export function iniciarComun() {
  actualizarContador();
  $("#fuente").textContent = API_URL || "copia local (carpeta datos)";
}
