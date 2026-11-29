// =====================================================
// api.js - Archivo comun para TODO el equipo
// Uso:
//   const productos = await fetchAPI('/productos')
//   await fetchAPI('/pedidos', { method: 'POST', body: { items } })
//   await fetchAPI('/productos', { method: 'POST', body: formData })  // con foto
// Si algo falla, lanza un Error con el mensaje del servidor:
//   try { ... } catch (error) { mostrarError(error.message) }
// =====================================================

const API_URL = 'http://localhost:3000'

async function fetchAPI(ruta, opciones = {}) {
  const token = localStorage.getItem('token')
  const headers = { ...(opciones.headers || {}) }
  let body = opciones.body

  // Si mandan un objeto normal, se convierte a JSON.
  // Si es FormData (formulario con foto) se manda tal cual.
  if (body && !(body instanceof FormData)) {
    if (typeof body !== 'string') body = JSON.stringify(body)
    headers['Content-Type'] = 'application/json'
  }

  // Agrega el token si hay sesion iniciada
  if (token) headers['Authorization'] = 'Bearer ' + token

  let respuesta
  try {
    respuesta = await fetch(API_URL + ruta, { ...opciones, headers, body })
  } catch (error) {
    throw new Error('No se pudo conectar con el servidor. ¿Está encendido?')
  }

  let datos = null
  try {
    datos = await respuesta.json()
  } catch (error) {
    datos = null
  }

  // Token vencido o invalido: se cierra la sesion y se manda al login
  if (respuesta.status === 401 && token) {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    window.location.href = 'login.html'
    throw new Error('Tu sesión expiró, inicia sesión de nuevo')
  }

  if (!respuesta.ok) {
    throw new Error((datos && datos.mensaje) || 'Ocurrió un error, intenta de nuevo')
  }

  return datos
}
