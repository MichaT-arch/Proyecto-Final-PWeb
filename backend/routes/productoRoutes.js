const express = require('express')
const router = express.Router()
const {listarProductos, obtenerProducto, eliminarProductos, crearProducto, actualizarProducto} = require('../controllers/productoController')
const { verificarToken, verificarAdmin } = require('../middlewares/auth')
const upload = require('../middlewares/upload')



router.get('/', listarProductos)
router.get('/:id', obtenerProducto)


router.post('/',  verificarToken, verificarAdmin, upload.single('imagen'), crearProducto )
router.put('/:id', verificarToken, verificarAdmin, upload.single('imagen'), actualizarProducto )
router.delete('/:id', verificarToken, verificarAdmin, eliminarProductos )

module.exports = router