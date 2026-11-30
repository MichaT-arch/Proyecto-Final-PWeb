const express = require('express')
const router = express.Router()
const {listarProductos, obtenerProducto, eliminarProductos, crearProducto, actualizarProducto} = require('../controllers/productoController') 
const { verificarToken, verificarAdmin } = require('../middlewares/auth')
const upload = require('../middlewares/upload')


// Públicas
router.get('/', listarProductos)
router.get('/:id', obtenerProducto)

// Solo admin: primero token, luego rol, y en POST/PUT al final la foto
router.post('/',  verificarToken, verificarAdmin, upload.single('imagen'), crearProducto )
router.put('/:id', verificarToken, verificarAdmin, upload.single('imagen'), actualizarProducto )
router.delete('/:id', verificarToken, verificarAdmin, eliminarProductos )

module.exports = router