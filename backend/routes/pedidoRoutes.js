const express = require('express');
const router = express.Router();
const {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
} = require('../controllers/pedidoController');
const { verificarToken, verificarAdmin } = require('../middlewares/auth');

router.post('/', verificarToken, crearPedido);
router.get('/mis-pedidos', verificarToken, obtenerMisPedidos);
router.get('/', verificarToken, verificarAdmin, obtenerTodosLosPedidos);
router.put('/:id/estado', verificarToken, verificarAdmin, actualizarEstadoPedido);

module.exports = router;
