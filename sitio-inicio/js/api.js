// =========================================================
// Comunicación con la API (INICIO)
// =========================================================
import { API_URL } from "./config.js";

// ---------------------------------------------------------
// RETO 1 · GET: pedir datos a la API con fetch
// ---------------------------------------------------------
export async function obtenerJSON(ruta) {
  if (!API_URL) return leerRespaldo(ruta); // modo sin internet
  // TODO RETO 1 (Paso 7): haga fetch a `${API_URL}${ruta}`, revise respuesta.ok
  //                       y devuelva respuesta.json()
  throw new Error("RETO 1 pendiente: complete obtenerJSON en js/api.js");
}

// ---------------------------------------------------------
// RETO 7 · POST: enviar el pedido a la API
// ---------------------------------------------------------
export async function enviarPedido(pedido) {
  if (!API_URL) return pedidoDePrueba(pedido); // modo sin internet
  // TODO RETO 7 (Paso 13): fetch con method "POST", cabecera Content-Type y body JSON.
  //                        Devuelva { estado: respuesta.status, datos }
  throw new Error("RETO 7 pendiente: complete enviarPedido en js/api.js");
}

// ---------------------------------------------------------
// Modo sin internet (ya está listo, no hay que modificarlo)
// ---------------------------------------------------------
async function leerRespaldo(ruta) {
  const url = new URL(ruta, location.href);
  const archivo = url.pathname.endsWith("/impacto") ? "datos/impacto.json" : "datos/productos.json";
  const respuesta = await fetch(archivo);
  if (!respuesta.ok) throw new Error(`no se encontró ${archivo}`);
  let datos = await respuesta.json();
  if (archivo.endsWith("productos.json")) {
    const id = url.pathname.match(/\/(\d+)$/);
    if (id) return datos.find((p) => p.id === Number(id[1]));
    if (url.searchParams.get("destacados") === "1") datos = datos.filter((p) => p.destacado);
  }
  return datos;
}

function pedidoDePrueba(pedido) {
  return {
    estado: 201,
    datos: {
      mensaje: `Modo sin API: el pedido de ${pedido.cliente.nombre} no se guardó en un servidor.`,
      codigo: "DEMO-" + Math.random().toString(16).slice(2, 8).toUpperCase(),
    },
  };
}
