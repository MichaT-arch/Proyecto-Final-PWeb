pintarNavbar()

const formRegistro = document.getElementById('form-registro')
const alerta = document.getElementById('alerta')
const btnRegistro = document.getElementById('btn-registro')

function mostrarAlerta(texto, tipo = 'error') {
  alerta.textContent = texto
  alerta.className = 'alerta alerta-' + tipo
}

function errorCampo(id, texto) {
  document.getElementById('error-' + id).textContent = texto
  document.getElementById(id).classList.add('input-error')
}

function limpiarErrores() {
  alerta.className = 'alerta oculto'
  document.querySelectorAll('.error-campo').forEach((el) => (el.textContent = ''))
  document.querySelectorAll('.input-error').forEach((el) => el.classList.remove('input-error'))
}

formRegistro.addEventListener('submit', async (e) => {
  e.preventDefault()
  limpiarErrores()

  const nombre = document.getElementById('nombre').value.trim()
  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value
  const confirmar = document.getElementById('confirmar').value

  // Validaciones en el navegador
  let valido = true
  if (!nombre) {
    errorCampo('nombre', 'El nombre es obligatorio')
    valido = false
  } else if (nombre.length < 2) {
    errorCampo('nombre', 'El nombre debe tener al menos 2 letras')
    valido = false
  }
  if (!email) {
    errorCampo('email', 'El email es obligatorio')
    valido = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorCampo('email', 'Escribe un email válido')
    valido = false
  }
  if (!password) {
    errorCampo('password', 'La contraseña es obligatoria')
    valido = false
  } else if (password.length < 6) {
    errorCampo('password', 'La contraseña debe tener al menos 6 caracteres')
    valido = false
  }
  if (!confirmar) {
    errorCampo('confirmar', 'Confirma tu contraseña')
    valido = false
  } else if (password !== confirmar) {
    errorCampo('confirmar', 'Las contraseñas no coinciden')
    valido = false
  }
  if (!valido) return

  btnRegistro.disabled = true
  btnRegistro.textContent = 'Creando cuenta...'

  try {
    await fetchAPI('/auth/registro', {
      method: 'POST',
      body: { nombre, email, password }
    })

    mostrarAlerta('¡Cuenta creada! Ahora inicia sesión...', 'exito')
    formRegistro.reset()

    setTimeout(() => {
      window.location.href = 'login.html'
    }, 1500)
  } catch (error) {
    // Aqui llega por ejemplo: "Ese email ya está registrado"
    mostrarAlerta(error.message)
    btnRegistro.disabled = false
    btnRegistro.textContent = 'Crear cuenta'
  }
})
