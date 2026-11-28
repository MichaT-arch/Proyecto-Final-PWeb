require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const conectarDB = require('./config/db')

const app = express()

app.use(cors())
app.use(express.json())

// Rutas de la API
// app.use('/auth', require('./routes/authRoutes'))           // Wilmel
// app.use('/productos', require('./routes/productoRoutes'))   // Elian
// app.use('/pedidos', require('./routes/pedidoRoutes'))       // Angel
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')))  // Elian (fotos)

// Sirve el frontend: así todo corre con un solo "npm run dev"
app.use(express.static(path.join(__dirname, '..', 'frontend')))

const PORT = process.env.PORT || 3000
conectarDB().then(() => {
  app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`))
})