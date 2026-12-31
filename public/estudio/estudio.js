import { crearAvisos } from './avisos.js'
import { pintarRegistro } from './actividad.js'
import { breve, crearCalendario, cuando, deLaAnterior } from './calendario.js'
import { el, icono } from './dom.js'
import { crearClip } from './clip.js'
import { crearEnvios } from './envios.js'
import { pintarIdeas } from './ideas.js'
import { pintarVideo, pintarVideos, sinVotar } from './videos.js'
import { crearLibro } from './libro.js'
import { crearPerfil, crearPublicacion, HUECOS } from './tiktok.js'
import { chapa, TIPOS, tipoDe, tiposDe } from './tipos.js'
import { escuchar, grabacionAPcm } from './voz.js'

const $ = (id) => document.getElementById(id)
const vista = $('vista')
const hoja = $('hoja')
const panel = $('panel')
const real = $('real')
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)')

const PESTANAS = [
  { estado: 'pendiente', nombre: 'POR VER', vacio: '¡TODO VISTO!' },
  { estado: 'cambios', nombre: 'EN CAMBIOS', vacio: 'NINGÚN CAMBIO' },
  { estado: 'aprobada', nombre: 'APROBADAS', vacio: 'NINGUNA TODAVÍA' },
]
const TRAZO = {
  si: 'M4 13l5.5 5.5L20 6.5',
  micro: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
}
const BOMBILLA = 'M9 18h6M10 21.500h4M8.500 15c-2-1.400-3-3.300-3-5.500a6.500 6.500 0 0 1 13 0c0 2.200-1 4.100-3 5.500z'
const AMPLIAR = 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7'
const OJO = 'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'
const LISTAS = {
  grande: ['En grande', 'M5 3h14v18H5z'],
  una: ['De una en una', 'M8 4h8v16H8zM4 7v10M20 7v10'],
  columnas: ['En columnas', 'M4 4h4v7H4zM10 4h4v7h-4zM16 4h4v7h-4zM4 13h4v7H4zM10 13h4v7h-4zM16 13h4v7h-4z'],
}
const ORDENES = { nuevos: 'MÁS NUEVOS', sinver: 'SIN VER' }
const VISTAS = { revista: 'REVISTA', publicacion: 'PUBLICACIÓN', perfil: 'PERFIL' }
const PERSONAS = ['Alex', 'Andrea']
const FLECHA = { izquierda: 'M15 4 7 12l8 8', derecha: 'M9 4l8 8-8 8' }

let piezas = []
let novedades = {} // lo que cada persona tiene por ver
let estilos = [] // muestras entre las que elegir; cada lámina es una opción
let ejemplos = [] // el carrusel entero de cada opción
let dias = {}
let calendario
const LA_WEB = 'https://viajan2juntos.es'
// Los comentarios de la web son una conversación más, como la de un álbum.
const web = { id: 'web', suelta: true, titulo: 'NOTAS DE LA WEB', laminas: [], hilo: [] }
// Las ideas para contenidos nuevos no van con ningún álbum.
const ideas = { id: 'ideas', suelta: true, titulo: 'IDEAS', laminas: [], hilo: [], avisos: { respuesta: 'hay respuesta a una idea', pareja: 'hay una idea nueva' } }
let pestana = 'pendiente'
let lamina = 0
let ocupado = false
let visor
let rumbo = 0
let rejilla = []
let limpia = localStorage.getItem('limpia') === '1'
let orden = localStorage.getItem('orden') === 'sinver' ? 'sinver' : 'nuevos'
let modoLista = Object.hasOwn(LISTAS, localStorage.getItem('lista')) ? localStorage.getItem('lista') : 'grande'
// Es una etiqueta para firmar, no una identificación: el enlace es el mismo para los dos.
// Se pregunta cada vez que se entra (navegador, dispositivo o pestaña nuevos), nunca se da por
// hecho. Solo se recuerda mientras dure la pestaña, para que recargar no moleste.
let quien = PERSONAS.find((nombre) => nombre === sessionStorage.getItem('quien'))
localStorage.removeItem('quien')
let modoVista = Object.hasOwn(VISTAS, localStorage.getItem('vista')) ? localStorage.getItem('vista') : 'revista'

const plantilla = (id) => $(id).content.firstElementChild.cloneNode(true)

const imagen = (pieza, n) => `/estudio/lamina/${pieza.id}/${pieza.version}/${n}`
const ultimoCambio = ({ subida, hecho }) => (hecho && hecho.fecha > subida ? hecho.fecha : subida)
const masNuevas = (lista) => [...lista].sort((a, b) =>
  (orden === 'sinver' && Boolean(sinVer(b.id)) - Boolean(sinVer(a.id))) || ultimoCambio(b).localeCompare(ultimoCambio(a)))
const deEstado = (estado) => masNuevas(piezas.filter((pieza) => pieza.decision.estado === estado))
const buscar = (id) => [...piezas, ...estilos, ...ejemplos].find((pieza) => pieza.id === id)
const abierta = () => {
  const pieza = buscar(location.hash.slice(1))
  return pieza && esEstilo(pieza) && ejemplosDe(pieza).length ? undefined : pieza // se ve con sus carruseles
}
const esEstilo = (pieza) => pieza.tipo === 'estilo'
const nombreLamina = (pieza, n) => `${esEstilo(pieza) ? 'OPCIÓN' : 'FOTO'} ${n}`
const anunciar = (texto) => { $('estado').textContent = texto }

async function pedir(ruta, opciones) {
  const respuesta = await fetch(ruta, { cache: 'no-store', ...opciones })
  // Recargar el enlace renueva la sesión; una sola vez, por si el navegador no guarda cookies.
  if (respuesta.status === 401 && !sessionStorage.getItem('renovada')) {
    sessionStorage.setItem('renovada', '1')
    location.reload()
  } else if (respuesta.ok) sessionStorage.removeItem('renovada')
  // Una página de espera del alojamiento (202) no es una respuesta: no se ha guardado nada.
  const datos = await respuesta.json().catch(() => null) ?? {}
  if (!respuesta.ok || respuesta.status === 202) throw Object.assign(new Error(datos.error), { estado: respuesta.status, motivo: datos.motivo, datos })
  return datos
}

let videos = null // las ideas de vídeos por valorar
let sePuedeMandar = false // hay almacén para fotos y vídeos
let version // la de la app con la que se ha entrado
let hayVersionNueva = false
const cargar = async () => {
  let app
  ;({ piezas, estilos, novedades, dias, app, web: web.hilo, ideas: ideas.hilo, videos, envios: sePuedeMandar } = await pedir('/estudio/piezas'))
  version ??= app
  if (app !== version) hayVersionNueva = true
  ejemplos = estilos.filter(({ tipo }) => tipo === 'ejemplo')
  estilos = estilos.filter(esEstilo)
  avisos.pintar()
}

/* ---------- Quién eres ---------- */

function firmarComo(nombre) {
  presencia('sale')
  quien = nombre
  presencia('entra')
  sessionStorage.setItem('quien', nombre)
  document.querySelectorAll('.firma').forEach(rotularFirma)
  avisos.pintar()
}

/** Apunta cuándo entra y sale Andrea. Sale aunque la página se esté cerrando. */
function presencia(que) {
  if (quien !== 'Andrea') return
  navigator.sendBeacon('/estudio/actividad', new Blob([JSON.stringify({ que, autor: quien })], { type: 'application/json' }))
}
document.addEventListener('visibilitychange', () => presencia(document.hidden ? 'sale' : 'entra'))

const menuPerfil = document.querySelector('.quien-soy')
menuPerfil.addEventListener('toggle', () => { menuPerfil.querySelector('.registro').hidden = quien !== 'Alex' })
menuPerfil.addEventListener('keydown', ({ key }) => {
  if (key !== 'Escape' || !menuPerfil.open) return
  menuPerfil.open = false
  menuPerfil.firstElementChild.focus()
})

function rotularFirma(rotulo) {
  if (quien) rotulo.replaceChildren(el('span', { class: 'soy' }, 'soy '), quien)
}

/** Dice quién eres. Solo se cambia saliendo, para no firmar por la otra persona sin querer. */
function firma() {
  const rotulo = el('span', { class: 'firma' })
  rotularFirma(rotulo)
  return rotulo
}

/** Vuelve a «¿Quién eres?» con la app recién abierta. */
function cambiarDePerfil() {
  presencia('sale')
  quien = undefined
  sessionStorage.removeItem('quien')
  history.replaceState(null, '', location.pathname)
  location.reload()
}

function pintarQuien() {
  const elegir = (nombre) => {
    firmarComo(nombre)
    conTransicion(() => { pintar(); vista.focus({ preventScroll: true }) }).then(() => { visor?.asomar(); avisos.alEntrar() })
  }
  vista.replaceChildren(el('section', { class: 'quien' }, plantilla('t-barca'), titular('¿QUIÉN ERES?'),
    el('div', { class: 'fila' }, ...PERSONAS.map((nombre, i) =>
      el('button', { class: i ? 'boton lleno' : 'boton', type: 'button', onclick: () => elegir(nombre) }, nombre.toUpperCase()))),
    el('p', { class: 'se-apunta' }, 'Esta app guarda las entradas, los avisos que llegan y los cambios durante 90 días.')))
}

/* ---------- Lista ---------- */

function titular(texto) {
  const palabras = texto.split(' ').flatMap((palabra) => [
    el('span', { class: 'palabra' }, ...[...palabra].map((letra) => el('i', {}, letra))), ' ',
  ])
  return el('h1', { class: 'titular', 'aria-label': texto }, el('span', { 'aria-hidden': 'true' }, ...palabras))
}

function carta(pieza) {
  const portada = el('img', { src: imagen(pieza, 1), alt: '', width: 1080, height: 1350, decoding: 'sync' })
  const boton = el('button', { class: 'carta', type: 'button', onpointerdown: () => pieza.laminas.forEach((_, i) => adelantar(pieza, i + 1)), onclick: () => ir(pieza.id, portada) },
    portada, etiqueta(pieza), chapa(tipoDe(pieza)), el('h2', {}, pieza.titulo), comoVa(pieza))
  return el('li', {}, boton)
}

function etiqueta(pieza) {
  const texto = pieza.hecho ? 'CAMBIOS HECHOS' : pieza.anterior ? 'NUEVA VERSIÓN' : sinVer(pieza.id) && 'SIN VER'
  return texto && el('span', { class: 'hechos' }, texto)
}

/** Una línea que dice en qué punto está, para no tener que abrirla. */
function comoVa(pieza) {
  if (borrador(pieza.id)) return 'nota sin enviar'
  if (pieza.hecho) return sinVer(pieza.id) ? 'listo para verlo' : 'ya lo has visto'
  if (pieza.plan) return pieza.decision.estado === 'aprobada' ? `sale el ${cuando(pieza.plan)}` : `para el ${cuando(pieza.plan)}, falta el visto bueno`
  if (pieza.anterior) return deLaAnterior(pieza)
  if (pieza.decision.estado !== 'aprobada' && pieza.hilo.some(({ de }) => de === 'equipo')) return 'cambios en marcha'
  return pieza.subtitulo
}

const misNovedades = () => novedades[quien] ?? []
const sinVer = (id) => misNovedades().find((novedad) => novedad.id === id)
const conCambiosSinVer = () => misNovedades().filter(({ tipo }) => tipo === 'hecho').map(({ id }) => piezas.find((pieza) => pieza.id === id))

/** Lo primero al entrar: los álbumes que ya llevan los cambios, cada uno a un toque. */
function avisoDeCambios() {
  const listos = conCambiosSinVer()
  if (!listos.length) return null
  const mios = listos.every(({ hilo }) => hilo.findLast(({ de }) => de === 'equipo')?.autor === quien)
  return el('section', { class: 'novedades', 'aria-labelledby': 'novedades-titulo' },
    el('h2', { id: 'novedades-titulo' }, mios ? 'TUS CAMBIOS YA ESTÁN' : 'CAMBIOS YA HECHOS'),
    el('ul', {}, ...listos.map((pieza) => {
      const portada = el('img', { src: imagen(pieza, 1), alt: '', width: 1080, height: 1350, decoding: 'sync' })
      return el('li', {}, el('button', { type: 'button', 'aria-label': `Ver los cambios de ${pieza.titulo}`, onclick: () => ir(pieza.id, portada) }, portada, el('span', {}, pieza.titulo)))
    })))
}

/** Entrar ya cuenta como verlo: la campana y el aviso se apagan para quien firma. */
function darPorVisto(pieza) {
  if (!sinVer(pieza.id)) return
  novedades[quien] = misNovedades().filter(({ id }) => id !== pieza.id)
  avisos.pintar()
  publicar(pieza, 'visto', {}).catch(() => {}) // si falla, el aviso vuelve a salir la próxima vez
}

/* ---------- Estilos ---------- */

const sinElegir = () => estilos.filter(({ decision }) => decision.estado !== 'aprobada')

const deTipo = (tipo) => masNuevas(piezas.filter((pieza) => tipoDe(pieza) === tipo))
const tipoDelEstilo = ({ id }) => Object.keys(TIPOS).find((tipo) => TIPOS[tipo].estilo === id)
const nombreDe = (estilo) => TIPOS[tipoDelEstilo(estilo)]?.nombre ?? estilo.titulo
const ejemploDe = (estilo, n) => ejemplos.find(({ ejemplo }) => ejemplo.de === estilo.id && ejemplo.opcion === n)
const ejemplosDe = (estilo) => ejemplos.filter(({ ejemplo }) => ejemplo.de === estilo.id)
const opcionElegida = ({ decision }) => decision.estado === 'aprobada' && decision.opcion

/** Los tipos de guía: la letra en grande con su color, su nombre y cuántas faltan por revisar. */
function lasLetras(actual) {
  return el('ul', { class: 'tipos', 'aria-label': 'Tipos de guía' }, ...tiposDe(piezas).map(([tipo, { nombre }]) => {
    const faltan = deTipo(tipo).filter(({ decision }) => decision.estado === 'pendiente').length
    const cuantas = faltan ? `${faltan} por revisar` : 'todo visto'
    return el('li', {}, el('button', { type: 'button', 'data-tipo': tipo, 'aria-current': tipo === actual && 'true', 'aria-label': `${tipo}: ${nombre}. ${cuantas}`, onclick: () => irALetra(tipo) },
      el('b', {}, tipo), el('strong', {}, nombre), el('span', {}, cuantas)))
  }))
}

const irALetra = (letra) => ir(letra === 'A' ? 'abc' : `abc-${letra.toLowerCase()}`)
/** La letra que se está viendo. */
const letraAbierta = () => ({ abc: 'A', 'abc-a': 'A', 'abc-b': 'B', 'abc-c': 'C', 'abc-d': 'D', 'abc-v': 'V' })[location.hash.slice(1)]
/** Los tres estilos de una letra, que se ven aparte de lo que hay por revisar. */
const estiloAbierto = () => estilos.find((estilo) => location.hash.slice(1) === estilo.id && ejemplosDe(estilo).length)

/** Pasó su día. No quiere decir que saliera: la app no lee TikTok. */
const pasoSuDia = ({ plan }) => plan && new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }) >= `${plan.fecha} ${plan.hora}`
/** En qué punto está cada guía. Cada una cae en el primer grupo que le toca. */
const GRUPOS = [
  ['POR REVISAR', ({ decision }) => decision.estado === 'pendiente'],
  ['EN CAMBIOS', ({ decision }) => decision.estado === 'cambios'],
  ['SU DÍA YA PASÓ', pasoSuDia],
  ['APROBADAS CON FECHA', ({ plan }) => plan],
  ['APROBADAS SIN FECHA', () => true],
]
const saleAntes = (a, b) => (a.plan ? `${a.plan.fecha} ${a.plan.hora}` : '9').localeCompare(b.plan ? `${b.plan.fecha} ${b.plan.hora}` : '9')

function pintarLetra(letra) {
  const { nombre, estilo: id } = TIPOS[letra]
  const suyas = deTipo(letra).sort(saleAntes) // lo que sale antes, primero
  const grupos = GRUPOS.map(([titulo, cumple]) => ({ titulo, cumple, guias: [] }))
  for (const guia of suyas) grupos.find(({ cumple }) => cumple(guia)).guias.push(guia)
  grupos.push(...grupos.splice(2, 1)) // lo que ya pasó va al final
  vista.replaceChildren(el('section', { class: 'abc' }, lasLetras(letra),
    el('header', {}, el('h1', {}, nombre),
      buscar(id) && el('button', { class: 'boton', type: 'button', onclick: () => ir(id) }, 'ESTILOS')),
    ...grupos.filter(({ guias }) => guias.length).map(({ titulo, guias }) => el('section', { class: 'grupo', 'aria-label': titulo.toLowerCase() },
      el('h2', {}, `${titulo} `, el('span', {}, String(guias.length))), el('ul', { class: 'guias' }, ...guias.map(fichaDeGuia)))),
    !suyas.length && el('div', { class: 'vacio' }, plantilla('t-barca'), el('h2', {}, 'EN CAMINO'), el('p', {}, 'Todavía no hay ninguna por revisar.'))))
}

function fichaDeGuia(pieza) {
  const portada = mini(pieza, 1)
  const cuandoSale = pieza.plan ? `${pieza.decision.estado !== 'aprobada' ? 'para' : pasoSuDia(pieza) ? 'salía' : 'sale'} el ${cuando(pieza.plan)}` : 'sin fecha'
  return el('li', {}, el('button', { class: 'carta', type: 'button', onclick: () => ir(pieza.id, portada) },
    portada, etiqueta(pieza), el('h3', {}, pieza.titulo), el('span', { class: pieza.plan && 'con-fecha' }, cuandoSale)))
}

/** Los tres estilos de una letra, con el carrusel entero de cada uno. */
function pintarEstilo(estilo) {
  darPorVisto(estilo)
  const { hilo } = estilo
  vista.replaceChildren(el('section', { class: 'abc' },
    el('header', {}, el('button', { class: 'flecha', type: 'button', 'aria-label': `Volver a ${nombreDe(estilo).toLowerCase()}`, onclick: () => irALetra(tipoDelEstilo(estilo)) }, icono(FLECHA.izquierda)),
      el('h1', {}, 'LOS TRES ESTILOS'),
      hilo.length > 0 && el('button', { class: 'boton', type: 'button', onclick: () => verMensajes(estilo) }, `NOTAS ${hilo.length}`)),
    el('p', {}, `Son pruebas de ${nombreDe(estilo).toLowerCase()}: no se publican. Toca cualquier lámina para ver el carrusel entero.`),
    ...estilo.laminas.map((_, i) => tiraDeOpcion(estilo, i + 1))))
}

const mini = (pieza, n) => el('img', { src: imagen(pieza, n), alt: '', width: 1080, height: 1350, loading: 'lazy', decoding: 'async' })

/** Una opción con todas sus láminas a la vista. */
function tiraDeOpcion(estilo, n) {
  const { nombre } = estilo.laminas[n - 1]
  const ejemplo = ejemploDe(estilo, n)
  const elegida = opcionElegida(estilo) === n
  const abrir = (i) => { lamina = empezarEn = i; ir(ejemplo.id) }
  return el('section', { class: elegida ? 'opcion elegida' : 'opcion', 'aria-label': `Opción ${n}: ${nombre}` },
    el('h2', {}, el('b', {}, String(n)), nombre, elegida && el('span', {}, icono(TRAZO.si), `elegida${estilo.decision.autor ? ` por ${estilo.decision.autor}` : ''}`)),
    ejemplo
      ? el('ul', { class: 'laminas' }, ...ejemplo.laminas.map(({ alt }, i) => el('li', {}, el('button', { type: 'button', 'aria-label': `Abrir en la lámina ${i + 1}: ${alt}`, onclick: () => abrir(i) }, mini(ejemplo, i + 1)))))
      : el('ul', { class: 'laminas' }, el('li', {}, el('button', { type: 'button', 'aria-label': `Abrir ${nombre}`, onclick: () => irAOpcion(estilo, n) }, mini(estilo, n)))),
    ejemplo && el('button', { class: 'boton', type: 'button', onclick: () => abrir(0) }, `VER LAS ${ejemplo.laminas.length} LÁMINAS`, sinVer(ejemplo.id) && el('span', { class: 'punto' }, 'SIN VER')))
}

/** Lo hablado sobre un estilo. Las notas nuevas se dejan dentro de cada carrusel. */
function verMensajes(estilo) {
  $('panel-titulo').textContent = nombreDe(estilo)
  $('panel-cuerpo').replaceChildren(el('ul', { class: 'hilo', 'aria-label': 'Comentarios' }, ...estilo.hilo.map((mensaje) => notaPegada(mensaje, false, estilo))))
  panel.showModal()
  panel.scrollTop = 0
}

/** El carrusel entero de esa opción o, si todavía no lo hay, su portada. */
function irAOpcion(estilo, n) {
  const ejemplo = ejemploDe(estilo, n)
  if (!ejemplo) lamina = empezarEn = n - 1
  ir((ejemplo ?? estilo).id)
}

let empezarEn = 0 // la opción que se ha tocado en la lista de estilos

/** Lo que hay debajo de un estilo: una nota sobre la opción que se mira, o quedarse con ella. */
function barraDeEstilo(pieza, nuevo) {
  const { estado, autor, opcion } = pieza.decision
  const fila = el('div', { class: nuevo ? 'fila aparece' : 'fila' }, botonNota(pieza, 'contestar', 'NOTA'))
  if (estado !== 'aprobada') {
    fila.append(el('button', { class: 'boton lleno', type: 'button', onclick: () => decidir(pieza, { estado: 'aprobada', opcion: lamina + 1 }) },
      icono(TRAZO.si), el('span', { id: 'elijo' }, `ELIJO LA ${lamina + 1}`)))
    return conEstado(null, fila)
  }
  const otro = sinElegir()[0]
  fila.append(el('button', { class: 'boton lleno', type: 'button', onclick: () => otro ? ir(otro.id) : ir('abc') }, otro ? 'SIGUIENTE' : 'VOLVER'))
  return conEstado(lineaDeEstado(pieza, `ELEGIDA LA ${opcion}`, autor && `por ${autor}`, 'cambiar'), fila)
}

/** Debajo del carrusel de una opción: pasar a las otras para comparar, o quedarse con esta. */
function barraDeEjemplo(pieza, nuevo) {
  const { de, opcion } = pieza.ejemplo
  const estilo = buscar(de)
  const elegida = estilo && opcionElegida(estilo)
  const fila = el('div', { class: nuevo ? 'fila aparece' : 'fila' }, botonNota(pieza, 'contestar', 'NOTA'),
    elegida === opcion || !estilo
      ? el('button', { class: 'boton lleno', type: 'button', onclick: () => volverDe(pieza) }, 'VOLVER')
      : el('button', { class: 'boton lleno', type: 'button', onclick: () => decidir(estilo, { estado: 'aprobada', opcion }, pieza) }, icono(TRAZO.si), `ELIJO LA ${opcion}`))
  if (!estilo) return conEstado(null, fila)
  return conEstado(el('div', { class: 'opciones', role: 'group', 'aria-label': `Opciones de ${nombreDe(estilo).toLowerCase()}` },
    el('span', { 'aria-hidden': 'true' }, 'opción'),
    ...estilo.laminas.map(({ nombre }, i) => el('button', {
      type: 'button', 'aria-pressed': String(i + 1 === opcion), 'aria-label': `Opción ${i + 1}: ${nombre}${elegida === i + 1 ? ', elegida' : ''}`,
      onclick: () => i + 1 !== opcion && irAOpcion(estilo, i + 1),
    }, String(i + 1), elegida === i + 1 && icono(TRAZO.si)))), fila)
}

/** De una en una: se pasa con el dedo o con las flechas. */
function conFlechas(cartas) {
  const flecha = (paso, nombre, trazo) => el('button', {
    class: 'flecha', type: 'button', 'aria-label': nombre,
    onclick: () => cartas.scrollBy({ left: paso * cartas.clientWidth, behavior: sinMovimiento.matches ? 'instant' : 'smooth' }),
  }, icono(trazo))
  const antes = flecha(-1, 'Anterior', FLECHA.izquierda)
  const despues = flecha(1, 'Siguiente', FLECHA.derecha)
  const revisar = () => {
    antes.disabled = cartas.scrollLeft < 5
    despues.disabled = cartas.scrollLeft > cartas.scrollWidth - cartas.clientWidth - 5
  }
  cartas.addEventListener('scroll', revisar, { passive: true })
  antes.disabled = true
  return el('div', { class: 'turno' }, antes, cartas, despues)
}

function contenidoPestana() {
  const lista = deEstado(pestana)
  if (lista.length) {
    const cartas = el('ul', { class: `cartas ${modoLista}` }, ...lista.map(carta))
    return modoLista === 'una' && lista.length > 1 ? conFlechas(cartas) : cartas
  }
  const { vacio } = PESTANAS.find((p) => p.estado === pestana)
  return el('div', { class: 'vacio' }, plantilla('t-barca'), el('h2', {}, vacio))
}

/** Las mismas portadas se mueven a su sitio nuevo: si se volvieran a crear, parpadearían. */
function cambiarForma() {
  const cartas = vista.querySelector('.cartas')
  if (!cartas) return
  const lista = [...cartas.querySelectorAll('img')]
  const nombrar = (con) => lista.forEach((portada, i) => {
    const { top, bottom, left, right } = portada.getBoundingClientRect()
    const seVe = bottom > 0 && top < innerHeight && right > 0 && left < innerWidth
    portada.style.viewTransitionName = con && seVe ? `portada-${i}` : ''
  })
  const cambiar = () => {
    cartas.className = `cartas ${modoLista} puestas`
    const hueco = el('div')
    vista.lastElementChild.replaceWith(hueco)
    hueco.replaceWith(modoLista === 'una' && lista.length > 1 ? conFlechas(cartas) : cartas)
  }
  if (!document.startViewTransition || sinMovimiento.matches) return cambiar()
  nombrar(true)
  const transicion = document.startViewTransition(() => { cambiar(); nombrar(true) })
  transicion.ready.catch(() => {})
  transicion.finished.catch(() => {}).then(() => nombrar(false))
}

function selectorDeLista() {
  const botones = Object.entries(LISTAS).map(([modo, [nombre, trazo]]) => el('button', {
    type: 'button', 'aria-label': nombre, 'aria-pressed': String(modo === modoLista),
    onclick: (evento) => {
      modoLista = modo
      localStorage.setItem('lista', modo)
      for (const boton of botones) boton.setAttribute('aria-pressed', String(boton === evento.currentTarget))
      cambiarForma()
    },
  }, icono(trazo)))
  return el('div', { class: 'formas', role: 'group', 'aria-label': 'Tamaño de las portadas' }, ...botones)
}

function selectorDeOrden() {
  const botones = Object.entries(ORDENES).map(([clave, nombre]) => el('button', {
    type: 'button', 'aria-pressed': String(clave === orden),
    onclick: (evento) => {
      orden = clave
      localStorage.setItem('orden', clave)
      for (const boton of botones) boton.setAttribute('aria-pressed', String(boton === evento.currentTarget))
      vista.lastElementChild.replaceWith(contenidoPestana())
    },
  }, nombre))
  return el('div', { class: 'orden', role: 'group', 'aria-label': 'Qué álbumes salen primero' }, ...botones)
}

function pintarLista() {
  const botones = PESTANAS.map(({ estado, nombre }) => {
    const total = deEstado(estado).length
    return el('button', {
      type: 'button',
      'aria-pressed': String(estado === pestana),
      onclick: (evento) => {
        if (estado === pestana) return
        pestana = estado
        for (const boton of evento.currentTarget.parentNode.children) {
          boton.setAttribute('aria-pressed', String(boton === evento.currentTarget))
        }
        vista.lastElementChild.replaceWith(contenidoPestana())
      },
    }, total ? `${nombre} ${total}` : nombre)
  })
  const idea = el('button', { class: 'boton tengo-idea', type: 'button', onclick: () => ir('ideas') }, icono(BOMBILLA), 'TENGO UNA IDEA')
  vista.replaceChildren(titular('LO QUE VIENE'), ...[lasLetras(), idea, avisoDeCambios()].filter(Boolean), el('nav', { class: 'pestanas', 'aria-label': 'Estado' }, ...botones), el('div', { class: 'mandos' }, selectorDeOrden(), selectorDeLista()), contenidoPestana())
}

/* ---------- Calendario ---------- */

async function enviarPlan(ruta, cuerpo) {
  try {
    return await pedir(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...cuerpo, autor: quien }) })
  } catch (error) {
    throw new Error(error.estado === 409 ? 'Ese día se acaba de llenar.' : 'No se ha guardado. Prueba otra vez.')
  }
}

function elCalendario() {
  calendario ??= crearCalendario({
    barca: () => plantilla('t-barca'),
    datos: () => ({ piezas, dias }),
    imagen,
    dialogo: $('dia'),
    abrir: (id) => { $('dia').close(); ir(id) },
    guardarPlan: (pieza, plan) => enviarPlan(`/estudio/plan/${pieza.id}`, plan ?? {}),
    alPoner(pieza) {
      if (abierta() === pieza) pintarDecision(pieza, false)
      vista.querySelector('.barra .lleno')?.focus({ preventScroll: true })
      anunciar(pieza.plan ? `Sale el ${cuando(pieza.plan)}` : 'Sin fecha')
    },
    guardarDia: (fecha, listo) => enviarPlan('/estudio/dias', { fecha, listo }).then(() => quien),
    conTransicion,
    quieto: () => sinMovimiento.matches,
    anunciar,
  })
  return calendario
}

function pintarCalendario() {
  elCalendario().pintar()
  vista.replaceChildren(calendario.nodo)
  darPorVisto({ id: 'calendario' })
}

/* ---------- Web ---------- */

/** El botón WEB abre la web publicada aparte. Aquí, detrás, quedan las notas: se ven al volver. */
function pintarWeb(nuevo) {
  const notas = web.hilo.toReversed() // la más nueva, arriba
  vista.replaceChildren(el('section', { class: 'ideas' }, titular('LA WEB'),
    el('p', {}, '¿Has visto algo que cambiarías? Cuéntamelo aquí.'),
    el('div', { class: 'lanzar' },
      el('button', { class: 'boton lleno', type: 'button', onclick: () => abrirHoja(web, 'contestar') }, icono(TRAZO.micro), 'COMENTAR'),
      el('a', { class: 'boton', href: LA_WEB, target: '_blank', rel: 'noopener' }, 'VER LA WEB')),
    notas.length > 0 && el('ul', { class: 'hilo', 'aria-label': 'Notas de la web' }, ...notas.map((mensaje, i) => notaPegada(mensaje, nuevo && !i, web)))))
  darPorVisto(web)
}

/* ---------- Actividad ---------- */

async function pintarActividad() {
  const yaEstaba = vista.querySelector('.actividad')
  const cuerpo = el('div', {})
  if (!yaEstaba) vista.replaceChildren(el('section', { class: 'ideas actividad' }, titular('QUÉ HA HECHO ANDREA'), cuerpo))
  const ensenar = (...nodos) => vista.querySelector('.actividad')?.lastElementChild.replaceChildren(...nodos)
  const cambiar = (datos) => pedir('/estudio/actividad', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
  const activar = async () => {
    await cambiar({}).catch(() => {})
    pintarActividad()
  }
  try {
    const { sucesos, acceso } = await pedir('/estudio/actividad')
    if (sucesos) {
      const otro = el('button', {
        class: 'enlace', type: 'button',
        onclick: () => cambiar({ otro: true }).then(() => otro.replaceWith(el('p', { role: 'status' }, 'Tienes 10 minutos: abre esta misma pantalla en el otro aparato y toca ACTIVAR AQUÍ.')), () => {}),
      }, 'verlo también en otro aparato')
      ensenar(...pintarRegistro(sucesos, { piezaDe: (id) => fichaSuelta(id) ?? buscar(id), ir: (id) => ir(id === videos?.pregunta.id ? 'videos' : id), otro }))
    } else {
      ensenar(
        el('p', {}, acceso === 'libre' ? 'Para que solo lo veas tú, se queda ligado a este aparato.' : 'Ya está activado en otro aparato. Ábrelo allí, toca «verlo también en otro aparato» y luego vuelve aquí.'),
        el('div', { class: 'lanzar' }, el('button', { class: 'boton lleno', type: 'button', onclick: activar }, 'ACTIVAR AQUÍ')))
    }
  } catch {
    if (!yaEstaba) ensenar(el('p', { class: 'aviso', role: 'alert' }, 'No se ha podido cargar. Prueba otra vez.'))
  }
}

/* ---------- Ideas ---------- */

function pintarLasIdeas(nuevo) {
  vista.replaceChildren(pintarIdeas({
    hilo: ideas.hilo,
    nuevo,
    conMicro: hayMicro,
    titulo: titular('IDEAS'),
    barca: () => plantilla('t-barca'),
    deVideos: videos && el('button', { class: 'boton de-videos', type: 'button', onclick: () => ir('videos') }, videos.titulo, sinVotar(videos, ideas.hilo, quien).length > 0 && el('span', { class: 'sello' }, `${sinVotar(videos, ideas.hilo, quien).length} SIN VOTAR`)),
    deEnvios: sePuedeMandar && el('button', { class: 'boton de-videos', type: 'button', onclick: () => ir('envios') }, 'MANDAR FOTOS Y VÍDEOS'),
    lanzar({ hablando, sobre }) {
      abrirHoja(ideas, 'idea', { sobre })
      if (hablando) grabar()
      else $('nota').focus()
    },
  }))
  darPorVisto(ideas)
}

/* ---------- Fotos y vídeos ---------- */

const envios = crearEnvios({ pedir, quien: () => quien, titulo: () => titular('FOTOS Y VÍDEOS'), anunciar, volver: () => ir('ideas') })

/* ---------- Ideas de vídeos ---------- */

const videoAbierto = () => videos?.ideas.find(({ id }) => location.hash === `#${id}`)
const enVideos = () => Boolean(videos && (location.hash === '#videos' || videoAbierto()))
/** Lo que no es un álbum pero tiene conversación o avisos. */
function fichaSuelta(id) {
  if (id === 'calendario') return { titulo: 'CALENDARIO' }
  if (id === web.id) return web
  if (id === ideas.id) return ideas
  if (!videos) return undefined
  if (id === 'videos') return { titulo: videos.titulo, suelta: true, avisos: { respuesta: 'hay respuesta a lo que dijiste', pareja: 'ha dicho qué le parecen' } }
  const una = [videos.pregunta, ...videos.ideas].find((idea) => idea.id === id)
  return una && { titulo: una.titulo, suelta: true }
}

function pintarLosVideos() {
  const comun = {
    videos, hilo: ideas.hilo, quien, personas: PERSONAS, ir, votar, sePuedeMandar,
    contar({ hablando, ...sitio }) {
      abrirHoja(ideas, 'idea', sitio)
      if (hablando) grabar()
    },
  }
  const una = videoAbierto()
  vista.replaceChildren(una ? pintarVideo(una, comun) : pintarVideos({ ...comun, conMicro: hayMicro, titulo: titular(videos.titulo) }))
  darPorVisto({ id: 'videos' })
}

async function votar(sobre, voto) {
  if (ocupado) return
  ocupado = true
  try {
    ideas.hilo = (await publicar(ideas, 'mensajes', { sobre, voto })).hilo
    if (videoAbierto()?.id !== sobre) return
    pintarLosVideos()
    vista.querySelector(`.votar [data-voto=${voto}]`).classList.add('salta')
    vista.querySelector('.votar [aria-pressed=true]').focus({ preventScroll: true })
    anunciar('Voto guardado')
  } catch {
    const aviso = vista.querySelector('.votar .aviso')
    if (aviso) aviso.textContent = 'No se ha guardado. Prueba otra vez.'
  } finally {
    ocupado = false
  }
}

/** Los dos van juntos, arriba a la derecha, en todas las pantallas. */
function campanaYLogo() {
  const juntos = document.createDocumentFragment()
  for (const boton of document.querySelectorAll('.cabecera :is(.campana, .inicio)')) juntos.append(boton.cloneNode(true))
  return juntos
}

const avisos = crearAvisos({
  dialogo: $('avisos'),
  quien: () => quien,
  lista: misNovedades,
  ficha: (id) => fichaSuelta(id) ?? buscar(id),
  portada: (pieza) => imagen(pieza, 1),
  otra: () => PERSONAS.find((nombre) => nombre !== quien),
  barca: () => plantilla('t-barca'),
  ir: (id) => ir(id),
  pedir,
  refrescar: () => cargar(),
})

/* ---------- Pieza ---------- */

/** El perfil enseña primero lo último. Se conserva dónde se ha colocado cada portada. */
function prepararRejilla() {
  if (piezas.every(({ id }) => rejilla.includes(id)) && rejilla.every((id) => !id || piezas.some((pieza) => pieza.id === id))) return
  const ids = piezas.map(({ id }) => id).reverse().slice(0, HUECOS)
  rejilla = Array.from({ length: HUECOS }, (_, i) => ids[i] ?? null)
}

/** Cada fila del perfil: un destino y la misma opción de las dos columnas nuevas. */
function rejillaDeEstilos() {
  const guias = deTipo('A')
  return Array.from({ length: HUECOS }, (_, i) => {
    const n = Math.floor(i / 3) + 1
    const suya = i % 3 ? estilos[(i % 3) - 1] : guias[n - 1]
    if (!suya || (i % 3 && !suya.laminas[n - 1])) return null
    return { id: i % 3 ? `${suya.id}-${n}` : suya.id, titulo: suya.titulo, src: imagen(suya, i % 3 ? n : 1) }
  })
}

function crearVisor(pieza, inicial, alCambiar) {
  if (pieza.video) {
    return crearClip({ portada: imagen(pieza, pieza.laminas.length), titulo: pieza.titulo, direccion: async () => (await pedir(`/estudio/clip/${pieza.id}/${pieza.version}`)).url })
  }
  const laminas = pieza.laminas.map(({ alt }, i) => ({ src: imagen(pieza, i + 1), alt: alt || `Diapositiva ${i + 1}` }))
  const quieto = () => sinMovimiento.matches
  if (modoVista === 'publicacion') return crearPublicacion({ laminas, inicial, limpia, texto: pieza.texto, etiquetas: pieza.etiquetas, alCambiar, quieto })
  if (modoVista === 'revista') return crearLibro({ laminas, inicial, alCambiar, quieto, sencillo: esEstilo(pieza) }) // de una en una, para saber cuál se elige
  if (esEstilo(pieza)) return crearPerfil({ actual: `${pieza.id}-${inicial + 1}`, rejilla: rejillaDeEstilos() })
  if (pieza.ejemplo) return crearPerfil({ actual: `${pieza.ejemplo.de}-${pieza.ejemplo.opcion}`, rejilla: rejillaDeEstilos() })
  prepararRejilla()
  return crearPerfil({
    actual: pieza.id,
    rejilla: rejilla.map((id) => {
      const suya = piezas.find((otra) => otra.id === id)
      return suya && { id, titulo: suya.titulo, src: imagen(suya, 1) }
    }),
    alMover(hueco) {
      const antes = rejilla.indexOf(pieza.id)
      if (antes >= 0) rejilla[antes] = null
      rejilla[hueco] = pieza.id
      conTransicion(() => (real.open ? pintarReal(pieza) : cambiarVisor(pieza)), () => (real.open ? real : vista).querySelector('.esta'))
    },
  })
}

function abrirVisor(pieza, inicial) {
  if (pieza.video) {
    visor?.destruir()
    lamina = 0
    visor = crearVisor(pieza, inicial)
    return [el('div', { class: 'escena' }, visor.nodo)]
  }
  const total = pieza.laminas.length
  const contador = el('output', { class: 'cuenta', 'aria-live': 'polite' })
  const anterior = el('button', { class: 'flecha anterior', type: 'button', 'aria-label': 'Página anterior', onpointerdown: sinCerrarTeclado, onmousedown: sinCerrarTeclado, onclick: () => visor.pasar(-1) }, icono(FLECHA.izquierda))
  const siguiente = el('button', { class: 'flecha siguiente', type: 'button', 'aria-label': 'Página siguiente', onpointerdown: sinCerrarTeclado, onmousedown: sinCerrarTeclado, onclick: () => visor.pasar(1) }, icono(FLECHA.derecha))
  visor?.destruir()
  visor = crearVisor(pieza, inicial, ({ visibles, avance, primera, final, cambia }) => {
    // La barca navega por la barra según se avanza.
    vista.querySelector('.rumbo')?.style.setProperty('transform', `translateX(${avance * 100}%)`)
    rumbo = avance
    anterior.disabled = primera
    siguiente.disabled = final
    if (!cambia) return
    lamina = visibles[0]
    aLaVista = visibles.map((n) => n + 1)
    contador.textContent = `${visibles.map((n) => n + 1).join(' y ')} de ${total}`
    if ($('elijo')) $('elijo').textContent = `ELIJO LA ${lamina + 1}`
    if (escribiendo()) pintarDonde()
  })
  const ampliar = modoVista !== 'revista' && el('button', {
    class: 'flecha ampliar', type: 'button', 'aria-label': 'Ver a pantalla completa', onclick: () => { pintarReal(pieza); real.showModal(); colocarReal() },
  }, icono(AMPLIAR))
  return [anterior, el('div', { class: 'escena' }, visor.nodo, ampliar, botonLimpiar(pieza)), siguiente, contador]
}

/** Quita la interfaz de TikTok para ver solo la foto, y la vuelve a poner. */
function botonLimpiar(pieza) {
  if (modoVista !== 'publicacion') return null
  return el('button', {
    class: 'flecha limpiar', type: 'button', 'aria-pressed': String(limpia), 'aria-label': 'Ver solo la foto, sin los botones de TikTok',
    onclick: () => {
      limpia = !limpia
      localStorage.setItem('limpia', limpia ? '1' : '')
      conTransicion(() => {
        if (real.open) { pintarReal(pieza); colocarReal() } else cambiarVisor(pieza)
        ;(real.open ? real : vista).querySelector('.limpiar').focus({ preventScroll: true })
      })
    },
  }, icono(OJO))
}

/** La misma vista a pantalla completa: en el móvil se ve al tamaño que tendrá en TikTok. */
let colocarReal
function pintarReal(pieza) {
  const copia = crearVisor(pieza, lamina, ({ visibles, cambia }) => { if (cambia) lamina = visibles[0] })
  colocarReal = copia.colocar
  $('real-cuerpo').replaceChildren(copia.nodo, ...[botonLimpiar(pieza)].filter(Boolean))
}

function selectorDeVista(pieza) {
  return el('nav', { class: 'vistas', 'aria-label': 'Cómo verlo' }, ...Object.entries(VISTAS).map(([modo, nombre]) => el('button', {
    type: 'button',
    'data-modo': modo,
    'aria-pressed': String(modo === modoVista),
    onclick: () => {
      if (modo === modoVista) return
      modoVista = modo
      localStorage.setItem('vista', modo)
      conTransicion(() => cambiarVisor(pieza))
    },
  }, nombre)))
}

function barcaDeRumbo() {
  const nodo = el('div', { class: 'rumbo', 'aria-hidden': 'true' }, plantilla('t-barca'))
  nodo.style.transform = `translateX(${rumbo * 100}%)`
  return nodo
}

/** Siempre a mano, también después de la primera nota. */
const botonNota = (pieza, nuevoModo, rotulo) => el('button', { class: 'boton', type: 'button', onclick: () => abrirHoja(pieza, nuevoModo) },
  icono(TRAZO.micro), el('span', { id: 'pedir-cambio', 'data-rotulo': rotulo }, borrador(pieza.id) ? 'SEGUIR NOTA' : rotulo))

const lineaDeEstado = (pieza, estado, detalle, deshacer) => el('p', { class: 'hecho' }, el('b', {}, estado), detalle && ` ${detalle}`, ' · ',
  el('button', { class: 'enlace', type: 'button', onclick: () => decidir(pieza, { estado: 'pendiente' }) }, deshacer))

const conEstado = (linea, fila) => el('div', { class: 'barra' },
  ...[barcaDeRumbo(), plantilla('t-ola'), el('p', { class: 'aviso', role: 'alert' }), linea, fila].filter(Boolean))

function barra(pieza, nuevo) {
  if (esEstilo(pieza)) return barraDeEstilo(pieza, nuevo)
  if (pieza.ejemplo) return barraDeEjemplo(pieza, nuevo)
  const { estado, autor } = pieza.decision
  let linea
  const fila = el('div', { class: nuevo ? 'fila aparece' : 'fila' })
  if (estado === 'pendiente') {
    fila.append(
      botonNota(pieza, 'cambios', 'CAMBIAR ALGO'),
      el('button', { class: 'boton lleno', type: 'button', onclick: () => decidir(pieza, { estado: 'aprobada' }) }, icono(TRAZO.si), 'SÍ, ME GUSTA'),
    )
  } else {
    const porVer = deEstado('pendiente')
    const siguiente = porVer.find((otra) => tipoDe(otra) === tipoDe(pieza)) ?? porVer[0]
    const ponerFecha = estado === 'aprobada' && !pieza.plan
    linea = lineaDeEstado(pieza, estado === 'aprobada' ? 'APROBADA' : 'CAMBIOS PEDIDOS', estado === 'aprobada' && autor && `por ${autor}`, 'deshacer')
    fila.append(
      botonNota(pieza, 'contestar', estado === 'aprobada' ? 'AÑADIR NOTA' : 'OTRO CAMBIO'),
      el('button', { class: 'boton lleno', type: 'button', onclick: () => (ponerFecha ? elCalendario().elegirDia(pieza.id) : ir(siguiente?.id ?? desde)) },
        ponerFecha ? 'ELEGIR DÍA' : siguiente ? 'SIGUIENTE' : 'VOLVER'),
    )
  }
  const barraEntera = conEstado(linea, fila)
  if (estado === 'aprobada' && pieza.plan) {
    fila.before(el('p', { class: 'hecho sale' }, el('b', {}, pasoSuDia(pieza) ? 'SALÍA' : 'SALE'), ` ${breve(pieza.plan.fecha)}, ${pieza.plan.hora} · `,
      el('button', { class: 'enlace', type: 'button', onclick: () => elCalendario().elegirDia(pieza.id) }, pasoSuDia(pieza) ? '¿no salió?' : 'cambiar día')))
  }
  if (pieza.anterior) fila.before(el('p', { class: 'hecho version' }, el('b', {}, 'NUEVA VERSIÓN'), ` ${deLaAnterior(pieza)}`))
  return barraEntera
}

/** Las notas anteriores a las firmas no llevan autor. */
function notaPegada({ de, texto, lamina: n, autor, lugar }, nueva, pieza) {
  const donde = lugar ? lugar.titulo.toUpperCase() : n ? nombreLamina(pieza, n) : 'EN GENERAL'
  const firma = de === 'claude' ? 'CLAUDE' : [autor?.toUpperCase(), donde].filter(Boolean).join(' · ')
  return el('li', { class: `nota ${de}${nueva ? ' nuevo' : ''}` }, el('b', {}, firma), texto,
    lugar && el('a', { class: 'enlace', href: LA_WEB + lugar.ruta, target: '_blank', rel: 'noopener' }, lugar.trozo ? `ver «${lugar.trozo}»` : 'ver la página'))
}

/** La conversación vive en el panel. El botón de la cabecera avisa de que la hay. */
function pintarHilo(pieza, nuevo) {
  const { hilo } = pieza
  $('pegado').replaceChildren(...(hilo.length ? [
    el('ul', { class: 'hilo', 'aria-label': 'Comentarios' }, ...hilo.map((mensaje, i) => notaPegada(mensaje, nuevo && i === hilo.length - 1, pieza))),
    hilo.at(-1).de !== 'claude' && el('p', { class: 'recibida' }, icono(TRAZO.si), 'Recibida. Claude te contesta aquí.'),
    el('button', { class: 'boton contestar', type: 'button', onclick: () => { panel.close(); abrirHoja(pieza, 'contestar') } }, icono(TRAZO.micro),
      hilo.at(-1).de === 'claude' ? 'CONTESTAR' : 'AÑADIR ALGO MÁS'),
  ] : []))
  const boton = $('abrir-panel')
  boton.textContent = hilo.length ? `NOTAS ${hilo.length}` : 'TEXTO'
  boton.classList.toggle('lleno', hilo.at(-1)?.de === 'claude')
  boton.classList.toggle('salta', Boolean(nuevo))
}

function pintarPanel(pieza) {
  $('panel-titulo').textContent = pieza.titulo
  $('panel-cuerpo').replaceChildren(
    el('p', { class: 'sub' }, pieza.subtitulo),
    el('div', { id: 'pegado' }),
    ...(pieza.datos.length ? [el('ul', { class: 'sellos' }, ...pieza.datos.map(({ valor, nota }) => el('li', {}, el('b', { class: valor.length > 7 && 'largo' }, valor), nota)))] : []),
    el('h3', {}, 'EL TEXTO'), el('p', { class: 'texto' }, pieza.texto),
    ...(pieza.etiquetas ? [el('p', { class: 'etiquetas' }, pieza.etiquetas)] : []),
  )
}

/** Todo cabe en una pantalla: el visor ocupa lo que dejan libre la cabecera y los botones. */
/** Cambia solo el visor. El mar, la barca y el título siguen donde estaban, sin volver a empezar. */
function cambiarVisor(pieza) {
  const articulo = vista.querySelector('.pieza')
  articulo.dataset.vista = modoVista
  articulo.toggleAttribute('data-limpia', modoVista === 'publicacion' && limpia)
  for (const boton of articulo.querySelectorAll('.vistas button')) boton.setAttribute('aria-pressed', String(boton.dataset.modo === modoVista))
  for (const viejo of articulo.querySelectorAll(':scope > :is(.flecha, .escena, .cuenta)')) viejo.remove()
  articulo.querySelector('.encabezado').after(...abrirVisor(pieza, lamina))
  visor.colocar?.()
  pintarDecision(pieza, false)
}

let desde = '' // la pantalla desde la que se abrió el álbum
const volverDe = ({ ejemplo, tipo }) => ir(ejemplo && buscar(ejemplo.de) ? ejemplo.de : tipo ? 'abc' : desde)

function pintarPieza(pieza) {
  const inicial = vista.querySelector('.pieza')?.dataset.id === pieza.id ? lamina : empezarEn
  empezarEn = 0
  darPorVisto(pieza)
  pintarPanel(pieza)
  vista.replaceChildren(el('article', { class: 'pieza', 'data-id': pieza.id, 'data-vista': pieza.video ? 'clip' : modoVista, 'data-limpia': modoVista === 'publicacion' && limpia },
    el('header', { class: 'encabezado' },
      el('button', { class: 'flecha', type: 'button', 'aria-label': 'Ver todas', onclick: () => volverDe(pieza) }, icono(FLECHA.izquierda)),
      el('div', { class: 'rotulo' }, el('h1', { class: pieza.titulo.length > 9 && 'largo' }, pieza.titulo), firma()),
      el('button', { id: 'abrir-panel', class: 'boton', type: 'button', onclick: () => { panel.showModal(); panel.scrollTop = 0 } }),
      campanaYLogo(),
      !pieza.video && selectorDeVista(pieza)),
    ...abrirVisor(pieza, inicial),
    el('div', { id: 'decision' }),
  ))
  vista.querySelector('h1').style.setProperty('--letras', Math.max(...pieza.titulo.split(/\s+/).map(({ length }) => length)))
  visor.colocar?.()
  pintarDecision(pieza, false)
}

/** Repinta solo lo que cambia al decidir, para no perder la diapositiva en la que se estaba. */
function pintarDecision(pieza, nuevo) {
  const { estado } = pieza.decision
  const escena = vista.querySelector('.escena')
  escena.querySelector('.tampon')?.remove()
  escena.classList.toggle('golpe', nuevo && estado === 'aprobada')
  if (estado === 'aprobada' && !esEstilo(pieza)) escena.append(el('div', { class: nuevo ? 'tampon nuevo' : 'tampon', 'aria-hidden': 'true' }, 'APROBADA'))
  pintarHilo(pieza, nuevo && estado === 'cambios')
  $('decision').replaceChildren(barra(pieza, nuevo))
  if (nuevo && estado === 'aprobada') zarpar()
}

/** La barca cruza la pantalla al aprobar. */
function zarpar() {
  if (sinMovimiento.matches) return
  const barca = el('div', { class: 'travesia', 'aria-hidden': 'true' }, plantilla('t-barca'))
  vista.querySelector('.barra').prepend(barca)
  barca.animate(
    [{ transform: 'translateX(-160px)' }, { transform: `translateX(${innerWidth + 20}px)` }],
    { duration: 2400, delay: 220, fill: 'backwards', easing: 'cubic-bezier(.77, 0, .175, 1)' },
  ).finished.then(() => barca.remove(), () => barca.remove())
}

const publicar = (pieza, ruta, cuerpo) => pedir(`/estudio/piezas/${pieza.id}/${ruta}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ ...cuerpo, autor: quien }),
})

async function contestar(pieza, cuerpo) {
  if (ocupado) return false
  ocupado = true
  $('hoja-aviso').textContent = ''
  try {
    pieza.hilo = (await publicar(pieza, 'mensajes', cuerpo)).hilo
    hoja.close()
    if (abierta() === pieza) pintarHilo(pieza, true)
    if (pieza === web && location.hash === '#web') pintarWeb(true)
    if (pieza === ideas && enVideos()) pintarLosVideos()
    if (pieza === ideas && location.hash === '#ideas') pintarLasIdeas(!cuerpo.sobre)
    anunciar(pieza === ideas ? 'Idea enviada' : 'Comentario enviado')
    return true
  } catch {
    $('hoja-aviso').textContent = 'No se ha enviado. Prueba otra vez.'
    return false
  } finally {
    ocupado = false
  }
}

async function decidir(pieza, decision, enPantalla = pieza) {
  if (ocupado) return false
  ocupado = true
  const aviso = hoja.open ? $('hoja-aviso') : vista.querySelector('.barra .aviso')
  aviso.textContent = ''
  try {
    Object.assign(pieza, await publicar(pieza, 'decision', { ...decision, version: pieza.version }))
    if (hoja.open) hoja.close()
    if (abierta() === enPantalla) pintarDecision(enPantalla, true)
    anunciar({ aprobada: esEstilo(pieza) ? 'Elegida' : 'Aprobada', cambios: 'Cambios enviados', pendiente: 'Vuelve a estar por revisar' }[decision.estado])
    // El botón pulsado ya no existe: el foco pasa a la nueva acción principal.
    vista.querySelector('.barra .lleno')?.focus({ preventScroll: true })
    return true
  } catch (error) {
    if (error.estado === 409) {
      if (hoja.open) hoja.close()
      await cargar().then(pintar, () => {})
      const nuevoAviso = vista.querySelector('.barra .aviso')
      if (nuevoAviso) nuevoAviso.textContent = 'Hay una versión nueva. Échale un vistazo antes de decidir.'
    } else {
      aviso.textContent = 'No se ha guardado. Prueba otra vez.'
    }
    return false
  } finally {
    ocupado = false
  }
}

/* ---------- Hoja de cambios ---------- */

let modo = 'cambios'
let notaDe // la pieza de la que se está escribiendo
let lugar // la idea de la que se habla
let clave // con qué nombre se guarda lo que está a medias

/** Lo escrito sin enviar se queda en su pieza mientras dure la pestaña. */
function borrador(id) { return sessionStorage.getItem(`nota:${id}`) ?? '' }

function guardarBorrador() {
  const nota = $('nota').value.trim()
  if (nota) sessionStorage.setItem(`nota:${clave}`, nota)
  else sessionStorage.removeItem(`nota:${clave}`)
  const rotulo = $('pedir-cambio')
  if (rotulo && abierta() === notaDe) rotulo.textContent = nota ? 'SEGUIR NOTA' : rotulo.dataset.rotulo
}

function abrirHoja(pieza, nuevoModo, sitio) {
  modo = nuevoModo
  notaDe = pieza
  lugar = sitio
  clave = sitio?.sobre ? `${pieza.id}:${sitio.sobre}` : pieza.id
  $('nota').value = borrador(clave)
  $('hoja-titulo').textContent = sitio?.titulo ? sitio.titulo : modo === 'cambios' ? '¿QUÉ CAMBIAMOS?' : modo === 'idea' && !sitio.sobre ? '¿QUÉ SE TE OCURRE?' : 'CUÉNTAME'
  const suelta = pieza === web || pieza === ideas // no habla de ninguna foto
  $('donde').hidden = suelta || Boolean(pieza.video)
  $('donde-guia').hidden = pieza === ideas
  $('donde-guia').textContent = pieza === web ? 'Di en qué página lo has visto.' : '¿En qué foto?'
  $('hoja-aviso').textContent = ''
  $('voz').hidden = $('voz-aviso').hidden = !hayMicro
  fase('lista')
  $('nota-guia').textContent = hayMicro ? 'o escríbelo aquí' : 'escríbelo aquí'
  if (suelta) hoja.showModal()
  else escribirDebajo(pieza)
  // Arrancar el reconocedor tarda unos segundos: se hace ya, mientras se piensa qué decir.
  if (hayMicro) fetch('/estudio/transcribir').catch(() => {})
  // Con micrófono no se enfoca el texto: el teclado taparía el botón de grabar.
  ;(hayMicro ? $('grabar') : $('nota')).focus()
}

/* En los álbumes la nota se escribe debajo de la foto, que se sigue viendo y pasando. */

const escribiendo = () => document.body.classList.contains('escribiendo')
const ventana = globalThis.visualViewport
let aLaVista = [1] // en pantallas anchas se ven dos fotos a la vez
let sobre = 0 // la foto de la que habla la nota; 0 es todo el álbum

function escribirDebajo(pieza) {
  if (modoVista === 'perfil' && !pieza.video) { modoVista = 'revista'; cambiarVisor(pieza) } // en el perfil no se pasan las fotos
  sobre = pieza.video ? 0 : lamina + 1
  encajar(() => {
    document.body.classList.add('escribiendo')
    hoja.classList.add('abajo')
    ajustarAlTeclado()
    hoja.show()
  })
  pintarDonde()
}

/** Sin texto, la nota sigue a la foto que se mira. Con texto se queda en la suya, y cambiarla es un toque. */
function pintarDonde() {
  if (!$('nota').value.trim() && !toma && sobre) sobre = lamina + 1
  const opciones = [...new Set([sobre || lamina + 1, ...aLaVista])]
  const opcion = (valor, texto) => el('label', {},
    el('input', { type: 'radio', name: 'donde', value: valor, checked: valor === sobre, onchange: () => { sobre = valor; pintarDonde() } }),
    el('span', { onpointerdown: sinCerrarTeclado, onmousedown: sinCerrarTeclado }, texto))
  $('donde').replaceChildren(...opciones.map((n) => opcion(n, nombreLamina(notaDe, n))), opcion(0, 'TODO'))
}

/** Tocar algo que no es el texto quitaría el teclado y movería la pantalla. */
function sinCerrarTeclado(evento) {
  if (evento.type === 'mousedown' && document.activeElement === $('nota')) evento.preventDefault()
}

/** El teclado del iPhone no encoge la página: hay que ocupar solo lo que deja a la vista. */
function ajustarAlTeclado() {
  if (!escribiendo() || !ventana || ventana.scale > 1.01) return
  document.body.style.setProperty('--alto', `${ventana.height}px`)
  document.body.style.setProperty('--arriba', `${ventana.offsetTop}px`)
  document.body.classList.toggle('apretado', ventana.height < 520)
}
ventana?.addEventListener('resize', ajustarAlTeclado)
ventana?.addEventListener('scroll', ajustarAlTeclado)

/** La foto pasa de un tamaño a otro sin saltos. */
function encajar(cambiar) {
  const foto = visor?.portada()
  const antes = foto?.getBoundingClientRect()
  cambiar()
  const ahora = foto?.getBoundingClientRect()
  if (!ahora?.width || !antes.width || sinMovimiento.matches) return
  const x = antes.left + antes.width / 2 - ahora.left - ahora.width / 2
  const y = antes.top + antes.height / 2 - ahora.top - ahora.height / 2
  visor.nodo.animate([{ transform: `translate(${x}px, ${y}px) scale(${antes.width / ahora.width})` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.23, 1, .32, 1)' })
}

/** Al terminar, la foto vuelve a su tamaño. */
function dejarDeEscribir() {
  if (!escribiendo()) return
  $('nota').blur()
  encajar(() => {
    document.body.classList.remove('escribiendo', 'apretado')
    hoja.classList.remove('abajo')
  })
}

/* ---------- Notas de voz ---------- */

const MAX_SEGUNDOS = 120
const FORMATO = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((tipo) => globalThis.MediaRecorder?.isTypeSupported(tipo))
// En un servidor sin reconocedor de voz se dicta con el teclado del móvil.
const hayMicro = Boolean(document.documentElement.dataset.sinVoz === undefined && FORMATO && navigator.mediaDevices?.getUserMedia)
const TEXTO_FASE = { lista: 'cuéntalo hablando', permiso: 'un momento', grabando: 'te escucho', pasando: 'pasándolo a texto' }

let toma // la grabación en curso; al cancelarla se vacía y lo que llegue tarde se ignora

function fase(nombre) {
  $('voz').dataset.fase = nombre
  $('voz-texto').textContent = TEXTO_FASE[nombre]
  $('grabar').setAttribute('aria-label', nombre === 'grabando' ? 'Parar la grabación' : 'Grabar una nota de voz')
  $('grabar').disabled = nombre === 'permiso' || nombre === 'pasando'
  $('enviar').disabled = nombre !== 'lista'
}

/** Escucha en directo: va sacando el texto y mueve la marea. Si falla, se graba igual. */
function seguirVoz(actual) {
  try {
    const audio = new AudioContext()
    audio.resume().catch(() => {}) // en iPhone puede nacer en pausa
    actual.audio = audio
    const fuente = audio.createMediaStreamSource(actual.canal)
    actual.oido = escuchar(audio, fuente, {
      transcribir: (pcm) => mandarVoz(pcm, actual.aborto.signal),
      alTexto: (texto) => { if (toma === actual) escribir(actual, texto) },
    })
    actual.oido.catch(() => {})
    if (sinMovimiento.matches) return
    const medidor = audio.createAnalyser()
    medidor.fftSize = 512
    fuente.connect(medidor)
    const muestras = new Uint8Array(medidor.fftSize)
    let nivel = 0
    const medir = () => {
      if (toma !== actual || !actual.canal.active) { $('marea').style.transform = ''; return }
      medidor.getByteTimeDomainData(muestras)
      let suma = 0
      for (const muestra of muestras) suma += ((muestra - 128) / 128) ** 2
      const objetivo = Math.min(1, Math.sqrt(suma / muestras.length) * 5)
      nivel += (objetivo - nivel) * (objetivo > nivel ? 0.35 : 0.08)
      $('marea').style.transform = `translateY(${(1 - nivel) * 62}%)`
      requestAnimationFrame(medir)
    }
    medir()
  } catch { /* sin marea */ }
}

/** El texto aparece debajo de lo que ya hubiera escrito. */
function escribir(actual, texto) {
  const nota = $('nota')
  nota.value = [actual.previo, texto].filter(Boolean).join('\n')
  nota.scrollTop = nota.scrollHeight
}

function soltarMicro(actual) {
  clearInterval(actual.reloj)
  actual.canal?.getTracks().forEach((pista) => pista.stop())
  actual.audio?.close().catch(() => {})
}

function cancelarVoz() {
  if (!toma) return
  const actual = toma
  toma = undefined
  actual.aborto.abort()
  if (actual.grabadora?.state === 'recording') actual.grabadora.stop()
  soltarMicro(actual)
}

async function grabar() {
  const actual = { aborto: new AbortController(), previo: $('nota').value.trim() }
  toma = actual
  $('hoja-aviso').textContent = ''
  fase('permiso')
  try {
    actual.canal = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
  } catch (error) {
    if (toma !== actual) return
    toma = undefined
    fase('lista')
    $('hoja-aviso').textContent = error.name === 'NotAllowedError'
      ? 'Dale permiso al micrófono en los ajustes del navegador.'
      : 'No encuentro el micrófono. Puedes escribirlo.'
    return
  }
  if (toma !== actual) return soltarMicro(actual)

  const trozos = []
  const inicio = Date.now()
  actual.grabadora = new MediaRecorder(actual.canal, { mimeType: FORMATO, audioBitsPerSecond: 48000 })
  actual.grabadora.addEventListener('dataavailable', ({ data }) => trozos.push(data))
  actual.grabadora.addEventListener('stop', () => {
    const duracion = Date.now() - inicio
    clearInterval(actual.reloj)
    if (toma === actual) pasarATexto(actual, new Blob(trozos, { type: FORMATO }), duracion).finally(() => soltarMicro(actual))
    else soltarMicro(actual)
  })
  actual.grabadora.start()
  fase('grabando')
  seguirVoz(actual)
  actual.reloj = setInterval(() => {
    const segundos = Math.floor((Date.now() - inicio) / 1000)
    $('voz-texto').textContent = `te escucho · ${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`
    if (segundos >= MAX_SEGUNDOS) actual.grabadora.stop()
  }, 250)
}

const mandarVoz = (pcm, signal) => pedir('/estudio/transcribir', {
  method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: pcm, signal,
}).then(({ texto }) => texto)

async function pasarATexto(actual, audio, duracion) {
  fase('pasando')
  let aviso = ''
  try {
    if (duracion < 700) throw Object.assign(new Error(), { corta: true })
    const enDirecto = actual.oido?.then((oido) => oido.terminar(duracion / 1000)) ?? Promise.reject(new Error('sin audio'))
    enDirecto.catch(() => {}).then(() => actual.canal.getTracks().forEach((pista) => pista.stop()))
    const texto = await enDirecto.catch(async () => mandarVoz(await grabacionAPcm(audio), actual.aborto.signal))
    if (toma !== actual) return
    escribir(actual, texto)
    aviso = texto ? '' : 'No te he oído. Prueba más cerca del micrófono.'
    if (texto) anunciar('Transcrito. Puedes corregirlo antes de enviar.')
  } catch (error) {
    if (toma !== actual) return
    aviso = error.corta ? 'Muy corto. Toca, habla y vuelve a tocar.' : 'No he podido pasarlo a texto. Prueba otra vez o escríbelo.'
  }
  toma = undefined
  fase('lista')
  $('hoja-aviso').textContent = aviso
}

$('grabar').addEventListener('click', () => {
  if (toma?.grabadora?.state === 'recording') toma.grabadora.stop()
  else if (!toma) grabar()
})
hoja.addEventListener('close', () => { dejarDeEscribir(); cancelarVoz(); guardarBorrador() })
$('nota').addEventListener('input', () => { guardarBorrador(); if (escribiendo()) pintarDonde() })

/** Con una grabación en marcha la hoja no se cierra por un toque fuera: se perdería. */
function sigueLaVoz() {
  if (!toma) return false
  $('hoja-aviso').textContent = toma.grabadora?.state === 'recording'
    ? 'Estás grabando. Toca el micrófono para terminar.'
    : 'Un momento, estoy terminando con tu nota.'
  return true
}
hoja.addEventListener('cancel', (evento) => { if (sigueLaVoz()) evento.preventDefault() })

$('cancelar').addEventListener('click', () => hoja.close())
$('cerrar-hoja').addEventListener('click', () => { if (!sigueLaVoz()) hoja.close() })
document.addEventListener('keydown', (evento) => { if (evento.key === 'Escape' && escribiendo() && !sigueLaVoz()) hoja.close() })
$('cerrar-panel').addEventListener('click', () => panel.close())
$('cerrar-real').addEventListener('click', () => real.close())
real.addEventListener('close', () => {
  $('real-cuerpo').replaceChildren()
  if (abierta()) pintarPieza(abierta())
})
document.addEventListener('click', ({ target }) => {
  if (target.closest('.inicio')) irAlInicio()
  if (target.closest('.campana')) avisos.abrir()
  if (target.closest('.cambiar')) cambiarDePerfil()
  if (target.closest('.registro')) ir('actividad')
  if (!target.closest('.quien-soy summary')) menuPerfil.open = false
})
document.querySelectorAll('.firma').forEach(rotularFirma)
for (const boton of document.querySelectorAll('.secciones > *')) boton.addEventListener('click', () => ir(boton.dataset.ir))
$('cerrar-dia').addEventListener('click', () => $('dia').close())
for (const dialogo of [hoja, panel, $('dia'), $('avisos')]) {
  dialogo.addEventListener('click', (evento) => {
    if (evento.target !== dialogo || evento.clientY >= dialogo.getBoundingClientRect().top) return
    if (dialogo === hoja && sigueLaVoz()) return
    dialogo.close()
    if (tocaElLogo(evento)) irAlInicio()
  })
}
$('cambios').addEventListener('submit', async (evento) => {
  evento.preventDefault()
  const nota = $('nota').value.trim()
  if (!nota) {
    $('hoja-aviso').textContent = hayMicro ? 'Grábalo o escríbelo antes de enviar.' : 'Escríbelo antes de enviar.'
    $('nota').focus()
    return
  }
  if (toma) return
  const donde = notaDe === web || notaDe === ideas ? 0 : sobre
  const enviada = modo === 'cambios'
    ? await decidir(notaDe, { estado: 'cambios', nota, lamina: donde })
    : await contestar(notaDe, { nota, lamina: donde, ...(notaDe === ideas ? { sobre: lugar.sobre, voto: lugar.voto } : {}) })
  if (enviada) {
    $('nota').value = ''
    guardarBorrador()
  }
})

/* ---------- Navegación ---------- */

function pintar() {
  if (!quien) return pintarQuien()
  const pieza = abierta()
  const letra = !pieza && letraAbierta()
  const estilo = !pieza && estiloAbierto()
  const enCalendario = !pieza && location.hash === '#calendario'
  const enWeb = !pieza && location.hash === '#web'
  const enIdeas = !pieza && location.hash === '#ideas'
  const enEnvios = !pieza && sePuedeMandar && location.hash === '#envios'
  const enActividad = quien === 'Alex' && location.hash === '#actividad'
  for (const boton of document.querySelectorAll('.secciones button')) {
    boton.setAttribute('aria-pressed', String(boton.dataset.ir === (enCalendario ? 'calendario' : enIdeas || enEnvios || enVideos() ? 'ideas' : enWeb ? 'web' : letra || estilo ? 'abc' : '')))
  }
  document.querySelector('.secciones a').toggleAttribute('data-aqui', enWeb)
  if (pieza) pintarPieza(pieza)
  else if (letra) pintarLetra(letra)
  else if (estilo) pintarEstilo(estilo)
  else if (enCalendario) pintarCalendario()
  else if (enWeb) pintarWeb()
  else if (enIdeas) pintarLasIdeas()
  else if (enEnvios) envios.pintar(vista)
  else if (enVideos()) pintarLosVideos()
  else if (enActividad) pintarActividad()
  else pintarLista()
}

/** Cambia la pantalla con una transición. Si `mueve` devuelve un elemento, viaja de un sitio a otro. */
function conTransicion(cambiar, mueve = () => null) {
  if (!document.startViewTransition || sinMovimiento.matches) { cambiar(); return Promise.resolve() }
  const nombrar = (nombre) => { const nodo = mueve(); if (nodo) nodo.style.viewTransitionName = nombre }
  nombrar('portada')
  const transicion = document.startViewTransition(() => { cambiar(); nombrar('portada') })
  transicion.ready.catch(() => {})
  return transicion.finished.catch(() => {}).then(() => nombrar(''))
}

/** Con origen, la portada tocada crece hasta convertirse en la primera diapositiva. */
function ir(id, origen) {
  if (hoja.open) hoja.close()
  if (!abierta()) desde = location.hash.slice(1)
  const cambiar = () => {
    history.pushState(null, '', id ? `#${id}` : location.pathname)
    pintar()
    scrollTo({ top: 0, behavior: 'instant' })
    vista.focus({ preventScroll: true })
  }
  if (!document.startViewTransition || sinMovimiento.matches) return cambiar()
  if (origen) origen.style.viewTransitionName = 'portada'
  let destino
  const transicion = document.startViewTransition(() => {
    cambiar()
    destino = origen && visor.portada()
    if (destino) destino.style.viewTransitionName = 'portada'
  })
  const limpiar = () => { if (destino) destino.style.viewTransitionName = '' }
  transicion.ready.catch(() => {}) // si el móvil gira a mitad, el cambio se hace igual, sin animación
  transicion.finished.then(limpiar, limpiar).then(() => { if (abierta()) visor.asomar() })
}

/** El logo lleva siempre a los álbumes por ver, desde cualquier sitio. */
function irAlInicio() {
  const yaEstaba = !location.hash && pestana === PESTANAS[0].estado
  pestana = PESTANAS[0].estado
  if (yaEstaba) scrollTo({ top: 0, behavior: sinMovimiento.matches ? 'instant' : 'smooth' })
  else if (location.hash) ir('')
  else conTransicion(pintar)
}

/** Con un panel abierto el logo queda detrás, pero se sigue viendo: tocarlo también vale. */
function tocaElLogo({ clientX, clientY }) {
  const logo = [...document.querySelectorAll('.inicio')].find((boton) => boton.offsetParent)
  const { left, right, top, bottom } = logo?.getBoundingClientRect() ?? {}
  return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom
}

addEventListener('popstate', () => { for (const dialogo of [hoja, panel, real, $('dia'), $('avisos')]) if (dialogo.open) dialogo.close(); pintar() })

let puestoAlDia = Date.now()

/** Al volver a la pestaña o a la ventana, recoge lo que haya cambiado sin molestar. */
async function ponerAlDia() {
  if (!quien || document.hidden || Date.now() - puestoAlDia < 15000 || toma || hoja.open || real.open || $('dia').open || $('avisos').open || ocupado) return
  puestoAlDia = Date.now()
  const todo = () => JSON.stringify([piezas, estilos, ejemplos, novedades[quien], dias, web.hilo, ideas.hilo, videos])
  const antes = todo()
  try {
    await cargar()
    // La app ha cambiado desde que se abrió esta pestaña: se vuelve a cargar en el mismo sitio.
    if (hayVersionNueva && !envios.ocupado()) return location.reload()
    if (todo() !== antes || location.hash === '#actividad') pintar()
  } catch { /* se conserva lo que ya había en pantalla */ }
}
document.addEventListener('visibilitychange', ponerAlDia)
addEventListener('focus', ponerAlDia)
setInterval(ponerAlDia, 5 * 60 * 1000)

// Abrir el enlace es una entrada nueva y vuelve a preguntar quién es; recargar, no.
if (performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
  quien = undefined
  sessionStorage.removeItem('quien')
}
document.querySelector('.salida').addEventListener('submit', () => localStorage.removeItem('enlace'))

/* ---------- Entrada ---------- */

const entrada = $('entrada')
const espera = (ms) => new Promise((listo) => setTimeout(listo, ms))

/** Espera a que el logo se llene. Al recargar en la misma pestaña no se repite. */
async function logoLleno() {
  if (sinMovimiento.matches || sessionStorage.getItem('entrada')) return
  sessionStorage.setItem('entrada', '1')
  const llenado = entrada.getAnimations({ subtree: true }).filter(({ animationName }) => ['llena', 'bota'].includes(animationName))
  await Promise.race([Promise.allSettled(llenado.map(({ finished }) => finished)), espera(1800)])
}

const adelantadas = new Map() // se guardan para que el navegador no las suelte

function adelantar(pieza, n) {
  const src = imagen(pieza, n)
  if (adelantadas.has(src)) return adelantadas.get(src).lista
  const foto = new Image()
  foto.src = src
  const lista = foto.decode().catch(() => {})
  adelantadas.set(src, { foto, lista })
  return lista
}

/** Trae las fotos antes de que hagan falta: primero el álbum que toca y luego las portadas. */
async function adelantarFotos() {
  const primera = abierta() ?? deEstado('pendiente')[0]
  if (primera) await Promise.all(primera.laminas.map((_, i) => adelantar(primera, i + 1)))
  for (const pieza of masNuevas(piezas).slice(0, 24)) await adelantar(pieza, 1)
}

/** La portada se deja lista antes de descubrir la página, para que no aparezca a trozos. */
async function primeraPortada() {
  const pieza = abierta() ?? deEstado(pestana)[0]
  if (!pieza) return
  await Promise.race([adelantar(pieza, 1), espera(2500)])
}

function descubrir() {
  vista.classList.add('estreno')
  entrada.classList.add('baja')
  setTimeout(() => { entrada.remove(); vista.classList.remove('estreno'); visor?.asomar() }, 1300)
}

try {
  const lleno = logoLleno()
  await cargar()
  const pendientes = deEstado('pendiente')
  if (!location.hash && pendientes.length === 1) history.replaceState(null, '', `#${pendientes[0].id}`)
  await Promise.all([lleno, primeraPortada()])
  adelantarFotos()
  pintar()
  if (quien) {
    presencia('entra')
    avisos.alEntrar()
  }
} catch {
  vista.replaceChildren(el('p', { class: 'aviso', role: 'alert' }, 'No se han podido cargar las publicaciones. Prueba otra vez.'),
    el('button', { class: 'boton', type: 'button', onclick: () => location.reload() }, 'REINTENTAR'))
}
descubrir()
