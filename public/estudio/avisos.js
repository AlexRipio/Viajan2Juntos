// La campana: lo que cada persona tiene por ver, y los avisos en el móvil.
import { el, icono } from './dom.js'

const GRUPOS = {
  calendario: ['NO SE TE OLVIDE', ''],
  hecho: ['CON TUS CAMBIOS HECHOS', 'míralo y dale el visto bueno'],
  respuesta: ['TE HAN CONTESTADO', 'hay respuesta a tu nota'],
  estilo: ['PORTADA POR ELEGIR', 'elige la que más te guste'],
  video: ['IDEAS DE VÍDEOS', 'dinos cuáles te gustan'],
  pareja: ['', 'novedad en este álbum'],
  muestra: ['CARRUSELES B Y C', 'míralo entero'],
  nuevo: ['ÁLBUMES NUEVOS', 'por ver y aprobar'],
}
const COMPARTIR = 'M12 15V3M8 6.500 12 2.500l4 4M7 10H5v11h14V10h-2'
const MAS = 'M4 4h16v16H4zM12 8.500v7M8.500 12h7'
// Los avisos quedan atados a la dirección en la que se activan: mejor en la definitiva. Quien ya
// tiene la app en la pantalla de inicio con la anterior los activa donde está, sin volver a instalarla.
const CASA = 'viajan2juntos.es'
const instalada = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches
const DESCANSO = 3 * 24 * 60 * 60 * 1000 // tras decir que no, se vuelve a ofrecer a los tres días
const local = location.hostname === 'localhost'

export function crearAvisos({ dialogo, quien, lista, ficha, portada, otra, barca, ir, pedir, refrescar }) {
  const [titulo, cuerpo, movil] = ['avisos-titulo', 'avisos-cuerpo', 'avisos-movil'].map((id) => document.getElementById(id))
  const admite = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
  let contados = 0

  /** El número de todas las campanas de la pantalla y el del icono de la app. */
  function pintar() {
    const total = quien() ? lista().length : 0
    for (const campana of document.querySelectorAll('.campana')) {
      campana.classList.toggle('suena', total > contados)
      campana.classList.toggle('llena', total > 0)
      campana.lastElementChild.textContent = total > 99 ? '99' : total || ''
      campana.setAttribute('aria-label', total ? `Novedades: ${total} por ver` : 'Novedades: nada por ver')
    }
    contados = total
    if (!quien()) return
    const enIcono = total ? navigator.setAppBadge?.(total) : navigator.clearAppBadge?.()
    enIcono?.catch(() => {})
  }

  /** Los carruseles de muestra van juntos, con el nombre de su estilo. */
  const grupoDe = ({ id, tipo }) => (tipo === 'nuevo' && ficha(id).ejemplo ? 'muestra' : tipo)
  const linea = (novedad) => {
    const { id } = novedad
    const tipo = grupoDe(novedad)
    const pieza = ficha(id)
    return el('li', {}, el('button', { type: 'button', onclick: () => { dialogo.close(); ir(id) } },
      pieza.laminas ? el('img', { src: portada(pieza), alt: '', width: 1080, height: 1350 }) : el('span', { class: 'sin-foto' }, barca()),
      el('span', {}, el('b', {}, pieza.ejemplo ? `${ficha(pieza.ejemplo.de)?.titulo ?? pieza.titulo} ${pieza.ejemplo.opcion}` : pieza.titulo), novedad.falta ?? pieza.avisos?.[tipo] ?? GRUPOS[tipo][1]), icono('M9 4l8 8-8 8')))
  }

  function pintarLista() {
    const novedades = lista().filter(({ id }) => ficha(id))
    titulo.textContent = novedades.length ? `${novedades.length} POR VER` : 'TODO AL DÍA'
    cuerpo.replaceChildren(...(novedades.length
      ? Object.entries(GRUPOS).flatMap(([tipo, [nombre]]) => {
        const suyas = novedades.filter((novedad) => grupoDe(novedad) === tipo)
        return suyas.length ? [el('h3', {}, nombre || `DE ${otra().toUpperCase()}`), el('ul', { class: 'por-ver' }, ...suyas.map(linea))] : []
      })
      : [el('div', { class: 'vacio' }, barca(), el('p', {}, 'No tienes nada pendiente.'))]))
  }

  /* ---------- En el móvil ---------- */

  const suscrito = async () => (await navigator.serviceWorker.getRegistration('/estudio/'))?.pushManager.getSubscription()
  const mandar = (method, datos) => pedir('/estudio/avisos', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
  const boton = (texto, onclick) => el('button', { class: 'boton lleno', type: 'button', onclick }, texto)
  let desplegado = false

  /** Sin activar es un botón arriba del todo; ya activados, una línea al final. */
  function decir(...hijos) {
    movil.classList.remove('plegado')
    cuerpo.before(movil)
    movil.replaceChildren(el('h3', {}, 'AVISOS EN EL MÓVIL'), ...hijos.filter(Boolean))
  }
  function plegar() {
    movil.classList.add('plegado')
    cuerpo.before(movil)
    movil.replaceChildren(boton('AVÍSAME EN EL MÓVIL', () => { desplegado = true; pintarMovil() }))
  }

  async function activar({ currentTarget }) {
    currentTarget.disabled = true
    currentTarget.textContent = 'UN MOMENTO'
    try {
      // El permiso se pide lo primero: el iPhone solo lo admite justo al tocar.
      if (await Notification.requestPermission() !== 'granted') return pintarMovil()
      const registro = await navigator.serviceWorker.register('/estudio/sw.js', { scope: '/estudio/' })
      await listo(registro)
      const { llave } = await pedir('/estudio/avisos')
      const suscripcion = await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: aBytes(llave) })
      await mandar('POST', { autor: quien(), suscripcion }).catch(async (error) => { await suscripcion.unsubscribe(); throw error })
      localStorage.setItem('avisos', quien())
      pintarMovil()
    } catch {
      pintarMovil('No se han podido activar. Prueba otra vez.')
    }
  }

  async function quitar() {
    const suscripcion = await suscrito()
    if (suscripcion) {
      await mandar('DELETE', { endpoint: suscripcion.endpoint }).catch(() => {})
      await suscripcion.unsubscribe()
    }
    localStorage.removeItem('avisos')
    desplegado = false
    pintarMovil()
  }

  const paso = (n, trazo, ...texto) => el('li', {}, el('b', {}, String(n)), el('span', {}, ...texto), trazo && icono(trazo))

  /** Enseña solo el paso que toca en este móvil. */
  async function pintarMovil(aviso = '') {
    const alerta = aviso && el('p', { class: 'aviso', role: 'alert' }, aviso)
    const activos = admite && Notification.permission === 'granted' && await suscrito()
    if (activos) {
      const nombre = localStorage.getItem('avisos')
      decir(el('p', {}, `Activados${nombre ? ` para ${nombre}` : ''}. Llegan al momento, y nunca de noche. `,
        el('button', { class: 'enlace', type: 'button', onclick: quitar }, 'quitar')))
      return cuerpo.after(movil)
    }
    if (!desplegado) return plegar()
    if (location.hostname !== CASA && !local && !instalada) {
      return decir(el('p', {}, 'Entérate sin entrar. Se activan una vez, en la dirección nueva.'),
        el('a', { class: 'boton lleno', href: `https://${CASA}${location.pathname}#avisos` }, 'ACTIVAR AVISOS'))
    }
    if (navigator.standalone === false) { // iPhone o iPad, todavía dentro del navegador
      return decir(el('p', {}, 'En el iPhone hacen falta tres toques, una sola vez:'), el('ol', { class: 'pasos' },
        paso(1, COMPARTIR, 'Toca Compartir. Si no lo ves, está en los tres puntos.'),
        paso(2, MAS, 'Elige «Añadir a pantalla de inicio».'),
        paso(3, null, 'Abre la app desde su icono y toca aquí, en la campana.')))
    }
    if (!admite) return decir(el('p', {}, 'Este navegador no admite avisos. En el iPhone hace falta iOS 16.4 o posterior.'))
    if (Notification.permission === 'denied') return decir(el('p', {}, 'Están bloqueados. Permítelos en los ajustes del móvil, en Notificaciones.'))
    decir(el('p', {}, 'Te avisamos cuando estén tus cambios, haya álbumes nuevos o falte algo por programar. Nunca de noche.'), alerta, boton('ACTIVAR AVISOS', activar))
  }

  function abrir() {
    pintarLista()
    pintarMovil()
    if (!dialogo.open) dialogo.showModal()
    dialogo.scrollTop = 0
  }

  /** En la app ya instalada basta un toque para activarlos: se ofrece sin tener que buscar la campana. */
  async function convieneOfrecerlos() {
    if (!instalada || !admite || Notification.permission === 'denied') return false
    if (Date.now() - Number(localStorage.getItem('avisos-luego')) < DESCANSO) return false
    return !(Notification.permission === 'granted' && await suscrito())
  }

  /** Quien llega tocando un aviso, o a activarlos, encuentra la campana abierta. */
  async function alEntrar() {
    if (location.hash === '#avisos') history.replaceState(null, '', location.pathname)
    else if (await convieneOfrecerlos()) {
      dialogo.addEventListener('close', async () => {
        if (!(await suscrito())) localStorage.setItem('avisos-luego', Date.now())
      }, { once: true })
    } else return
    desplegado = true
    abrir()
  }

  document.getElementById('cerrar-avisos').addEventListener('click', () => dialogo.close())
  // Quien ya los tiene activados recibe aquí la última versión de lo que los enseña.
  if (admite) navigator.serviceWorker.getRegistration('/estudio/').then((registro) => registro?.update()).catch(() => {})
  navigator.serviceWorker?.addEventListener('message', async ({ data }) => {
    if (data !== 'avisos' || !quien()) return
    await refrescar().catch(() => {})
    abrir()
  })
  return { pintar, abrir, alEntrar }
}

const aBytes = (texto) => Uint8Array.from(atob(texto.replaceAll('-', '+').replaceAll('_', '/')), (letra) => letra.charCodeAt(0))

const listo = (registro) => new Promise((resolver) => {
  const trabajador = registro.installing ?? registro.waiting
  if (!trabajador) return resolver()
  trabajador.addEventListener('statechange', () => { if (trabajador.state === 'activated') resolver() })
})
