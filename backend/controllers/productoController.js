const borrarArchivo = async (ruta) => {
    try {
        await fs.promises.unlink(ruta)
    } catch (error) {
        console.warn('No se pudo borrar el archivo:', error.message)
    }
}

const fs = require('fs')
const path = require('path')
const Producto = require('../models/Producto')

// GET /productos
const listarProductos = async (req, res) => {
    try {
        const { buscar, categoria } = req.query

        const filtro = {}

        if (buscar) {
            filtro.nombre = { $regex: buscar, $options: 'i' }
        }
        if (categoria) {
            filtro.categoria = categoria
        }
        const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 })
        res.json(productos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
    }
}
// GET /productos/:id
const obtenerProducto = async (req, res) => {
    try {
        const { id } = req.params

        const producto = await Producto.findById(id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ mensaje: 'El id no es válido' })
        }
        res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
    }
}
// DELETE /productos/:id
const eliminarProductos = async (req, res) => {
    try {
        const { id } = req.params

        const producto = await Producto.findByIdAndDelete(id)
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }
        if (producto.imagen) {
            try {
                const rutaFoto = path.join(__dirname, '..', producto.imagen)
                await fs.promises.unlink(rutaFoto)
            } catch (errorFoto) {
                // Si el archivo ya no existe, no pasa nada: el producto ya se borró
                console.warn('No se pudo borrar la foto:', errorFoto.message)
            }
        }

        res.json({ mensaje: 'Producto eliminado correctamente' })
    } catch (error) {
    if (error.name === 'CastError') {
        return res.status(400).json({ mensaje: 'El id no es válido' })
    }
    res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
    }
}

// POST /productos 
const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, stock } = req.body

        // La foto es obligatoria al crear
        if (!req.file) {
            return res.status(400).json({ mensaje: 'La foto del producto es obligatoria' })
        }

        const producto = await Producto.create({
            nombre,
            descripcion,
            precio,
            categoria,
            stock,
            imagen: '/uploads/' + req.file.filename
        })

        res.status(201).json(producto)
    } catch (error) {
        // Si el producto no se pudo crear, borra la foto que multer ya guardó
        if (req.file) {
            try {
                await fs.promises.unlink(req.file.path)
            } catch (errorFoto) {
                console.warn('No se pudo borrar la foto:', errorFoto.message)
            }
        }

        if (error.name === 'ValidationError') {
            const mensajes = Object.values(error.errors).map(e => e.message)
            return res.status(400).json({ mensaje: mensajes.join(', ') })
        }
        res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
    }
}
// PUT /productos/:id 
const actualizarProducto = async (req, res) => {
    try {
        const { id } = req.params
        const { nombre, descripcion, precio, categoria, stock } = req.body

        const producto = await Producto.findById(id)

        if (!producto) {
            // Si subieron una foto nueva, no se va a usar: se borra
            if (req.file) await borrarArchivo(req.file.path)
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        const imagenVieja = producto.imagen

        // Solo se actualizan los campos que sí vinieron en la petición
        const campos = { nombre, descripcion, precio, categoria, stock }
        Object.entries(campos).forEach(([clave, valor]) => {
            if (valor !== undefined) producto[clave] = valor
        })

        // Si hay foto nueva se reemplaza la ruta; si no, se conserva la anterior
        if (req.file) {
            producto.imagen = '/uploads/' + req.file.filename
        }

        await producto.save()

        // Solo después de guardar con éxito se borra la foto vieja
        if (req.file && imagenVieja) {
            await borrarArchivo(path.join(__dirname, '..', imagenVieja))
        }

        res.json(producto)
    } catch (error) {
        // El guardado falló: la foto nueva quedó sin usar
        if (req.file) await borrarArchivo(req.file.path)

        if (error.name === 'CastError') {
            return res.status(400).json({ mensaje: 'El id no es válido' })
        }
        if (error.name === 'ValidationError') {
            const mensajes = Object.values(error.errors).map(e => e.message)
            return res.status(400).json({ mensaje: mensajes.join(', ') })
        }
        res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
    }
}
module.exports = { listarProductos, obtenerProducto, eliminarProductos, crearProducto, actualizarProducto }