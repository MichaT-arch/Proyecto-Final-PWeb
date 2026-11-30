const multer = require('multer')
const path = require('path')
const fs = require('fs')

// Carpeta donde se guardan las fotos (la misma que sirve express.static)
const carpeta = path.join(__dirname, '..', 'uploads')

// Si la carpeta no existe, se crea (recursive evita error si ya existe)
fs.mkdirSync(carpeta, { recursive: true })

// DÓNDE y CÓMO se guarda el archivo
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, carpeta)
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname)
    cb(null, Date.now() + extension)
  }
})

// QUÉ se acepta: solo archivos cuyo tipo empiece con "image/"
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Solo se permiten imágenes'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
})

module.exports = upload