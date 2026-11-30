const Producto = require('../models/Producto')

// GET /productos
const listarProductos = async (req, res) => {
  try {
    const { buscar, categoria } = req.query

    const filtro = {}

    if(buscar){
        filtro.nombre = {$regex: buscar, $options: 'i'}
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
// GET /producto/:id
const obtenerProductos = async(req, res)=>{
    try{
        const {id}=req.params
        
        const producto = await Producto.findById(id)

        if(!producto){
           return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)

    }catch (error) {
    if (error.name === 'CastError') {         
      return res.status(400).json({ mensaje: 'El id no es válido' })
    }
    res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
  }
}

module.exports = { listarProductos }