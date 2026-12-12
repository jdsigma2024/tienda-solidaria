// =========================================================
// Código compartido por la landing y la tienda (SOLUCIÓN)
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
// RETO 6 · Accesibilidad: tamaño de letra y alto contraste
//          (se recuerdan entre páginas con localStorage)
// ---------------------------------------------------------
const raiz = document.documentElement;
let preferencias = leer("mqt-preferencias", { tamano: 16, contraste: false });

function aplicarPreferencias() {
  raiz.style.setProperty("--tam-base", `${preferencias.tamano}px`);
  document.body.classList.toggle("alto-contraste", preferencias.contraste);
  $("#btn-contraste").setAttribute("aria-pressed", preferencias.contraste);
  guardar("mqt-preferencias", preferencias);
}

export function iniciarComun() {
  $("#btn-mas").addEventListener("click", () => {
    preferencias.tamano = Math.min(22, preferencias.tamano + 2);
    aplicarPreferencias();
  });
  $("#btn-menos").addEventListener("click", () => {
    preferencias.tamano = Math.max(12, preferencias.tamano - 2);
    aplicarPreferencias();
  });
  $("#btn-contraste").addEventListener("click", () => {
    preferencias.contraste = !preferencias.contraste;
    aplicarPreferencias();
  });
  aplicarPreferencias();
  actualizarContador();
  $("#fuente").textContent = API_URL || "copia local (carpeta datos)";
}
