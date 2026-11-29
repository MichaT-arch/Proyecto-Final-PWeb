pintarNavbar()

const formLogin = document.getElementById('form-login')
const alerta = document.getElementById('alerta')
const btnLogin = document.getElementById('btn-login')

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

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault()
  limpiarErrores()

  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value

  // Validaciones en el navegador
  let valido = true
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
  }
  if (!valido) return

  btnLogin.disabled = true
  btnLogin.textContent = 'Entrando...'

  try {
    const datos = await fetchAPI('/auth/login', {
      method: 'POST',
      body: { email, password }
    })

    guardarSesion(datos.token, datos.usuario)
    mostrarAlerta('¡Bienvenido, ' + datos.usuario.nombre + '!', 'exito')

    // El admin va al panel, el cliente al catalogo
    setTimeout(() => {
      window.location.href = datos.usuario.rol === 'admin' ? 'admin.html' : 'index.html'
    }, 1000)
  } catch (error) {
    mostrarAlerta(error.message)
    btnLogin.disabled = false
    btnLogin.textContent = 'Entrar'
  }
})
