document.addEventListener('DOMContentLoaded', async () => {
  if (typeof requerirAdmin === 'function') {
    requerirAdmin();
  }
  if (!esAdmin()) {
    window.location.href = 'login.html';
    return;
  }

  if (typeof pintarNavbar === 'function') {
    pintarNavbar();
  }

  // Formulario y controles principales
  const seccionForm = document.getElementById('seccion-form-producto');
  const btnToggleForm = document.getElementById('btn-toggle-form');
  const btnRefrescar = document.getElementById('btn-refrescar');
  const formProducto = document.getElementById('form-producto');
  const inputId = document.getElementById('producto-id');
  const inputNombre = document.getElementById('nombre');
  const inputDescripcion = document.getElementById('descripcion');
  const inputPrecio = document.getElementById('precio');
  const inputCategoria = document.getElementById('categoria');
  const inputStock = document.getElementById('stock');
  const inputImagen = document.getElementById('imagen');
  const previewImagen = document.getElementById('preview-imagen');
  const tituloForm = document.getElementById('titulo-form-producto');
  const btnCancelar = document.getElementById('btn-cancelar-edicion');
  const btnGuardar = document.getElementById('btn-guardar-producto');
  const textoImagenActual = document.getElementById('imagen-actual-texto');
  const listaCategorias = document.getElementById('lista-categorias');
  const mensajeBox = document.getElementById('mensaje-admin');

  // Filtros
  const filtroBuscarProd = document.getElementById('filtro-buscar-producto');
  const filtroCatProd = document.getElementById('filtro-categoria-producto');
  const filtroStockProd = document.getElementById('filtro-stock-producto');
  const filtroBuscarPedido = document.getElementById('filtro-buscar-pedido');
  const filtroEstadoPedido = document.getElementById('filtro-estado-pedido');

  // Tablas y KPIs
  const tablaProductosBody = document.getElementById('tabla-productos-body');
  const tablaPedidosBody = document.getElementById('tabla-pedidos-body');
  const kpiProductos = document.getElementById('kpi-productos');
  const kpiBajoStock = document.getElementById('kpi-bajo-stock');
  const kpiPendientes = document.getElementById('kpi-pendientes');
  const kpiIngresos = document.getElementById('kpi-ingresos');

  let productosCache = [];
  let pedidosCache = [];

  function mostrarMensaje(texto, esError = false) {
    if (!mensajeBox) return;
    mensajeBox.textContent = texto;
    mensajeBox.hidden = !texto;
    mensajeBox.className = esError ? 'mensaje mensaje-error' : 'mensaje mensaje-exito';
    if (texto && !esError) {
      setTimeout(() => {
        mensajeBox.hidden = true;
      }, 4000);
    }
  }

  function resolverUrlImagen(rutaImagen) {
    if (!rutaImagen) return '';
    if (rutaImagen.startsWith('http://') || rutaImagen.startsWith('https://')) {
      return rutaImagen;
    }
    const normalizada = rutaImagen.startsWith('/') ? rutaImagen : `/${rutaImagen}`;
    return `${API_URL}${normalizada}`;
  }

  function formatearFecha(fechaIso) {
    if (!fechaIso) return '';
    const fecha = new Date(fechaIso);
    if (Number.isNaN(fecha.getTime())) return '';
    return fecha.toLocaleDateString('es-DO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function actualizarKPIs() {
    if (kpiProductos) kpiProductos.textContent = productosCache.length;
    if (kpiBajoStock) {
      kpiBajoStock.textContent = productosCache.filter((p) => Number(p.stock) <= 5).length;
    }
    if (kpiPendientes) {
      kpiPendientes.textContent = pedidosCache.filter((p) => p.estado === 'pendiente').length;
    }
    if (kpiIngresos) {
      const totalIngresos = pedidosCache.reduce((acc, p) => acc + Number(p.total || 0), 0);
      kpiIngresos.textContent = `$${totalIngresos.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
    }
  }

  function actualizarSelectCategorias() {
    if (!filtroCatProd || !listaCategorias) return;
    const categorias = [...new Set(productosCache.map((p) => p.categoria).filter(Boolean))].sort();
    const valorActual = filtroCatProd.value;

    filtroCatProd.innerHTML =
      '<option value="">Todas las categorías</option>' +
      categorias.map((c) => `<option value="${c}">${c}</option>`).join('');
    filtroCatProd.value = categorias.includes(valorActual) ? valorActual : '';

    listaCategorias.innerHTML = categorias.map((c) => `<option value="${c}"></option>`).join('');
  }

  function abrirFormulario(modoEdicion = false) {
    if (seccionForm) seccionForm.hidden = false;
    if (tituloForm) tituloForm.textContent = modoEdicion ? 'Editar producto' : 'Crear producto';
    if (btnGuardar) btnGuardar.textContent = modoEdicion ? 'Actualizar producto' : 'Guardar producto';
    if (btnCancelar) btnCancelar.hidden = false;
    if (seccionForm) seccionForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetearFormulario() {
    inputId.value = '';
    formProducto.reset();
    if (previewImagen) {
      previewImagen.src = '';
      previewImagen.hidden = true;
    }
    if (tituloForm) tituloForm.textContent = 'Crear producto';
    if (btnGuardar) btnGuardar.textContent = 'Guardar producto';
    if (btnCancelar) btnCancelar.hidden = true;
    if (textoImagenActual) textoImagenActual.textContent = '';
    if (seccionForm) seccionForm.hidden = true;
  }

  function cargarProductoEnFormulario(id) {
    const prod = productosCache.find((p) => (p._id || p.id) === id);
    if (!prod) return;

    inputId.value = prod._id || prod.id;
    inputNombre.value = prod.nombre || '';
    inputDescripcion.value = prod.descripcion || '';
    inputPrecio.value = prod.precio ?? '';
    inputCategoria.value = prod.categoria || '';
    inputStock.value = prod.stock ?? 0;
    inputImagen.value = '';

    const imgUrl = resolverUrlImagen(prod.imagen);
    if (previewImagen) {
      if (imgUrl) {
        previewImagen.src = imgUrl;
        previewImagen.hidden = false;
      } else {
        previewImagen.src = '';
        previewImagen.hidden = true;
      }
    }

    if (textoImagenActual) {
      textoImagenActual.textContent = prod.imagen
        ? `Imagen actual: ${prod.imagen} (sube otra solo si deseas reemplazarla)`
        : 'Sin imagen actual';
    }

    abrirFormulario(true);
  }

  function aplicarFiltrosProductos() {
    const texto = (filtroBuscarProd?.value || '').trim().toLowerCase();
    const categoria = filtroCatProd?.value || '';
    const estadoStock = filtroStockProd?.value || 'todos';

    const filtrados = productosCache.filter((prod) => {
      const coincideTexto =
        !texto ||
        (prod.nombre && prod.nombre.toLowerCase().includes(texto)) ||
        (prod.descripcion && prod.descripcion.toLowerCase().includes(texto));
      const coincideCat = !categoria || prod.categoria === categoria;
      const stockNum = Number(prod.stock);
      const coincideStock =
        estadoStock === 'todos' ||
        (estadoStock === 'bajo' && stockNum > 0 && stockNum <= 5) ||
        (estadoStock === 'agotado' && stockNum === 0);

      return coincideTexto && coincideCat && coincideStock;
    });

    renderProductos(filtrados);
  }

  function renderProductos(lista) {
    if (!lista.length) {
      tablaProductosBody.innerHTML =
        '<tr><td colspan="6" class="tabla-vacia">No hay productos registrados o no coinciden con los filtros.</td></tr>';
      return;
    }

    tablaProductosBody.innerHTML = lista
      .map((prod) => {
        const id = prod._id || prod.id;
        const imgSrc = resolverUrlImagen(prod.imagen);
        const stockNum = Number(prod.stock);

        let badgeClase = 'badge-ok';
        let badgeTexto = `${stockNum} uds`;
        if (stockNum === 0) {
          badgeClase = 'badge-peligro';
          badgeTexto = 'Agotado';
        } else if (stockNum <= 5) {
          badgeClase = 'badge-alerta';
          badgeTexto = `${stockNum} uds (Bajo)`;
        }

        const imgHtml = imgSrc
          ? `<img src="${imgSrc}" alt="${prod.nombre}" class="admin-thumb" />`
          : '<div class="admin-thumb-placeholder">Sin foto</div>';

        return `
          <tr>
            <td>${imgHtml}</td>
            <td>
              <div class="prod-titulo-tabla">${prod.nombre}</div>
              <small class="prod-desc-tabla">${prod.descripcion || ''}</small>
            </td>
            <td><span class="badge-categoria">${prod.categoria}</span></td>
            <td class="texto-precio">$${Number(prod.precio).toFixed(2)}</td>
            <td><span class="badge ${badgeClase}">${badgeTexto}</span></td>
            <td class="acciones-celda">
              <button type="button" class="btn btn-secundario btn-editar" data-id="${id}">Editar</button>
              <button type="button" class="btn btn-peligro btn-eliminar" data-id="${id}">Eliminar</button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function aplicarFiltrosPedidos() {
    const texto = (filtroBuscarPedido?.value || '').trim().toLowerCase();
    const estado = filtroEstadoPedido?.value || '';

    const filtrados = pedidosCache.filter((pedido) => {
      const id = String(pedido._id || pedido.id || '').toLowerCase();
      const cliente =
        pedido.usuario && typeof pedido.usuario === 'object'
          ? `${pedido.usuario.nombre || ''} ${pedido.usuario.email || ''}`.toLowerCase()
          : String(pedido.usuario || '').toLowerCase();

      const coincideTexto = !texto || id.includes(texto) || cliente.includes(texto);
      const coincideEstado = !estado || pedido.estado === estado;
      return coincideTexto && coincideEstado;
    });

    renderPedidos(filtrados);
  }

  function renderPedidos(lista) {
    const estados = ['pendiente', 'enviado', 'entregado'];

    if (!lista.length) {
      tablaPedidosBody.innerHTML =
        '<tr><td colspan="5" class="tabla-vacia">No hay pedidos registrados o no coinciden con el filtro.</td></tr>';
      return;
    }

    tablaPedidosBody.innerHTML = lista
      .map((pedido) => {
        const id = pedido._id || pedido.id;
        const idCorto = String(id).slice(-6).toUpperCase();
        const fechaTexto = formatearFecha(pedido.createdAt || pedido.fecha);

        const clienteNombre =
          pedido.usuario && typeof pedido.usuario === 'object'
            ? pedido.usuario.nombre || pedido.usuario.email || pedido.usuario._id
            : pedido.usuario || 'Cliente';
        const clienteEmail =
          pedido.usuario && typeof pedido.usuario === 'object' ? pedido.usuario.email || '' : '';

        const itemsHtml = Array.isArray(pedido.items)
          ? `<ul class="lista-items-pedido">${pedido.items
              .map((item) => `<li><strong>${item.cantidad}x</strong> ${item.nombre}</li>`)
              .join('')}</ul>`
          : '';

        const opcionesEstado = estados
          .map(
            (est) =>
              `<option value="${est}" ${pedido.estado === est ? 'selected' : ''}>${est}</option>`
          )
          .join('');

        return `
          <tr>
            <td>
              <strong title="${id}">#${idCorto}</strong>
              ${fechaTexto ? `<br><small class="texto-suave">${fechaTexto}</small>` : ''}
            </td>
            <td>
              <div>${clienteNombre}</div>
              ${clienteEmail ? `<small class="texto-suave">${clienteEmail}</small>` : ''}
            </td>
            <td>${itemsHtml}</td>
            <td class="texto-precio">$${Number(pedido.total || 0).toFixed(2)}</td>
            <td>
              <select class="select-estado-pedido estado-${pedido.estado}" data-id="${id}">
                ${opcionesEstado}
              </select>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  async function cargarProductos() {
    const data = await fetchAPI('/productos');
    productosCache = Array.isArray(data) ? data : data?.productos || [];
    actualizarKPIs();
    actualizarSelectCategorias();
    aplicarFiltrosProductos();
  }

  async function cargarPedidos() {
    const data = await fetchAPI('/pedidos');
    pedidosCache = Array.isArray(data) ? data : data?.pedidos || [];
    actualizarKPIs();
    aplicarFiltrosPedidos();
  }

  async function cargarTodo() {
    let errorMsg = '';

    try {
      await cargarProductos();
    } catch (error) {
      productosCache = [];
      actualizarKPIs();
      aplicarFiltrosProductos();
      errorMsg = `Productos: ${error.message}`;
    }

    try {
      await cargarPedidos();
    } catch (error) {
      pedidosCache = [];
      actualizarKPIs();
      aplicarFiltrosPedidos();
      errorMsg = errorMsg ? `${errorMsg} | Pedidos: ${error.message}` : `Pedidos: ${error.message}`;
    }

    if (errorMsg) {
      mostrarMensaje(errorMsg, true);
    }
  }

  if (btnToggleForm) {
    btnToggleForm.addEventListener('click', () => {
      if (seccionForm && seccionForm.hidden) {
        resetearFormulario();
        abrirFormulario(false);
      } else {
        resetearFormulario();
      }
    });
  }

  if (btnRefrescar) {
    btnRefrescar.addEventListener('click', async () => {
      mostrarMensaje('');
      await cargarTodo();
    });
  }

  if (inputImagen && previewImagen) {
    inputImagen.addEventListener('change', () => {
      const file = inputImagen.files && inputImagen.files[0];
      if (!file) return;
      previewImagen.src = URL.createObjectURL(file);
      previewImagen.hidden = false;
      if (textoImagenActual) {
        textoImagenActual.textContent = `Archivo seleccionado: ${file.name}`;
      }
    });
  }

  formProducto.addEventListener('submit', async (e) => {
    e.preventDefault();
    mostrarMensaje('');

    const id = inputId.value.trim();
    const stockEntero = Number(inputStock.value);
    if (!Number.isInteger(stockEntero) || stockEntero < 0) {
      mostrarMensaje('El stock debe ser un número entero mayor o igual a 0.', true);
      return;
    }

    const formData = new FormData();
    formData.append('nombre', inputNombre.value.trim());
    formData.append('descripcion', inputDescripcion.value.trim());
    formData.append('precio', String(Number(inputPrecio.value)));
    formData.append('categoria', inputCategoria.value.trim());
    formData.append('stock', String(stockEntero));

    if (inputImagen.files && inputImagen.files[0]) {
      formData.append('imagen', inputImagen.files[0]);
    }

    try {
      if (btnGuardar) btnGuardar.disabled = true;
      if (id) {
        await fetchAPI(`/productos/${id}`, {
          method: 'PUT',
          body: formData
        });
        mostrarMensaje('Producto actualizado correctamente.');
      } else {
        await fetchAPI('/productos', {
          method: 'POST',
          body: formData
        });
        mostrarMensaje('Producto creado correctamente.');
      }

      resetearFormulario();
      await cargarProductos();
    } catch (error) {
      mostrarMensaje(error.message, true);
    } finally {
      if (btnGuardar) {
        btnGuardar.disabled = false;
        btnGuardar.textContent = inputId.value.trim() ? 'Actualizar producto' : 'Guardar producto';
      }
    }
  });

  btnCancelar.addEventListener('click', () => {
    resetearFormulario();
    mostrarMensaje('');
  });

  tablaProductosBody.addEventListener('click', async (e) => {
    const btnEditar = e.target.closest('.btn-editar');
    const btnEliminar = e.target.closest('.btn-eliminar');

    if (btnEditar) {
      cargarProductoEnFormulario(btnEditar.dataset.id);
      return;
    }

    if (btnEliminar) {
      const id = btnEliminar.dataset.id;
      const confirmar = window.confirm('¿Seguro que deseas eliminar este producto?');
      if (!confirmar) return;

      try {
        await fetchAPI(`/productos/${id}`, { method: 'DELETE' });
        if (inputId.value === id) resetearFormulario();
        mostrarMensaje('Producto eliminado correctamente.');
        await cargarProductos();
      } catch (error) {
        mostrarMensaje(error.message, true);
      }
    }
  });

  tablaPedidosBody.addEventListener('change', async (e) => {
    const select = e.target.closest('.select-estado-pedido');
    if (!select) return;

    const id = select.dataset.id;
    const nuevoEstado = select.value;

    try {
      await fetchAPI(`/pedidos/${id}/estado`, {
        method: 'PUT',
        body: { estado: nuevoEstado }
      });
      select.className = `select-estado-pedido estado-${nuevoEstado}`;
      const pedidoLocal = pedidosCache.find((p) => (p._id || p.id) === id);
      if (pedidoLocal) pedidoLocal.estado = nuevoEstado;
      actualizarKPIs();
      mostrarMensaje(`Estado del pedido actualizado a "${nuevoEstado}".`);
    } catch (error) {
      mostrarMensaje(error.message, true);
      await cargarPedidos();
    }
  });

  filtroBuscarProd?.addEventListener('input', aplicarFiltrosProductos);
  filtroCatProd?.addEventListener('change', aplicarFiltrosProductos);
  filtroStockProd?.addEventListener('change', aplicarFiltrosProductos);
  filtroBuscarPedido?.addEventListener('input', aplicarFiltrosPedidos);
  filtroEstadoPedido?.addEventListener('change', aplicarFiltrosPedidos);

  await cargarTodo();
});