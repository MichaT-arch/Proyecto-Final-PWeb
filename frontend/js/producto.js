pintarNavbar()

const contenedor = document.getElementById('detalle')
const id = new URLSearchParams(window.location.search).get('id')

function mostrarMensaje(texto) {
  contenedor.replaceChildren()
  const p = document.createElement('p')
  p.className = 'alerta alerta-error'
  p.textContent = texto
  contenedor.appendChild(p)
}

function crear(tag, clase, texto) {
  const el = document.createElement(tag)
  if (clase) el.className = clase
  if (texto !== undefined) el.textContent = texto
  return el
}

function pintarProducto(p) {
  document.title = p.nombre + ' - Mi Tienda'
  contenedor.replaceChildren()

  const img = crear('img', 'detalle-foto')
  img.src = urlImagen(p.imagen)
  img.alt = p.nombre
  img.onerror = () => { img.src = IMAGEN_VACIA }

  const info = crear('div', 'detalle-info')
  info.append(
    crear('span', 'etiqueta', p.categoria),
    crear('h1', '', p.nombre),
    crear('p', 'precio precio-grande', formatoPrecio(p.precio)),
    crear('p', 'detalle-descripcion', p.descripcion),
    crear('p', p.stock > 0 ? 'stock stock-ok' : 'stock stock-agotado',
      p.stock > 0 ? 'Disponibles: ' + p.stock : 'Agotado')
  )

  if (!esAdmin() && p.stock > 0) {
    const fila = crear('div', 'detalle-compra')
    const cantidad = crear('input')
    cantidad.type = 'number'
    cantidad.min = 1
    cantidad.max = p.stock
    cantidad.value = 1
    cantidad.setAttribute('aria-label', 'Cantidad')

    const boton = crear('button', 'btn btn-primario', 'Agregar al carrito')
    boton.addEventListener('click', () => {
      const n = parseInt(cantidad.value, 10)
      if (!Number.isInteger(n) || n < 1) {
        mostrarToast('Escribe una cantidad válida', 'error')
        return
      }
      const r = agregarAlCarrito(p, n)
      mostrarToast(r.mensaje, r.ok ? 'exito' : 'error')
    })
    fila.append(cantidad, boton)
    info.appendChild(fila)
  }

  const volver = crear('a', 'auth-link', '← Volver al catálogo')
  volver.href = 'index.html'
  info.appendChild(volver)

  contenedor.className = 'detalle'
  contenedor.append(img, info)
}

async function cargar() {
  if (!id) {
    mostrarMensaje('No se indicó ningún producto.')
    return
  }
  try {
    pintarProducto(await fetchAPI('/productos/' + id))
  } catch (error) {
    mostrarMensaje(error.message)
  }
}
cargar()