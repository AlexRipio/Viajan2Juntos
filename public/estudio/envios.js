// Mandar fotos y vídeos. El límite lo pone el servidor antes de cada archivo; aquí se enseña lo que queda.
// La pantalla se crea una vez y se conserva: al elegir en el móvil o cambiar de sitio, lo que está subiendo sigue.
import { el, icono } from './dom.js'

const SUBIR = 'M12 16V4M6.500 9.500L12 4l5.500 5.500M4 15v5h16v-5'
const NOMBRES = { foto: ['foto', 'fotos'], video: ['vídeo', 'vídeos'] }
/** Con estos o menos se avisa de que se está acabando. */
const POCOS = { foto: 3, video: 2 }
const NO_CABE = {
  tipo: 'Esto no es una foto ni un vídeo.',
  tamano: { foto: 'Esta foto pesa demasiado.', video: 'Este vídeo pesa demasiado. Recórtalo o mándalo en dos partes.' },
  red: 'Se ha cortado. Prueba otra vez con buena cobertura.',
}

const cuantos = (n, clase) => `${n} ${NOMBRES[clase][n === 1 ? 0 : 1]}`
const esVideo = (archivo) => archivo.type.startsWith('video/') || /\.(mov|mp4|m4v|webm|3gp)$/i.test(archivo.name)
const claseDe = (archivo) => (esVideo(archivo) ? 'video' : 'foto')

/** «hoy a las 21:30», «mañana a las 8:30» o «el 28/01 a las 8:30». */
function cuandoVuelve(fecha) {
  const dia = (momento) => new Date(momento).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' })
  const hora = new Date(fecha).toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: 'numeric', minute: '2-digit' })
  const suyo = dia(fecha)
  const cual = suyo === dia(Date.now()) ? 'hoy' : suyo === dia(Date.now() + 864e5) ? 'mañana' : `el ${suyo.slice(8)}/${suyo.slice(5, 7)}`
  return `${cual} a partir de las ${hora}`
}

/** `subir` con progreso: fetch todavía no lo da. */
const mandarTrozo = (url, archivo, tipo, avance) => new Promise((bien, mal) => {
  const envio = new XMLHttpRequest()
  envio.open('PUT', url)
  envio.setRequestHeader('Content-Type', tipo)
  envio.upload.addEventListener('progress', ({ loaded }) => avance(loaded))
  envio.addEventListener('load', () => (envio.status < 300 && envio.status !== 202 ? bien() : mal(new Error('rechazado'))))
  for (const fallo of ['error', 'abort', 'timeout']) envio.addEventListener(fallo, () => mal(new Error('cortado')))
  envio.send(archivo)
})

/** Si el servidor pide trozos, van en orden y cada uno se repite una vez si se corta. */
async function mandar({ url, tipo, trozo = Infinity }, archivo, avance) {
  for (let desde = 0; desde < archivo.size; desde += trozo) {
    const parte = trozo < archivo.size ? archivo.slice(desde, desde + trozo) : archivo
    const enviar = () => mandarTrozo(trozo === Infinity ? url : `${url}&desde=${desde}`, parte, tipo, (bytes) => avance(Math.min(1, (desde + bytes) / archivo.size)))
    await (trozo === Infinity ? enviar() : enviar().catch(enviar))
  }
}

export function crearEnvios({ pedir, quien, titulo, anunciar, volver }) {
  let cupo
  let mandados = []
  let fallo = ''
  let andando = false
  let cola = []
  let pantalla

  const enviar = (ruta, datos) => pedir(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })

  const cuenta = el('p', { class: 'cupo', role: 'status' })
  const nota = el('input', { type: 'text', id: 'de-que', maxlength: 300, autocomplete: 'off', enterkeyhint: 'done' })
  const elegir = el('input', { type: 'file', id: 'elegir', multiple: true, accept: 'image/*,video/*', onchange: alElegir })
  const boton = el('label', { class: 'boton lleno elegir', for: 'elegir' }, icono(SUBIR), 'ELEGIR DEL MÓVIL')
  const lista = el('ul', { class: 'subiendo', 'aria-label': 'Lo que estás mandando' })
  const antes = el('div', { class: 'mandados' })

  function pintarCuenta() {
    if (!cupo) {
      cuenta.replaceChildren(fallo || 'Mirando cuánto cabe…')
      elegir.disabled = true
      return
    }
    const clases = Object.keys(NOMBRES)
    const quedan = clases.filter((clase) => cupo[clase].quedan > 0)
    elegir.disabled = !quedan.length
    elegir.accept = quedan.length === 1 ? (quedan[0] === 'foto' ? 'image/*' : 'video/*') : 'image/*,video/*'
    const llenas = clases.filter((clase) => !cupo[clase].quedan)
    const pocas = quedan.filter((clase) => cupo[clase].quedan <= POCOS[clase])
    cuenta.dataset.como = !quedan.length ? 'lleno' : llenas.length || pocas.length ? 'poco' : ''
    cuenta.replaceChildren(...[
      quedan.length && el('b', {}, `Te queda${cupo[quedan[0]].quedan === 1 ? '' : 'n'} ${quedan.map((clase) => `${pocas.includes(clase) ? 'solo ' : ''}${cuantos(cupo[clase].quedan, clase)}`).join(' y ')}.`),
      ...(quedan.length
        ? llenas.map((clase) => `No caben más ${NOMBRES[clase][1]} por ahora. Podrás mandar otra vez ${cuandoVuelve(cupo[clase].vuelve)}.`)
        : [el('b', {}, 'Por ahora no cabe nada más.'), `Podrás mandar otra vez ${cuandoVuelve(clases.map((clase) => cupo[clase].vuelve).sort()[0])}. Lo que ya has mandado está guardado.`]),
    ].filter(Boolean).flatMap((trozo) => [trozo, ' ']))
  }

  function filaDe(uno) {
    uno.barra ??= el('progress', { max: 1, value: 0, 'aria-label': uno.archivo.name })
    uno.dice ??= el('span', {})
    uno.dice.textContent = { espera: 'en cola', sube: 'subiendo…', listo: 'mandado', mal: uno.porque }[uno.estado]
    return el('li', { 'data-estado': uno.estado },
      el('b', {}, uno.archivo.name), uno.dice,
      uno.estado === 'sube' && uno.barra,
      uno.estado === 'mal' && uno.repetible && el('button', { class: 'enlace', type: 'button', onclick: () => { uno.estado = 'espera'; pintarLista(); trabajar() } }, 'probar otra vez'),
      uno.estado === 'mal' && el('button', { class: 'enlace', type: 'button', onclick: () => { cola = cola.filter((otro) => otro !== uno); pintarLista() } }, 'quitar'))
  }
  const pintarLista = () => lista.replaceChildren(...(andando ? [el('li', { class: 'no-cierres' }, 'Deja la app abierta hasta que acabe.')] : []), ...cola.map(filaDe))

  function pintarMandados() {
    antes.replaceChildren(...(mandados.length ? [
      el('h2', {}, 'YA MANDADO'),
      el('ul', {}, ...mandados.map(({ autor, nombre, nota: deQue, fecha, estado }) => {
        const [dia, hora] = new Date(fecha).toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).split(' ')
        return el('li', {}, el('b', {}, deQue || nombre), el('span', {}, `${autor}, ${dia.slice(8)}/${dia.slice(5, 7)} a las ${hora.slice(0, 5)}. ${estado === 'recogido' ? 'Ya lo tiene Claude.' : 'Esperando a que lo recoja Claude.'}`))
      })),
    ] : []))
  }

  async function refrescar() {
    try {
      ({ cupo, mandados } = await pedir('/estudio/envios'))
      fallo = ''
    } catch {
      cupo = undefined
      fallo = 'Ahora mismo no se pueden mandar archivos. Vuelve a probar en un rato. Lo demás funciona igual.'
    }
    pintarCuenta()
    pintarMandados()
  }

  function alElegir() {
    for (const archivo of elegir.files) cola.push({ archivo, clase: claseDe(archivo), nota: nota.value.trim(), estado: 'espera' })
    elegir.value = ''
    pintarLista()
    trabajar()
  }

  /** De uno en uno: en el móvil va mejor y la cuenta baja a la vista. */
  async function trabajar() {
    if (andando) return
    andando = true
    let despierta
    try { despierta = await navigator.wakeLock?.request('screen') } catch { /* sin batería o sin permiso, se sube igual */ }
    for (let uno; (uno = cola.find(({ estado }) => estado === 'espera'));) {
      uno.estado = 'sube'
      pintarLista()
      await subirUno(uno)
      pintarLista()
      await refrescar()
    }
    andando = false
    despierta?.release().catch(() => {})
    const buenos = cola.filter(({ estado }) => estado === 'listo').length
    cola = cola.filter(({ estado }) => estado === 'mal')
    if (buenos) { nota.value = ''; anunciar(buenos === 1 ? 'Mandado' : `${buenos} archivos mandados`) }
    pintarLista()
  }

  async function subirUno(uno) {
    const { archivo, clase } = uno
    const mal = (porque, repetible) => Object.assign(uno, { estado: 'mal', porque, repetible })
    // Un archivo que se cortó conserva su sitio: no gasta otro mientras valga el permiso.
    const vale = uno.permiso && Date.now() - uno.permiso.desde < 50 * 60_000
    if (!vale) {
      try {
        uno.permiso = { ...await enviar('/estudio/envios', { autor: quien(), nombre: archivo.name, bytes: archivo.size, nota: uno.nota }), desde: Date.now() }
      } catch ({ estado, motivo, datos }) {
        if (motivo === 'lleno') return mal(`No cabe por ahora. Prueba ${cuandoVuelve(datos.cupo[clase].vuelve ?? Date.now())}.`, true)
        if (motivo === 'tamano') return mal(NO_CABE.tamano[clase])
        if (motivo === 'tipo') return mal(NO_CABE.tipo)
        return mal(estado ? 'No se ha podido mandar. Prueba en un rato.' : NO_CABE.red, true)
      }
    }
    const { id } = uno.permiso
    const llegado = () => enviar(`/estudio/envios/${id}`, {}).then(() => true, () => false)
    try {
      await mandar(uno.permiso, archivo, (parte) => {
        uno.barra.value = parte
        uno.dice.textContent = parte < 1 ? `${Math.round(parte * 100)} %` : 'comprobando…'
      })
    } catch { /* puede haber llegado y haberse perdido la respuesta: se comprueba igual */ }
    if (await llegado()) return Object.assign(uno, { estado: 'listo' })
    return mal(NO_CABE.red, true)
  }

  return {
    /** Mientras quede algo por subir no se recarga la app. */
    ocupado: () => andando || cola.length > 0,
    pintar(vista) {
      pantalla ??= el('section', { class: 'ideas envios' }, titulo(),
        el('p', {}, 'Para los vídeos que preparamos. Claude lo recoge cada hora y luego se borra de aquí.'),
        el('div', { class: 'que-es' }, el('label', { for: 'de-que' }, '¿De qué es? (si quieres)'), nota),
        elegir, boton, cuenta,
        el('p', { class: 'topes' }, 'Vídeos de unos dos minutos como mucho. Si es más largo, en dos partes.'),
        lista,
        antes,
        el('button', { class: 'enlace', type: 'button', onclick: volver }, 'volver a las ideas'))
      if (!pantalla.isConnected) vista.replaceChildren(pantalla)
      pintarCuenta()
      if (!andando) refrescar()
    },
  }
}
