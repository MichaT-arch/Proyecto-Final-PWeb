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


const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, stock } = req.body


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

const actualizarProducto = async (req, res) => {
    try {
        const { id } = req.params
        const { nombre, descripcion, precio, categoria, stock } = req.body

        const producto = await Producto.findById(id)

        if (!producto) {

            if (req.file) await borrarArchivo(req.file.path)
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        const imagenVieja = producto.imagen


        const campos = { nombre, descripcion, precio, categoria, stock }
        Object.entries(campos).forEach(([clave, valor]) => {
            if (valor !== undefined) producto[clave] = valor
        })


        if (req.file) {
            producto.imagen = '/uploads/' + req.file.filename
        }

        await producto.save()


        if (req.file && imagenVieja) {
            await borrarArchivo(path.join(__dirname, '..', imagenVieja))
        }

        res.json(producto)
    } catch (error) {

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