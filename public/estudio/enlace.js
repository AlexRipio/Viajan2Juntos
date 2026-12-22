// El enlace privado se recuerda en este dispositivo: quien vuelva a /estudio a
// secas acaba en su enlace y la barra de direcciones siempre tiene uno que funciona.
const RUTA = '/estudio/e/'
const enRuta = location.pathname.startsWith(RUTA)
// Los primeros enlaces llevaban la llave detrás de la almohadilla.
const antigua = location.hash.match(/^#entrar=([\w-]{43})/)?.[1]
const recordada = () => { try { return localStorage.getItem('enlace') } catch { return null } }

if (enRuta && document.documentElement.dataset.dentro !== undefined) {
  try { localStorage.setItem('enlace', location.pathname.slice(RUTA.length, RUTA.length + 43)) } catch { /* sin almacén, entra igual */ }
} else if (enRuta) {
  try { localStorage.removeItem('enlace') } catch { /* nada que olvidar */ }
} else {
  const llave = antigua ?? recordada()
  if (llave) location.replace(RUTA + llave + (antigua ? '' : location.hash))
}
