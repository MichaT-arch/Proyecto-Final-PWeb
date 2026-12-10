# Proyecto Final — Tienda en Línea con Panel de Administración

Aplicación web full-stack para una tienda en línea con catálogo, carrito persistente, gestión de pedidos y panel de administración, desarrollada para la materia **Programación Web - Full Stack** (Docente: **Luis Soto**) bajo arquitectura **MVC** con **Node.js**, **Express**, **MongoDB + Mongoose** y frontend en **HTML5**, **CSS3** y **JavaScript puro**[cite: 4, 5, 6, 12].

## Integrantes y división del trabajo

* **Wilmel** *(Matrícula: [2025-1963])* — **Autenticación y usuarios:** Estructura base del backend (`app.js`, conexión a MongoDB con `MONGODB_URI`, `.env` / `.env.example`, `cors`, `express.json`), modelo `Usuario` (contraseñas encriptadas con `bcryptjs`, roles `cliente` y `admin`), rutas `/auth/registro` y `/auth/login` con JWT, middlewares `verificarToken` (`401`) y `verificarAdmin` (`403`), pantallas de registro/login, manejo de sesión en `localStorage`, navegación por rol y archivo común `frontend/js/api.js` (`fetchAPI`)[cite: 4, 5, 6].
* **Elian** *(Matrícula: [2025-1961])* — **Productos y catálogo:** Modelo `Producto` (`nombre`, `descripción`, `precio > 0`, `categoría`, `stock >= 0`, `imagen`, `fecha de creación`), subida de imágenes con `multer` hacia `uploads/` servida con `express.static`, rutas de productos (`GET /productos` con `?buscar=` y `?categoria=`, `GET /productos/:id`, `POST /productos`, `PUT /productos/:id`, `DELETE /productos/:id`), catálogo con filtros, vista de detalle y visualización de fotos en catálogo, detalle, carrito y panel de administración[cite: 5, 7].
* **Angel** *(Matrícula: [2025-1979])* — **Carrito y pedidos:** Modelo `Pedido` (`usuario`, `items`, `total`, `estado`, `fecha`), creación de pedidos (`POST /pedidos`) recalculando el total desde la base de datos y descontando stock (con rechazo `400` si no alcanza), historial `GET /pedidos/mis-pedidos` para el cliente, consulta general `GET /pedidos` y actualización de estado `PUT /pedidos/:id/estado` para el administrador, carrito persistente en `localStorage` y mensajes claros ante falta de stock[cite: 5, 8].
* **Michael Rodríguez Nova** *(Matrícula: 2025-1983)* — **Panel admin, seed y documentación:** Script `seed.js` (`npm run seed`) conectado a `MONGODB_URI` que limpia usuarios, productos y pedidos antes de insertar al menos 6 productos (2+ categorías, stock > 0 e imagen), 1 usuario `admin` y 1 usuario `cliente` (contraseñas encriptadas con `bcryptjs`) y cierra la conexión; configuración de scripts en `package.json` (`start`, `dev`, `seed`); fotos de prueba en `backend/uploads/`; panel de administración (`admin.html` y `js/admin.js`) con CRUD de productos y gestión de estados de pedidos; redacción del `README.md`, informe en PDF y revisión del `.zip` final[cite: 4, 5, 9, 10, 11].

## Tecnologías utilizadas

* **Backend:** Node.js, Express (MVC), MongoDB + Mongoose, `dotenv`, `bcryptjs`, `jsonwebtoken`, `cors`, `multer`, `nodemon` (desarrollo)[cite: 4, 6, 12].
* **Frontend:** HTML5, CSS3 propio y JavaScript puro (Vanilla JS)[cite: 4, 5].

## Estructura del proyecto

```text
proyecto-final/
├── README.md
├── backend/
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   ├── seed.js
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   └── uploads/
└── frontend/
    ├── index.html
    ├── css/
    ├── js/
    │   └── api.js
    └── ...
```[cite: 5, 11]

## Instalación y ejecución

### 1. Instalar dependencias del backend

Desde la carpeta `backend/`, ejecuta:

```bash
npm install
```[cite: 9, 11]

### 2. Crear el archivo `.env`

Crea el archivo `backend/.env` tomando como base `backend/.env.example` y define las tres variables obligatorias (`MONGODB_URI`, `PORT` y `JWT_SECRET`):

```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/<nombre_bd>?retryWrites=true&w=majority
PORT=3000
JWT_SECRET=tu_clave_secreta_aqui