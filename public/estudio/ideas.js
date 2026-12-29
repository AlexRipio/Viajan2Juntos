// Ideas sueltas para contenidos nuevos: se lanzan hablando o escribiendo y aquí se ve qué pasa con cada una.
import { el, icono } from './dom.js'

const ESTADOS = {
  recibida: 'RECIBIDA',
  contestada: 'CONTESTADA',
  'en-marcha': 'EN MARCHA',
  hecha: 'HECHA',
  'mas-adelante': 'MÁS ADELANTE',
}
export const TRAZOS = {
  micro: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  lapiz: 'M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4',
}

const cuando = (fecha) => {
  const [dia, hora] = new Date(fecha).toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).split(' ')
  return `${dia.slice(8)}/${dia.slice(5, 7)} a las ${hora.slice(0, 5)}`
}

/** Cada idea con lo que se ha dicho después, de la más nueva a la más antigua. */
const conversaciones = (hilo) => hilo.filter(({ sobre }) => !sobre)
  .map((idea) => ({ idea, respuestas: hilo.filter(({ sobre }) => sobre === idea.id) })).reverse()

/** Lo que se ha dicho de una idea. Los votos y cambios de estado sin palabras no salen aquí. */
export function respuestasDe(mensajes) {
  const dichos = mensajes.filter(({ texto }) => texto)
  return dichos.length > 0 && el('ul', { class: 'hilo', 'aria-label': 'Respuestas' }, ...dichos.map(({ de, autor, texto }) =>
    el('li', { class: `nota ${de}` }, el('b', {}, de === 'claude' ? 'CLAUDE' : (autor ?? 'EQUIPO').toUpperCase()), texto)))
}

function ficha({ idea, respuestas }, nueva, anadir) {
  const contestada = respuestas.some(({ de }) => de === 'claude')
  const estado = respuestas.findLast((mensaje) => mensaje.estado)?.estado ?? (contestada ? 'contestada' : 'recibida')
  return el('li', { class: `idea${nueva ? ' nueva' : ''}` },
    el('header', {}, el('span', { class: 'sello', 'data-estado': estado }, ESTADOS[estado]), el('span', {}, [idea.autor, cuando(idea.fecha)].filter(Boolean).join(', '))),
    el('p', { class: 'dicho' }, idea.texto),
    respuestasDe(respuestas),
    !contestada && el('p', { class: 'espera' }, 'Claude te contesta aquí.'),
    el('button', { class: 'enlace', type: 'button', onclick: () => anadir(idea.id) }, 'añadir algo'))
}

/** `lanzar({ hablando, sobre })` abre la hoja de escribir o la de hablar. */
export function pintarIdeas({ hilo, nuevo, conMicro, titulo, barca, lanzar, deVideos, deEnvios }) {
  const lista = conversaciones(hilo)
  return el('section', { class: 'ideas' }, titulo,
    el('p', {}, 'Lo que se te ocurra, como te salga. Aunque esté a medias.'),
    el('div', { class: 'atajos' }, deVideos, deEnvios),
    el('div', { class: 'lanzar' },
      conMicro && el('button', { class: 'boton lleno', type: 'button', onclick: () => lanzar({ hablando: true }) }, icono(TRAZOS.micro), 'CONTARLA'),
      el('button', { class: conMicro ? 'boton' : 'boton lleno', type: 'button', onclick: () => lanzar({}) }, icono(TRAZOS.lapiz), 'ESCRIBIRLA')),
    lista.length
      ? el('ul', { class: 'lista-ideas', 'aria-label': 'Ideas' }, ...lista.map((una, i) => ficha(una, nuevo && !i, (sobre) => lanzar({ sobre }))))
      : el('div', { class: 'vacio' }, barca(), el('h2', {}, 'LA PRIMERA ES TUYA')))
}
