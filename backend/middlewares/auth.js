const jwt = require('jsonwebtoken')


const verificarToken = (req, res, next) => {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'No autorizado: debes iniciar sesión' })
  }

  try {
    const token = header.split(' ')[1]

    req.usuario = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado, inicia sesión de nuevo' })
  }
}


const verificarAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'Acceso denegado: solo administradores' })
  }
  next()
}

module.exports = { verificarToken, verificarAdmin }
