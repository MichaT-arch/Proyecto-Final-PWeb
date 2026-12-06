document.addEventListener('DOMContentLoaded', async () => {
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
      contenedor.innerHTML = '<p>Aún no has realizado ningún pedido.</p>';
      return;
    }

    contenedor.innerHTML = pedidos.map((pedido) => {
      const fecha = new Date(pedido.fecha).toLocaleString('es-DO');
      const itemsHtml = pedido.items.map((item) => `
        <li>${item.nombre} — Cant: ${item.cantidad} × ${formatoPrecio(item.precio)}</li>
      `).join('');

      return `
        <article class="tarjeta-pedido" style="border: 1px solid #ddd; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong>Pedido #${pedido._id.slice(-6).toUpperCase()}</strong>
            <span class="estado-pedido estado-${pedido.estado}" style="text-transform: uppercase; font-weight: bold;">
              ${pedido.estado}
            </span>
          </div>
          <p><small>Fecha: ${fecha}</small></p>
          <ul>${itemsHtml}</ul>
          <p style="text-align: right; font-weight: bold;">Total: ${formatoPrecio(pedido.total)}</p>
        </article>
      `;
    }).join('');
  } catch (error) {
    mensaje.style.display = 'block';
    mensaje.style.color = '#991b1b';
    mensaje.textContent = error.message || 'No se pudieron cargar tus pedidos.';
  }
});
