/*
 * API Tienda Solidaria «Manos que Tejen»
 * ======================================
 * Backend de ejemplo para la Unidad 3 de Ingeniería Web I (UNIMINUTO).
 * La fundación, los talleres y las cifras son FICTICIOS, creados para la clase.
 * Node.js 22.13 o superior, sin dependencias: usa node:http y node:sqlite.
 *
 *   node server.js            ->  http://127.0.0.1:3000
 *
 * Endpoints
 *   GET  /api/salud
 *   GET  /api/impacto
 *   GET  /api/categorias
 *   GET  /api/productos?categoria=Libros&q=texto&destacados=1
 *   GET  /api/productos/:id
 *   POST /api/pedidos     { "cliente": { "nombre", "correo", "ciudad" }, "items": [{ "id", "cantidad" }] }
 *
 * Cualquier GET acepta ?demora=1500 (milisegundos, máximo 3000) para simular una red lenta.
 */
const http = require('node:http');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PUERTO = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const ORIGENES = process.env.TIENDA_CORS || '*'; // en producción: la dirección exacta del sitio
const db = new DatabaseSync(process.env.TIENDA_BD || path.join(__dirname, 'tienda.db'));

// ------------------------------------------------------------------ datos de ejemplo
function iniciarBD() {
  db.exec(`
    DROP TABLE IF EXISTS detalle_pedido; DROP TABLE IF EXISTS pedidos; DROP TABLE IF EXISTS productos;
    CREATE TABLE productos (
      id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, categoria TEXT NOT NULL, descripcion TEXT,
      precio INTEGER NOT NULL, stock INTEGER NOT NULL, taller TEXT NOT NULL, ciudad TEXT NOT NULL,
      poblacion TEXT NOT NULL, destacado INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE pedidos (
      id INTEGER PRIMARY KEY, codigo TEXT UNIQUE NOT NULL, nombre TEXT NOT NULL, correo TEXT NOT NULL,
      ciudad TEXT NOT NULL, total INTEGER NOT NULL, creado TEXT NOT NULL);
    CREATE TABLE detalle_pedido (
      pedido_id INTEGER NOT NULL REFERENCES pedidos(id), producto_id INTEGER NOT NULL REFERENCES productos(id),
      cantidad INTEGER NOT NULL, precio INTEGER NOT NULL);
  `);
  const ins = db.prepare(`INSERT INTO productos (nombre, categoria, descripcion, precio, stock, taller, ciudad, poblacion, destacado)
                          VALUES (?,?,?,?,?,?,?,?,?)`);
  [
    ['Mochila tejida en hilo', 'Artesanías', 'Tejida a mano en 12 horas de trabajo, con figuras de la tradición boyacense.', 85000, 8, 'Taller Manos de Plata', 'Duitama', 'Adultos mayores', 1],
    ['Posavasos en fique (x4)', 'Artesanías', 'Fibra natural de fique trenzada; resistentes al calor.', 32000, 20, 'Taller Sentidos', 'Bogotá', 'Personas con discapacidad visual', 0],
    ['Cojín bordado «Flores del Valle»', 'Artesanías', 'Bordado a mano con hilos de algodón. Funda lavable de 40 x 40 cm.', 58000, 5, 'Taller Abuelas que Bordan', 'Cali', 'Adultos mayores', 0],
    ['Llavero en tagua', 'Artesanías', 'Tallado en tagua, la «semilla marfil» del Pacífico colombiano.', 15000, 40, 'Taller Inclusión Productiva', 'Armenia', 'Personas con discapacidad cognitiva', 0],
    ['Cuentos para leer con las manos', 'Libros', 'Cinco cuentos en braille con ilustraciones en relieve, para niños con y sin discapacidad visual.', 45000, 6, 'Taller Sentidos', 'Bogotá', 'Personas con discapacidad visual', 1],
    ['Lote de 3 novelas donadas', 'Libros', 'Libros usados en buen estado, revisados y forrados por voluntarios.', 30000, 12, 'Biblioteca Solidaria', 'Medellín', 'Adultos mayores', 0],
    ['Audiolibro «Leyendas de Colombia» (USB)', 'Libros', 'La Madremonte, el Mohán y otras leyendas narradas por abuelos y abuelas.', 25000, 15, 'Taller Voces de Experiencia', 'Bogotá', 'Adultos mayores', 0],
    ['Cuaderno en papel reciclado', 'Libros', 'Hojas de papel reciclado hecho a mano, pasta en cartón y costura japonesa.', 18000, 25, 'Taller Inclusión Productiva', 'Armenia', 'Personas con discapacidad cognitiva', 0],
    ['Collar tejido para perro', 'Mascotas', 'Tejido en hilo resistente con hebilla metálica. Tallas S, M y L.', 22000, 18, 'Taller Manos de Plata', 'Duitama', 'Adultos mayores', 0],
    ['Cama para gato en tela reciclada', 'Mascotas', 'Acolchada y lavable. El 20 % de la venta va a un refugio de animales aliado.', 75000, 3, 'Taller Abuelas que Bordan', 'Cali', 'Adultos mayores', 1],
    ['Galletas naturales para perro (300 g)', 'Mascotas', 'Horneadas con avena, zanahoria y plátano. Sin colorantes.', 16000, 30, 'Taller Sabores Incluyentes', 'Bogotá', 'Personas con discapacidad cognitiva', 0],
    ['Placa de identificación grabada', 'Mascotas', 'Placa en aluminio grabada con el nombre y el teléfono de su mascota.', 20000, 0, 'Taller Inclusión Productiva', 'Armenia', 'Personas con discapacidad física', 0],
    ['Café de origen Huila (500 g)', 'Despensa', 'Café especial tostado medio, cultivado por una asociación de caficultores con discapacidad.', 32000, 22, 'Asociación Café con Sentido', 'Pitalito', 'Personas con discapacidad física', 0],
    ['Panela orgánica (1 kg)', 'Despensa', 'Panela de trapiche sin químicos, en bloques pequeños.', 9000, 50, 'Taller Sabores Incluyentes', 'Bogotá', 'Personas con discapacidad cognitiva', 0],
    ['Mermelada de uchuva', 'Despensa', 'Receta de la abuela: uchuva, panela y limón. Frasco de 250 g.', 14000, 2, 'Taller Abuelas que Bordan', 'Cali', 'Adultos mayores', 0],
    ['Chocolate de mesa santandereano', 'Despensa', 'Cacao de Santander molido en piedra, con o sin clavos y canela.', 12000, 14, 'Taller Sabores Incluyentes', 'Bogotá', 'Personas con discapacidad cognitiva', 0],
  ].forEach((p) => ins.run(...p));
}

// ------------------------------------------------------------------ utilidades
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function responder(res, codigo, datos) {
  res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(datos, null, 2));
}

function leerJSON(req) {
  return new Promise((resolve, reject) => {
    let cuerpo = '';
    req.on('data', (trozo) => {
      cuerpo += trozo;
      if (cuerpo.length > 10_000) { reject(new Error('Cuerpo demasiado grande')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(cuerpo ? JSON.parse(cuerpo) : {}); } catch { reject(new Error('JSON inválido')); }
    });
  });
}

const aProducto = (p) => ({ ...p, destacado: Boolean(p.destacado) });

function validarPedido(d) {
  const errores = {};
  const c = d.cliente ?? {};
  const nombre = String(c.nombre ?? '').trim();
  const correo = String(c.correo ?? '').trim().toLowerCase();
  const ciudad = String(c.ciudad ?? '').trim();
  if (nombre.length < 3 || nombre.length > 80) errores.nombre = 'Escriba su nombre completo (3 a 80 caracteres).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) errores.correo = 'Escriba un correo válido.';
  if (ciudad.length < 3 || ciudad.length > 60) errores.ciudad = 'Escriba la ciudad de entrega.';
  const items = Array.isArray(d.items) ? d.items : [];
  if (items.length === 0 || items.length > 30) errores.items = 'El carrito está vacío.';
  else if (!items.every((i) => Number.isInteger(i.id) && Number.isInteger(i.cantidad) && i.cantidad >= 1 && i.cantidad <= 20)) {
    errores.items = 'Cada producto debe tener un id y una cantidad entre 1 y 20.';
  }
  return { errores, datos: { nombre, correo, ciudad, items } };
}

const PAGINA_INICIO = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>API Tienda Solidaria</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 16px;color:#1c2333}
code{background:#fff1e6;padding:2px 6px;border-radius:4px}li{margin:6px 0}</style></head><body>
<h1>API Tienda Solidaria «Manos que Tejen»</h1><p>Backend de ejemplo para la Unidad 3 de Ingeniería Web I. Datos ficticios.</p><ul>
<li><a href="/api/impacto"><code>GET /api/impacto</code></a></li>
<li><a href="/api/categorias"><code>GET /api/categorias</code></a></li>
<li><a href="/api/productos"><code>GET /api/productos</code></a> · filtros: <code>?categoria=Libros</code> <code>?q=café</code> <code>?destacados=1</code></li>
<li><a href="/api/productos/1"><code>GET /api/productos/1</code></a></li>
<li><code>POST /api/pedidos</code> con JSON <code>{"cliente":{"nombre","correo","ciudad"},"items":[{"id","cantidad"}]}</code></li>
<li>Simular red lenta: <a href="/api/productos?demora=2000"><code>?demora=2000</code></a></li></ul></body></html>`;

// ------------------------------------------------------------------ rutas
async function atender(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const ruta = url.pathname.replace(/\/+$/, '') || '/';
  res.setHeader('Access-Control-Allow-Origin', ORIGENES);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); } // preflight de CORS

  if (req.method === 'GET') {
    const demora = Math.min(Math.max(Number(url.searchParams.get('demora')) || 0, 0), 3000);
    if (demora) await sleep(demora);
  }

  if (req.method === 'GET' && ruta === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(PAGINA_INICIO);
  }
  if (req.method === 'GET' && ruta === '/api/salud') return responder(res, 200, { estado: 'ok' });

  if (req.method === 'GET' && ruta === '/api/impacto') {
    const { talleres } = db.prepare('SELECT COUNT(DISTINCT taller) AS talleres FROM productos').get();
    const { ciudades } = db.prepare('SELECT COUNT(DISTINCT ciudad) AS ciudades FROM productos').get();
    const { vendidos } = db.prepare('SELECT COALESCE(SUM(cantidad), 0) AS vendidos FROM detalle_pedido').get();
    return responder(res, 200, {
      talleres, ciudades,
      artesanos: 128,                          // cifra ficticia para la clase
      productos_vendidos: 3540 + vendidos,     // base ficticia + ventas de esta API
      porcentaje_para_artesanos: 70,
    });
  }

  if (req.method === 'GET' && ruta === '/api/categorias') {
    const filas = db.prepare('SELECT categoria AS nombre, COUNT(*) AS productos FROM productos GROUP BY categoria ORDER BY categoria').all();
    return responder(res, 200, filas);
  }

  if (req.method === 'GET' && ruta === '/api/productos') {
    const condiciones = [];
    const valores = [];
    const categoria = url.searchParams.get('categoria');
    const q = (url.searchParams.get('q') || '').trim().slice(0, 60);
    if (categoria) { condiciones.push('categoria = ?'); valores.push(categoria); }
    if (q) { condiciones.push('(nombre LIKE ? OR descripcion LIKE ?)'); valores.push(`%${q}%`, `%${q}%`); }
    if (url.searchParams.get('destacados') === '1') condiciones.push('destacado = 1');
    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    const filas = db.prepare(`SELECT * FROM productos ${where} ORDER BY id`).all(...valores);
    return responder(res, 200, filas.map(aProducto));
  }

  const m = ruta.match(/^\/api\/productos\/(\d+)$/);
  if (req.method === 'GET' && m) {
    const p = db.prepare('SELECT * FROM productos WHERE id = ?').get(Number(m[1]));
    return p ? responder(res, 200, aProducto(p)) : responder(res, 404, { error: 'El producto no existe' });
  }

  if (req.method === 'POST' && ruta === '/api/pedidos') {
    let cuerpo;
    try { cuerpo = await leerJSON(req); } catch (e) { return responder(res, 400, { error: e.message }); }
    const { errores, datos } = validarPedido(cuerpo);
    if (Object.keys(errores).length) return responder(res, 400, { error: 'Revise los datos del pedido', errores });

    // Revisar existencias de todo el carrito antes de guardar nada
    let total = 0;
    const lineas = [];
    for (const item of datos.items) {
      const p = db.prepare('SELECT * FROM productos WHERE id = ?').get(item.id);
      if (!p) return responder(res, 404, { error: `El producto ${item.id} no existe` });
      if (p.stock < item.cantidad) {
        return responder(res, 409, { error: `Solo quedan ${p.stock} unidades de «${p.nombre}»`, producto_id: p.id, stock: p.stock });
      }
      total += p.precio * item.cantidad;
      lineas.push({ p, cantidad: item.cantidad });
    }

    const codigo = 'MQT-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    db.exec('BEGIN');
    try {
      const r = db.prepare("INSERT INTO pedidos (codigo, nombre, correo, ciudad, total, creado) VALUES (?,?,?,?,?, datetime('now'))")
        .run(codigo, datos.nombre, datos.correo, datos.ciudad, total);
      for (const { p, cantidad } of lineas) {
        db.prepare('INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio) VALUES (?,?,?,?)').run(r.lastInsertRowid, p.id, cantidad, p.precio);
        db.prepare('UPDATE productos SET stock = stock - ? WHERE id = ?').run(cantidad, p.id);
      }
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    return responder(res, 201, {
      mensaje: `¡Gracias, ${datos.nombre}! Su compra apoya a ${new Set(lineas.map((l) => l.p.taller)).size} taller(es).`,
      codigo, total,
    });
  }

  return responder(res, 404, { error: 'Ruta no encontrada' });
}

iniciarBD();
http.createServer((req, res) => {
  atender(req, res).catch((err) => {
    console.error(err);
    responder(res, 500, { error: 'Error interno del servidor' });
  });
}).listen(PUERTO, HOST, () => console.log(`API Tienda Solidaria en http://${HOST}:${PUERTO}`));
