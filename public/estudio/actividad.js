// Lo que ha hecho Andrea, contado por días y por visitas. Solo se abre en los aparatos de Alex.
import { breve } from './calendario.js'
import { el } from './dom.js'
import { TIPOS, tipoDe } from './tipos.js'

const MINUTO = 60000
const PAUSA = 10 * MINUTO // salir y volver enseguida es la misma visita
const OLVIDO = 45 * MINUTO // sin señales en este rato ya no se dice que siga dentro
const MADRID = { timeZone: 'Europe/Madrid' }

const diaDe = (cuando) => new Date(cuando).toLocaleDateString('sv-SE', MADRID)
const horaDe = (cuando) => new Date(cuando).toLocaleTimeString('es-ES', { ...MADRID, hour: '2-digit', minute: '2-digit' })

/** Junta los apuntes en visitas. Lo de antes de que hubiera registro va por días, sin horas de entrada. */
export function enVisitas(sucesos) {
  const visitas = []
  let abierta
  const nueva = (cuando, conEntrada) => {
    abierta = { desde: cuando, ultimo: cuando, sale: null, conEntrada, hechos: [] }
    visitas.push(abierta)
  }
  const hayEntradas = sucesos.find(({ que }) => que === 'entra')?.cuando ?? '9'
  for (const suceso of sucesos) {
    const { cuando, que } = suceso
    if (cuando < hayEntradas) {
      if (!abierta || diaDe(abierta.desde) !== diaDe(cuando)) nueva(cuando, false)
    } else {
      const hace = Date.parse(cuando) - Date.parse(abierta?.sale ?? abierta?.ultimo ?? cuando)
      // Sin salida apuntada, solo volver a entrar mucho después empieza otra visita.
      const acabada = !abierta?.conEntrada || (abierta.sale ? hace > PAUSA : que === 'entra' && hace > OLVIDO)
      if (acabada && que === 'sale') continue
      if (acabada) nueva(cuando, true)
    }
    abierta.ultimo = cuando
    abierta.sale = que === 'sale' ? cuando : null
    if (que !== 'entra' && que !== 'sale') abierta.hechos.push(suceso)
  }
  return visitas
}

const CASILLA = { reabre: 'aprueba', 'sin-fecha': 'fecha', 'sin-tiktok': 'tiktok', 'sin-dia': 'dia' }

/** Lo repetido va junto: las notas se cuentan y, de lo que cambia varias veces, queda lo último. */
export function resumir(hechos) {
  const casillas = new Map()
  for (const hecho of hechos) {
    const sobre = ['dia', 'sin-dia'].includes(hecho.que) ? hecho.dato : hecho.id
    const casilla = `${CASILLA[hecho.que] ?? hecho.que}:${sobre}`
    const veces = (casillas.get(casilla)?.veces ?? 0) + 1
    casillas.delete(casilla)
    casillas.set(casilla, { ...hecho, veces })
  }
  return [...casillas.values()]
}

const cuantas = (n, una, varias) => (n === 1 ? una : `${n} ${varias}`)

/** Una frase con la pieza en medio: [antes, pieza, después]. */
function frase({ que, id, dato, veces }) {
  const [fecha, hora] = (dato ?? '').split(' ')
  return {
    nota: () => [`Dejó ${cuantas(veces, 'una nota', 'notas')} en `, id],
    web: () => [`Dejó ${cuantas(veces, 'una nota', 'notas')} sobre `, id],
    idea: () => [`Escribió ${cuantas(veces, 'un mensaje', 'mensajes')} en `, id],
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

const horario = ({ desde, ultimo, sale, conEntrada }) => {
  if (!conEntrada) return horaDe(desde) === horaDe(ultimo) ? `A las ${horaDe(desde)}` : `Entre las ${horaDe(desde)} y las ${horaDe(ultimo)}`
  if (sale) return `Entró a las ${horaDe(desde)}, salió sobre las ${horaDe(sale)}`
  return Date.now() - Date.parse(ultimo) < OLVIDO ? `Entró a las ${horaDe(desde)}, puede que siga dentro` : `Entró a las ${horaDe(desde)}, no consta la salida`
}

const nombreDia = (dia) => {
  if (dia === diaDe(Date.now())) return 'HOY'
  if (dia === diaDe(Date.now() - 24 * 60 * MINUTO)) return 'AYER'
  return breve(dia).toUpperCase()
}

/** `piezaDe(id)` da la ficha, si existe, y `ir(id)` la abre. */
export function pintarRegistro(sucesos, { piezaDe, ir, otro }) {
  const dias = porDias(enVisitas(sucesos).reverse())
  const enlace = (id) => {
    const pieza = piezaDe(id)
    if (!pieza) return el('b', {}, id)
    const tipo = ['web', 'ideas'].includes(id) || pieza.tipo ? '' : `, ${TIPOS[tipoDe(pieza)].corto}`
    return el('button', { class: 'enlace', type: 'button', onclick: () => ir(id) }, `${pieza.titulo}${tipo}`)
  }
  const visita = (una) => el('li', { class: 'idea' }, el('b', { class: 'horario' }, horario(una)),
    una.hechos.length
      ? el('ul', { class: 'hechos-de' }, ...resumir(una.hechos).map((hecho) => {
        const [antes, id, despues] = frase(hecho)
        return el('li', {}, antes ?? hecho.que, id && enlace(id), despues)
      }))
      : el('p', { class: 'espera' }, 'Estuvo mirando, sin cambiar nada.'))
  return [
    ...[...dias].flatMap(([dia, visitas]) => [el('h2', {}, nombreDia(dia)), el('ul', { class: 'lista-ideas' }, ...visitas.map(visita))]),
    !dias.size && el('p', {}, 'Todavía no hay nada apuntado.'),
    el('p', { class: 'espera' }, 'La salida es aproximada: es cuando cierra la app o la deja de usar. Todo se borra a los 90 días.'),
    otro,
  ].filter(Boolean)
}

function porDias(visitas) {
  const dias = new Map()
  for (const una of visitas) dias.set(diaDe(una.desde), [...(dias.get(diaDe(una.desde)) ?? []), una])
  return dias
}
