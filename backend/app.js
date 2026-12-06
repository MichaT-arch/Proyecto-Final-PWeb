require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const conectarDB = require('./config/db')

const app = express()

app.use(cors())
app.use(express.json())


  app.use('/auth', require('./routes/authRoutes'))
  app.use('/productos', require('./routes/productoRoutes'))
app.use('/pedidos', require('./routes/pedidoRoutes'))
 app.use('/uploads', express.static(path.join(__dirname, 'uploads')))


app.use(express.static(path.join(__dirname, '..', 'frontend')))

const PORT = process.env.PORT || 3000
conectarDB().then(() => {
  app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`))
})
