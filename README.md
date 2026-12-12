# 🧶 Manos que Tejen · Tienda solidaria
# Uniminuto - Ingeniería Web I
# Docente: José Sánchez

Ejemplo de **landing page + tienda virtual** que consume una API REST, para la Unidad 3 de
**Ingeniería Web I (UNIMINUTO)**. La tienda vende productos hechos por **adultos mayores y
personas con discapacidad** en talleres productivos de Colombia: artesanías, libros (en braille,
audiolibros y libros donados), accesorios para mascotas y productos de despensa.

> La fundación «Manos que Tejen», sus talleres y sus cifras son **ficticios**: se crearon para la clase.

## Contenido

```
tienda-solidaria/
├── api/                  API REST en Node.js 22 (sin dependencias: node:http + node:sqlite)
│   └── server.js
├── sitio-inicio/         Carpeta de trabajo del estudiante (con TODO por reto)
├── sitio-solucion/       Versión terminada para comparar
│   ├── index.html        Landing page
│   ├── tienda.html       Catálogo, filtros, carrito y pago
│   ├── css/estilos.css   Un solo archivo de estilos con variables CSS
│   ├── js/config.js      De dónde salen los datos (API de Render, API local o copia local)
│   ├── js/api.js         fetch: GET y POST
│   ├── js/comun.js       Accesibilidad, formato de pesos y carrito en localStorage
│   ├── js/landing.js     Cifras de impacto y productos destacados
│   ├── js/tienda.js      Catálogo, filtros, carrito y pago
│   └── datos/            Copia de la API para trabajar sin internet
├── docs/                 Los diagramas del README exportados como imagen (PNG)
└── render.yaml           Despliegue de la API y del sitio en Render
```

## Cómo ejecutarlo

1. **API** (opcional si usa la de Render):
   ```bash
   cd api
   node server.js          # http://127.0.0.1:3000
   ```
2. **Sitio**: abra `sitio-inicio` (o `sitio-solucion`) en VS Code → clic derecho sobre
   `index.html` → **Open with Live Server**. Los módulos de JavaScript no funcionan con doble clic.
3. En `js/config.js` deje activa una sola fuente de datos.

## Arquitectura de la solución

> Si su editor no muestra los diagramas Mermaid, abra las imágenes de la carpeta `docs/`
> o instale en VS Code la extensión «Markdown Preview Mermaid Support».

```mermaid
flowchart TB
    subgraph Navegador["Navegador del usuario"]
        direction LR
        L["index.html<br/>Landing"] --> JS
        T["tienda.html<br/>Tienda"] --> JS
        JS["Módulos JS<br/>api.js · comun.js<br/>landing.js · tienda.js"] <--> LS[("localStorage<br/>carrito y preferencias")]
    end
    subgraph Servidor["API REST · Render"]
        direction LR
        API["server.js<br/>Node.js 22"] <--> DB[("SQLite<br/>productos y pedidos")]
    end
    R[["datos/*.json<br/>copia sin internet"]]
    JS <-- "fetch GET / POST<br/>respuesta JSON + CORS" --> API
    JS -. "si API_URL está vacío" .-> R
```

## Flujo de la landing page

```mermaid
flowchart TD
    A([Usuario abre index.html]) --> B[iniciarComun: preferencias de accesibilidad y contador del carrito]
    B --> C[GET /api/impacto]
    B --> D["GET /api/productos?destacados=1"]
    C --> E{¿respuesta.ok?}
    E -- Sí --> F[Animar cada cifra con requestAnimationFrame]
    E -- No --> G[Mostrar «No se pudieron cargar las cifras»]
    D --> H{¿respuesta.ok?}
    H -- Sí --> I[Clonar la plantilla por cada producto destacado]
    H -- No --> J[Mostrar mensaje de error]
    F --> K([Landing completa])
    I --> K
```

## Flujo de compra en la tienda

```mermaid
flowchart TD
    A([Usuario abre tienda.html]) --> B[Mostrar «Cargando productos…»]
    B --> C[GET /api/productos]
    C --> D{¿Llegaron los datos?}
    D -- No --> E[Mensaje de error + botón Reintentar] --> C
    D -- Sí --> F[Crear botones de categoría y pintar tarjetas]
    F --> G[/Usuario filtra por categoría, texto u orden/]
    G --> F
    F --> H[/Clic en «Agregar al carrito»/]
    H --> I{¿Quedan existencias?}
    I -- No --> J[Aviso: no hay más unidades]
    I -- Sí --> K[Actualizar carrito, total y localStorage]
    K --> L[/Clic en «Finalizar compra»/]
    L --> M[Ventana con nombre, correo y ciudad]
    M --> N{¿Datos válidos en el navegador?}
    N -- No --> O[Marcar campos con aria-invalid y mensaje] --> M
    N -- Sí --> P[POST /api/pedidos]
    P --> Q{Código de respuesta}
    Q -- 201 --> R[Mostrar código del pedido, vaciar carrito y recargar existencias]
    Q -- 400 --> S[Mostrar errores del servidor por campo] --> M
    Q -- 409 --> T[«Solo quedan N unidades»] --> M
    Q -- Sin conexión --> U[«No hay conexión con el servidor»] --> M
    R --> V([Fin])
```

## Secuencia del pedido (POST)

```mermaid
sequenceDiagram
    actor U as Usuario
    participant T as tienda.js
    participant A as api.js
    participant S as API (server.js)
    participant B as SQLite
    U->>T: Confirmar compra
    T->>T: validarEnNavegador()
    T->>A: enviarPedido({ cliente, items })
    A->>S: POST /api/pedidos (JSON)
    S->>S: validarPedido()
    alt datos inválidos
        S-->>A: 400 { errores }
    else sin existencias
        S->>B: SELECT stock
        S-->>A: 409 { error }
    else todo bien
        S->>B: BEGIN · INSERT pedido · UPDATE stock · COMMIT
        S-->>A: 201 { codigo, total, mensaje }
    end
    A-->>T: { estado, datos }
    T-->>U: Mensaje en pantalla
```

## Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/salud` | Estado del servicio |
| GET | `/api/impacto` | Cifras para la landing (talleres, ciudades, artesanos, vendidos) |
| GET | `/api/categorias` | Categorías con su número de productos |
| GET | `/api/productos` | Catálogo. Filtros: `?categoria=Libros`, `?q=café`, `?destacados=1` |
| GET | `/api/productos/:id` | Un producto |
| POST | `/api/pedidos` | Crea un pedido y descuenta existencias |

Todos los GET aceptan `?demora=2000` para simular una red lenta.

```bash
curl -X POST http://127.0.0.1:3000/api/pedidos \
  -H "Content-Type: application/json" \
  -d '{"cliente":{"nombre":"Ana Rojas","correo":"ana@correo.co","ciudad":"Bogotá"},"items":[{"id":13,"cantidad":2}]}'
```

| Respuesta | Cuándo |
|---|---|
| `201 Created` | Pedido guardado: `{ codigo, total, mensaje }` |
| `400 Bad Request` | Datos inválidos: `{ error, errores: { campo: mensaje } }` |
| `404 Not Found` | Un producto del carrito no existe |
| `409 Conflict` | No hay existencias suficientes |

## Retos de la actividad

| Nivel | Paso | Qué se hace |
|---|---|---|
| CSS | 1 a 4 | Paleta con variables, color por categoría, estados `.pocos` y `.agotado`, modo alto contraste |
| HTML | 5 y 6 | Barra de accesibilidad y plantilla del producto |
| JS · Reto 1 | 7 | `obtenerJSON()` con `fetch` y `async/await` |
| JS · Reto 2 | 8 | Cifras animadas y destacados en la landing |
| JS · Reto 3 | 9 | Tarjetas del catálogo con `<template>` y `textContent` |
| JS · Reto 4 | 10 | Filtros por categoría, texto y orden (`filter`, `toSorted`) |
| JS · Reto 5 | 11 | Carrito con `reduce` y `localStorage` |
| JS · Reto 6 | 12 | Tamaño de letra y alto contraste recordados entre páginas |
| JS · Reto 7 | 13 | Pago con `POST`, validación y manejo de 201, 400 y 409 |

## Despliegue

**API en Render:** New → Web Service → carpeta `api` · Start Command `node server.js` ·
variables `HOST=0.0.0.0` y `NODE_VERSION=22.22.0`. También puede usar `render.yaml` (New → Blueprint).

**Sitio:** GitHub Pages, Vercel o Render (Static Site) con la carpeta del sitio como raíz.
Después cambie `API_URL` en `js/config.js` por la dirección de su API.

**CORS:** mientras se desarrolla, la API acepta cualquier origen. Ya publicada, configure
`TIENDA_CORS` con el origen exacto del sitio (por ejemplo `https://usuario.github.io`).
Si los estudiantes trabajan con Live Server contra esa API, déjela sin configurar durante la clase.
