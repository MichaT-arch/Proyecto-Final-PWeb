const CLAVE_CARRITO = 'carrito'

const IMAGEN_VACIA =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#e5e7eb"/><text x="50%" y="50%" fill="#6b7280" font-family="Arial" font-size="18" text-anchor="middle">Sin foto</text></svg>'
  )

// La BD guarda "/uploads/archivo.jpg"; aqui se arma la URL completa
function urlImagen(ruta) {
  if (!ruta) return IMAGEN_VACIA
  if (ruta.startsWith('http')) return ruta
  return API_URL + ruta
}

function formatoPrecio(valor) {
  return '$' + Number(valor).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function obtenerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || []
  } catch (error) {
    return []
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
}

// Devuelve { ok: true/false, mensaje }
function agregarAlCarrito(producto, cantidad = 1) {
  if (producto.stock <= 0) return { ok: false, mensaje: 'Producto agotado' }

  const carrito = obtenerCarrito()
  const existente = carrito.find((item) => item._id === producto._id)
  const enCarrito = existente ? existente.cantidad : 0

  if (enCarrito + cantidad > producto.stock) {
    return { ok: false, mensaje: 'Solo hay ' + producto.stock + ' unidades disponibles' }
  }

  if (existente) {
    existente.cantidad += cantidad
    existente.stock = producto.stock
  } else {
    carrito.push({
      _id: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad
    })
  }
  guardarCarrito(carrito)
  return { ok: true, mensaje: '"' + producto.nombre + '" agregado al carrito' }
}

// Mensaje flotante breve
function mostrarToast(texto, tipo = 'exito') {
  let toast = document.getElementById('toast')
  if (!toast) {
    toast = document.createElement('div')
    toast.id = 'toast'
    document.body.appendChild(toast)
  }
  toast.textContent = texto
  toast.className = 'toast toast-' + tipo + ' visible'
  clearTimeout(mostrarToast.temporizador)
  mostrarToast.temporizador = setTimeout(() => toast.classList.remove('visible'), 2500)
}