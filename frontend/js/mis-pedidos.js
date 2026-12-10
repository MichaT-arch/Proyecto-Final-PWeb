document.addEventListener('DOMContentLoaded', async () => {
  if (typeof pintarNavbar === 'function') {
    pintarNavbar();
  }

  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  const contenedor = document.getElementById('lista-mis-pedidos');
  const mensaje = document.getElementById('mensaje-pedidos');

  try {
    const pedidos = await fetchAPI('/pedidos/mis-pedidos');

    if (!pedidos || pedidos.length === 0) {
      contenedor.innerHTML = `
        <div class="admin-seccion" style="text-align: center; padding: 36px 20px;">
          <p class="texto-suave" style="margin-bottom: 14px;">Aún no has realizado ningún pedido.</p>
          <a href="catalogo.html" class="btn btn-primario">Explorar catálogo</a>
        </div>
      `;
      return;
    }

    contenedor.innerHTML = pedidos.map((pedido) => {
      const fecha = new Date(pedido.fecha).toLocaleString('es-DO');
      const estadoNormalizado = String(pedido.estado || '').toLowerCase();
      const itemsHtml = pedido.items.map((item) => `
        <li>
          <span>${item.nombre}</span>
          <strong>Cant: ${item.cantidad} × ${formatoPrecio(item.precio)}</strong>
        </li>
      `).join('');

      return `
        <article class="pedido-card">
          <div class="pedido-header">
            <div>
              <strong class="pedido-titulo">Pedido #${pedido._id.slice(-6).toUpperCase()}</strong>
              <p class="pedido-fecha">Fecha: ${fecha}</p>
            </div>
            <span class="estado-badge ${estadoNormalizado}">
              ${pedido.estado}
            </span>
          </div>
          <ul class="pedido-items">${itemsHtml}</ul>
          <div class="pedido-footer">
            <span class="pedido-total">Total: ${formatoPrecio(pedido.total)}</span>
          </div>
        </article>
      `;
    }).join('');
  } catch (error) {
    if (mensaje) {
      mensaje.hidden = false;
      mensaje.style.display = 'block';
      mensaje.className = 'mensaje mensaje-error';
      mensaje.textContent = error.message || 'No se pudieron cargar tus pedidos.';
    }
  }
});