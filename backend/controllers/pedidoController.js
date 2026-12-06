const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const crearPedido = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío.' });
    }

    let totalCalculado = 0;
    const itemsVerificados = [];
    const productosParaActualizar = [];

    for (const item of items) {
      const productoId = item.producto || item._id;
      const cantidad = Number(item.cantidad);

      if (!productoId || !Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'Datos de producto o cantidad inválidos.' });
      }

      const productoDB = await Producto.findById(productoId);
      if (!productoDB) {
        return res.status(404).json({ mensaje: 'Uno de los productos ya no existe en el catálogo.' });
      }

      if (productoDB.stock < cantidad) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${productoDB.nombre}". Disponible: ${productoDB.stock}, solicitado: ${cantidad}.`
        });
      }

      totalCalculado += productoDB.precio * cantidad;

      itemsVerificados.push({
        producto: productoDB._id,
        nombre: productoDB.nombre,
        precio: productoDB.precio,
        cantidad
      });

      productosParaActualizar.push({ productoDB, cantidad });
    }

    for (const entry of productosParaActualizar) {
      entry.productoDB.stock -= entry.cantidad;
      await entry.productoDB.save();
    }

    const nuevoPedido = new Pedido({
      usuario: req.usuario.id,
      items: itemsVerificados,
      total: totalCalculado
    });

    await nuevoPedido.save();

    res.status(201).json({
      mensaje: 'Pedido realizado con éxito.',
      pedido: nuevoPedido
    });
  } catch (error) {
    console.error('Error al crear pedido:', error);
    res.status(500).json({ mensaje: 'Error interno al procesar el pedido.' });
  }
};

const obtenerMisPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    console.error('Error al obtener mis pedidos:', error);
    res.status(500).json({ mensaje: 'Error al consultar el historial de pedidos.' });
  }
};

const obtenerTodosLosPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    console.error('Error al listar todos los pedidos:', error);
    res.status(500).json({ mensaje: 'Error al obtener la lista de pedidos.' });
  }
};

const actualizarEstadoPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const estadosValidos = ['pendiente', 'enviado', 'entregado'];

    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        mensaje: 'Estado inválido. Valores permitidos: pendiente, enviado, entregado.'
      });
    }

    const pedido = await Pedido.findByIdAndUpdate(
      id,
      { estado },
      { new: true }
    );

    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado.' });
    }

    res.status(200).json({
      mensaje: 'Estado del pedido actualizado.',
      pedido
    });
  } catch (error) {
    console.error('Error al actualizar estado del pedido:', error);
    res.status(500).json({ mensaje: 'Error al actualizar el estado del pedido.' });
  }
};

module.exports = {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
};
