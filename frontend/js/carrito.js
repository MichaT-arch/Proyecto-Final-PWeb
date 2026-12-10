function actualizarContadorCarrito() {
  const carrito = obtenerCarrito();
  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const badge = document.getElementById('contador-carrito');
  if (badge) badge.textContent = totalItems;
}

function mostrarAlerta(texto, esError = false) {
  const alerta = document.getElementById('mensaje-alerta');
  if (!alerta) return;
  alerta.textContent = texto;
  alerta.hidden = false;
  alerta.style.display = 'block';
  alerta.className = esError ? 'mensaje mensaje-error' : 'mensaje mensaje-exito';
}

function notificarCarrito(texto, esError = false) {
  if (typeof mostrarToast === 'function') {
    mostrarToast(texto, esError ? 'error' : 'exito');
  } else {
    mostrarAlerta(texto, esError);
  }
}

function renderizarCarrito() {
  const carrito = obtenerCarrito();
  const tbody = document.getElementById('lista-carrito');
  const tabla = document.getElementById('tabla-carrito');
  const divVacio = document.getElementById('carrito-vacio');
  const divResumen = document.getElementById('resumen-carrito');
  const spanTotal = document.getElementById('total-carrito');

  actualizarContadorCarrito();
  tbody.innerHTML = '';

  if (carrito.length === 0) {
    tabla.style.display = 'none';
    divResumen.style.display = 'none';
    divVacio.style.display = 'block';
    return;
  }

  tabla.style.display = 'table';
  divResumen.style.display = 'flex';
  divVacio.style.display = 'none';

  let total = 0;

  carrito.forEach((item, index) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    const maxAttr = item.stock ? `max="${item.stock}"` : '';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="carrito-producto-celda">
          <img src="${urlImagen(item.imagen)}" alt="${item.nombre}">
          <span>${item.nombre}</span>
        </div>
      </td>
      <td class="texto-precio">${formatoPrecio(item.precio)}</td>
      <td>
        <input
          type="number"
          min="1"
          ${maxAttr}
          value="${item.cantidad}"
          data-index="${index}"
          class="input-cantidad carrito-cantidad-input"
        >
      </td>
      <td class="texto-precio">${formatoPrecio(subtotal)}</td>
      <td>
        <button type="button" data-index="${index}" class="btn btn-peligro btn-quitar">Quitar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  spanTotal.textContent = formatoPrecio(total);

  document.querySelectorAll('.input-cantidad').forEach((input) => {
    input.addEventListener('change', (e) => {
      const idx = Number(e.target.dataset.index);
      const actual = obtenerCarrito();
      const item = actual[idx];
      if (!item) return;

      let nuevaCantidad = parseInt(e.target.value, 10);

      if (isNaN(nuevaCantidad) || nuevaCantidad < 1) {
        nuevaCantidad = 1;
      }

      if (item.stock && nuevaCantidad > item.stock) {
        nuevaCantidad = item.stock;
        notificarCarrito(`Solo hay ${item.stock} unidades disponibles`, true);
      }

      item.cantidad = nuevaCantidad;
      guardarCarrito(actual);
      renderizarCarrito();
    });
  });

  document.querySelectorAll('.btn-quitar').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const idx = Number(e.target.dataset.index);
      const actual = obtenerCarrito();
      const eliminado = actual[idx];
      actual.splice(idx, 1);
      guardarCarrito(actual);
      renderizarCarrito();
      if (eliminado) {
        notificarCarrito(`"${eliminado.nombre}" eliminado del carrito`);
      }
    });
  });
}

async function realizarPedido() {
  const token = localStorage.getItem('token');
  if (!token) {
    mostrarAlerta('Debes iniciar sesión para realizar un pedido.', true);
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
    return;
  }

  const carrito = obtenerCarrito();
  if (carrito.length === 0) {
    mostrarAlerta('El carrito está vacío.', true);
    return;
  }

  const btnPedido = document.getElementById('btn-realizar-pedido');
  btnPedido.disabled = true;
  btnPedido.textContent = 'Procesando...';

  try {
    const items = carrito.map((item) => ({
      producto: item._id,
      cantidad: item.cantidad
    }));

    const data = await fetchAPI('/pedidos', {
      method: 'POST',
      body: { items }
    });

    localStorage.removeItem(CLAVE_CARRITO);
    renderizarCarrito();
    mostrarAlerta(data.mensaje || '¡Pedido realizado con éxito!', false);

    setTimeout(() => {
      window.location.href = 'mis-pedidos.html';
    }, 1500);
  } catch (error) {
    mostrarAlerta(error.message || 'No se pudo completar el pedido.', true);
  } finally {
    btnPedido.disabled = false;
    btnPedido.textContent = 'Realizar pedido';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof pintarNavbar === 'function') {
    pintarNavbar();
  }
  renderizarCarrito();
  const btnPedido = document.getElementById('btn-realizar-pedido');
  if (btnPedido) btnPedido.addEventListener('click', realizarPedido);
});