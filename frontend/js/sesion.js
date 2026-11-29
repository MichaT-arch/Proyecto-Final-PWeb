// =====================================================
// sesion.js - Manejo de sesion y navegacion segun el rol
// Uso en otras paginas:
//   requerirSesion()   -> si no hay sesion, manda al login
//   requerirAdmin()    -> si no es admin, manda al login
//   pintarNavbar()     -> dibuja el menu dentro de <nav id="navbar">
// =====================================================

function guardarSesion(token, usuario) {
  localStorage.setItem('token', token)
  localStorage.setItem('rol', usuario.rol)
  localStorage.setItem('usuario', JSON.stringify(usuario))
}

function obtenerUsuario() {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch (error) {
    return null
  }
}

function haySesion() {
  return localStorage.getItem('token') !== null
}

function esAdmin() {
  return haySesion() && localStorage.getItem('rol') === 'admin'
}

function cerrarSesion() {
  localStorage.removeItem('token')
  localStorage.removeItem('rol')
  localStorage.removeItem('usuario')
  window.location.href = 'login.html'
}

function requerirSesion() {
  if (!haySesion()) window.location.href = 'login.html'
}

function requerirAdmin() {
  if (!esAdmin()) window.location.href = 'login.html'
}

function pintarNavbar() {
  const nav = document.getElementById('navbar')
  if (!nav) return

  const usuario = obtenerUsuario()
  let enlaces = '<a href="index.html" class="nav-logo">Mi Tienda</a><div class="nav-links">'
  enlaces += '<a href="index.html">Catálogo</a>'

  if (esAdmin()) {
    enlaces += '<a href="admin.html">Panel admin</a>'
  } else {
    enlaces += '<a href="carrito.html">Carrito</a>'
    if (haySesion()) enlaces += '<a href="mis-pedidos.html">Mis pedidos</a>'
  }

  if (haySesion() && usuario) {
    enlaces += '<span class="nav-usuario"></span>'
    enlaces += '<button id="btn-cerrar-sesion" class="btn btn-secundario">Cerrar sesión</button>'
  } else {
    enlaces += '<a href="login.html">Iniciar sesión</a>'
    enlaces += '<a href="registro.html" class="btn btn-primario">Registrarse</a>'
  }
  enlaces += '</div>'
  nav.innerHTML = enlaces

  if (haySesion() && usuario) {
    nav.querySelector('.nav-usuario').textContent = 'Hola, ' + usuario.nombre
    document.getElementById('btn-cerrar-sesion').addEventListener('click', cerrarSesion)
  }
}
