// Lo que ha hecho Andrea, por días y horas. Solo se abre en los aparatos de Alex.
import { breve } from './calendario.js'
import { el } from './dom.js'
import { TIPOS, tipoDe } from './tipos.js'
import { VOTOS } from './videos.js'

const MINUTO = 60000
const PAUSA = 10 * MINUTO // salir y volver enseguida no cuenta como salida
const OLVIDO = 45 * MINUTO // sin señales en este rato ya no se dice que siga dentro
const MADRID = { timeZone: 'Europe/Madrid' }

const diaDe = (cuando) => new Date(cuando).toLocaleDateString('sv-SE', MADRID)
const horaDe = (cuando) => new Date(cuando).toLocaleTimeString('es-ES', { ...MADRID, hour: '2-digit', minute: '2-digit' })

/** Una línea por acción, en orden. Solo se junta lo que se repite seguido, con la hora de la última vez. */
export function enLineas(sucesos) {
  const lineas = []
  let dentro = false
  let ultimo = 0
  for (const suceso of sucesos) {
    const { cuando, que, id, dato } = suceso
    const hace = Date.parse(cuando) - ultimo
    const anterior = lineas.at(-1)
    ultimo = Date.parse(cuando)
    if (que === 'sale') {
      if (dentro) lineas.push({ ...suceso, veces: 1 })
      dentro = false
    } else if (que === 'entra') {
      if (anterior?.que === 'sale' && hace <= PAUSA) lineas.pop() // cambió de app un momento
      else if (!dentro || hace > OLVIDO) lineas.push({ ...suceso, veces: 1 })
      dentro = true
    } else if (anterior?.que === que && anterior.id === id && anterior.dato === dato && diaDe(anterior.cuando) === diaDe(cuando)) Object.assign(anterior, { cuando, veces: anterior.veces + 1 })
    else lineas.push({ ...suceso, veces: 1 })
  }
  return { lineas, dentro: dentro && Date.now() - ultimo < OLVIDO }
}

const cuantas = (n, una, varias) => (n === 1 ? una : `${n} ${varias}`)

/** Lo que se lee, con la pieza en medio: [antes, pieza, después]. */
function frase({ que, id, dato, veces }) {
  const [fecha, hora] = (dato ?? '').split(' ')
  return {
    entra: () => ['Entró'],
    sale: () => ['Salió, aprox.'],
    nota: () => [`Dejó ${cuantas(veces, 'una nota', 'notas')} en `, id],
    web: () => [`Dejó ${cuantas(veces, 'una nota', 'notas')} sobre `, id],
    idea: () => [`Escribió ${cuantas(veces, 'un mensaje', 'mensajes')} en `, id],
    voto: () => [`Votó ${VOTOS[dato]} en `, id],
    aprueba: () => ['Aprobó ', id],
    reabre: () => ['Quitó la decisión de ', id],
    elige: () => ['Eligió estilo en ', id],
    fecha: () => ['Puso ', id, ` el ${breve(fecha)} a las ${hora}`],
    'sin-fecha': () => ['Dejó sin fecha ', id],
    tiktok: () => ['Marcó como puesta en TikTok ', id],
    'sin-tiktok': () => ['Quitó la marca de TikTok de ', id],
    dia: () => [`Dio por listo el ${breve(fecha)}`],
    'sin-dia': () => [`Quitó el día listo del ${breve(fecha)}`],
  }[que]?.() ?? []
}

const nombreDia = (dia) => {
  if (dia === diaDe(Date.now())) return 'HOY'
  if (dia === diaDe(Date.now() - 24 * 60 * MINUTO)) return 'AYER'
  return breve(dia).toUpperCase()
}

/** `piezaDe(id)` da la ficha, si existe, y `ir(id)` la abre. */
export function pintarRegistro(sucesos, { piezaDe, ir, otro }) {
  const { lineas, dentro } = enLineas(sucesos)
  // Lo último, lo primero: tanto los días como lo de cada día.
  const dias = new Map()
  for (const linea of lineas.reverse()) dias.set(diaDe(linea.cuando), [...(dias.get(diaDe(linea.cuando)) ?? []), linea])
  const enlace = (id) => {
    const pieza = piezaDe(id)
    if (!pieza) return el('b', {}, id)
    const tipo = pieza.suelta || pieza.tipo ? '' : `, ${TIPOS[tipoDe(pieza)].corto}`
    return el('button', { class: 'enlace', type: 'button', onclick: () => ir(id) }, `${pieza.titulo}${tipo}`)
  }
  const fila = (linea) => {
    const [antes, id, despues] = frase(linea)
    return el('li', {}, el('time', { datetime: linea.cuando }, horaDe(linea.cuando)),
      el('span', { class: ['entra', 'sale'].includes(linea.que) && 'paso' }, antes ?? linea.que, id && enlace(id), despues))
  }
  return [
    dentro && el('p', {}, 'Puede que ahora mismo esté dentro.'),
    ...[...dias].flatMap(([dia, suyas]) => [el('h2', {}, nombreDia(dia)), el('ul', { class: 'horas' }, ...suyas.map(fila))]),
    !dias.size && el('p', {}, 'Todavía no hay nada apuntado.'),
    el('p', { class: 'espera' }, 'La salida es aproximada: es cuando cierra la app o la deja de usar. Si vuelve antes de 10 minutos, no se apunta. Todo se borra a los 90 días.'),
    otro,
  ].filter(Boolean)
}
