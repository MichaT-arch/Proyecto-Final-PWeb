pintarNavbar()

const grid = document.getElementById('grid-productos')
const estado = document.getElementById('estado')
const buscador = document.getElementById('buscador')
const selectCategoria = document.getElementById('filtro-categoria')

function mostrarEstado(texto, esError = false) {
  estado.textContent = texto
  estado.className = esError ? 'alerta alerta-error' : 'estado-vacio'
}

function crearTarjeta(p) {
  const tarjeta = document.createElement('article')
  tarjeta.className = 'tarjeta'

  const enlace = document.createElement('a')
  enlace.href = 'producto.html?id=' + p._id
  enlace.className = 'tarjeta-enlace'

  const img = document.createElement('img')
  img.src = urlImagen(p.imagen)
  img.alt = p.nombre
  img.loading = 'lazy'
  img.onerror = () => { img.src = IMAGEN_VACIA }

  const nombre = document.createElement('h3')
  nombre.textContent = p.nombre

  const categoria = document.createElement('span')
  categoria.className = 'etiqueta'
  categoria.textContent = p.categoria

  const precio = document.createElement('p')
  precio.className = 'precio'
  precio.textContent = formatoPrecio(p.precio)

  enlace.append(img, nombre, categoria, precio)
  tarjeta.appendChild(enlace)

  // El admin no compra: no ve el boton
  if (!esAdmin()) {
    const boton = document.createElement('button')
    boton.className = 'btn btn-primario'
    if (p.stock <= 0) {
      boton.textContent = 'Agotado'
      boton.disabled = true
    } else {
      boton.textContent = 'Agregar al carrito'
      boton.addEventListener('click', () => {
        const r = agregarAlCarrito(p, 1)
        mostrarToast(r.mensaje, r.ok ? 'exito' : 'error')
      })
    }
    tarjeta.appendChild(boton)
  }
  return tarjeta
}

async function cargarProductos() {
  const params = new URLSearchParams()
  const texto = buscador.value.trim()
  if (texto) params.set('buscar', texto)
  if (selectCategoria.value) params.set('categoria', selectCategoria.value)
  const query = params.toString()

  try {
    const productos = await fetchAPI('/productos' + (query ? '?' + query : ''))
    grid.replaceChildren()
    if (productos.length === 0) {
      mostrarEstado('No se encontraron productos. Prueba con otra búsqueda o categoría.')
      return
    }
    estado.className = 'oculto'
    productos.forEach((p) => grid.appendChild(crearTarjeta(p)))
  } catch (error) {
    grid.replaceChildren()
    mostrarEstado(error.message, true)
  }
}

// Llena el <select> con las categorias que existen en la BD
async function cargarCategorias() {
  try {
    const todos = await fetchAPI('/productos')
    const categorias = [...new Set(todos.map((p) => p.categoria))].sort()
    categorias.forEach((c) => {
      const opcion = document.createElement('option')
      opcion.value = c
      opcion.textContent = c
      selectCategoria.appendChild(opcion)
    })
  } catch (error) {
    // Si falla, cargarProductos mostrara el error
  }
}

// Espera 300 ms despues de la ultima tecla para no saturar el servidor
let temporizador
buscador.addEventListener('input', () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(cargarProductos, 300)
})
selectCategoria.addEventListener('change', cargarProductos)

cargarCategorias()
cargarProductos()