const mongoose = require('mongoose')

const productoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre del producto es obligatorio'],
        trim: true
    },
    descripcion: {
        type: String,
        required: [true, 'Requiere una descripcion'],
        trim: true
    },
    precio: {
        type: Number,
        required: [true, 'El precio es obligatorio'],
        min: [0.01, "El precio debe ser mayor que 0 y no negativo"]
    },
    categoria: {
        type: String,
        required: [true, 'Requiere su categoria'],
        trim: true
    },
    stock: {
        type: Number,
        required: [true, 'Debe de tener un stock (cantidad)'],
        min: [0, 'No puede ser negativo'],
        validate: {
            validator: Number.isInteger,
            message: 'El stock debe de ser entero'
        }
    },
    fechaCreacion: {
        type: Date,
        default: Date.now
    },
    imagen: {
        type: String,
        default: ''
    }

})

module.exports = mongoose.model('Producto', productoSchema)