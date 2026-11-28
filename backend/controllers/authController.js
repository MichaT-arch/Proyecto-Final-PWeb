const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

// POST /auth/registro
const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' })
    }
    if (!emailValido(email)) {
      return res.status(400).json({ mensaje: 'El email no es válido' })
    }
    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' })
    }

    const existe = await Usuario.findOne({ email: email.toLowerCase() })
    if (existe) {
      return res.status(409).json({ mensaje: 'Ese email ya está registrado' })
    }

    const hash = await bcrypt.hash(password, 10)

    // El rol SIEMPRE es cliente, aunque alguien intente mandar "admin"
    const usuario = await Usuario.create({ nombre, email, password: hash, rol: 'cliente' })

    res.status(201).json({ mensaje: 'Usuario registrado correctamente', usuario })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ese email ya está registrado' })
    }
    res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
  }
}

// POST /auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' })
    }

    const usuario = await Usuario.findOne({ email: email.toLowerCase() })
    if (!usuario) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    const coincide = await bcrypt.compare(password, usuario.password)
    if (!coincide) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol, nombre: usuario.nombre },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    res.json({ mensaje: 'Inicio de sesión correcto', token, usuario })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
  }
}

// GET /auth/perfil (protegida con verificarToken)
const perfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id)
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' })
    }
    res.json({ usuario })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor', error: error.message })
  }
}

module.exports = { registro, login, perfil }
