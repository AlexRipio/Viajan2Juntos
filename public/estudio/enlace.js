// Enlace privado: la llave viaja detrás de la almohadilla, así que no llega a
// los registros del servidor, y se borra de la barra de direcciones al usarla.
const llave = location.hash.match(/^#entrar=([\w-]{43})$/)?.[1]
if (llave) {
  history.replaceState(null, '', location.pathname)
  sessionStorage.removeItem('quien')
  // Mientras entra se ve el logo, no el formulario.
  document.documentElement.classList.add('con-enlace')
  addEventListener('DOMContentLoaded', () => {
    document.getElementById('clave').value = llave
    document.querySelector('form').submit()
  })
}
