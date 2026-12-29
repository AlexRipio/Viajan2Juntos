// Ideas de vídeos para valorar: una lista con la pregunta a la vista y cada idea en su pantalla.
import { el, icono } from './dom.js'
import { respuestasDe, TRAZOS } from './ideas.js'

const APARTADAS = { 'mas-adelante': 'MÁS ADELANTE', descartada: 'DESCARTADA' }
export const VOTOS = { 'me-gusta': 'ME GUSTA', no: 'NO', cambios: 'CAMBIAR ALGO' }

const sobreElla = (hilo, id) => hilo.filter(({ sobre }) => sobre === id)
const votoDe = (hilo, id, persona) => sobreElla(hilo, id).findLast(({ voto, autor }) => voto && autor === persona)?.voto

/** Lo último que ha votado cada persona. */
function votos(hilo, id, personas) {
  const dados = personas.flatMap((persona) => {
    const voto = votoDe(hilo, id, persona)
    return voto ? [el('span', { class: 'sello', 'data-voto': voto }, `${persona.toUpperCase()}: ${VOTOS[voto]}`)] : []
  })
  return dados.length > 0 && el('span', { class: 'votos' }, ...dados)
}

const enPie = (videos) => videos.ideas.filter(({ estado }) => !estado)

/** Las que esa persona aún no ha votado. Las apartadas no cuentan. */
export const sinVotar = (videos, hilo, persona) => enPie(videos).filter(({ id }) => !votoDe(hilo, id, persona))

const pasar = (rotulo, trazo, clase, onclick) => el('button', { class: `flecha ${clase}`, type: 'button', 'aria-label': rotulo, onclick }, icono(trazo))

/** `contar({ sobre, titulo, voto, hablando })` abre la hoja de voz o texto; `votar(id, voto)` guarda el voto. */
export function pintarVideos({ videos, hilo, quien, personas, conMicro, titulo, ir, contar }) {
  const { pregunta } = videos
  const ideas = enPie(videos)
  const apartadas = videos.ideas.filter(({ estado }) => estado)
  const paraLeer = ideas.filter(({ detalle }) => detalle)
  const faltan = sinVotar(videos, hilo, quien)
  const empezar = faltan[0] ?? ideas[0]
  const responder = (hablando) => contar({ sobre: pregunta.id, titulo: pregunta.titulo, hablando })
  const indice = (rotulo, suyas, sello) => el('ol', { class: 'indice', 'aria-label': rotulo }, ...suyas.map((idea) =>
    el('li', {}, el('button', { type: 'button', onclick: () => ir(idea.id) }, el('b', {}, idea.titulo), sello(idea)))))
  return el('section', { class: 'ideas videos' }, titulo,
    paraLeer.length > 0 && el('section', { class: 'para-leer', 'aria-labelledby': 'para-leer-titulo' },
      el('h2', { id: 'para-leer-titulo' }, 'LISTO PARA LEER'),
      ...paraLeer.map(({ id, titulo: nombre, detalle }) => el('button', { type: 'button', onclick: () => { porAbrir = id; ir(id) } },
        el('b', {}, detalle.titulo), el('span', {}, nombre), icono('M9 4l8 8-8 8')))),
    el('p', {}, videos.entrada),
    el('button', { class: 'boton lleno empezar', type: 'button', onclick: () => ir(empezar.id) },
      !faltan.length ? 'VOLVER A VERLAS' : faltan.length === ideas.length ? `VER LAS ${ideas.length} IDEAS` : `SEGUIR, FALTAN ${faltan.length}`),
    el('section', { class: 'idea pregunta', 'aria-labelledby': 'pregunta-titulo' },
      el('h2', { id: 'pregunta-titulo' }, pregunta.titulo),
      el('p', { class: 'dicho' }, pregunta.texto),
      el('div', { class: 'fila' },
        conMicro && el('button', { class: 'boton lleno', type: 'button', onclick: () => responder(true) }, icono(TRAZOS.micro), 'CONTARLO'),
        el('button', { class: 'boton', type: 'button', onclick: () => responder(false) }, icono(TRAZOS.lapiz), 'ESCRIBIRLO')),
      el('p', { class: 'espera' }, pregunta.ayuda),
      respuestasDe(sobreElla(hilo, pregunta.id))),
    indice('Todas las ideas', ideas, ({ id, nueva }) => votos(hilo, id, personas) || (nueva && el('span', { class: 'sello', 'data-voto': 'nueva' }, 'NUEVA')) || ''),
    apartadas.length > 0 && el('section', { class: 'apartadas' }, el('h2', {}, 'APARTADAS'),
      indice('Ideas apartadas', apartadas, ({ estado }) => el('span', { class: 'sello', 'data-estado': estado }, APARTADAS[estado]))))
}

let porAbrir = '' // se llega desde «listo para leer»
const abiertos = new Set() // si la pantalla se repinta, el texto sigue abierto por donde se iba leyendo

/** Un guion o una lista: se abre dentro de la idea y se ve de un vistazo quién dice cada cosa. */
function paraLeer(id, { titulo, intro, bloques }) {
  if (porAbrir === id) abiertos.delete(id)
  const caja = el('details', {
    class: 'detalle', open: porAbrir === id || abiertos.has(id),
    ontoggle() {
      if (!caja.open) return abiertos.delete(id)
      if (!abiertos.has(id)) caja.scrollIntoView({ block: 'start', behavior: 'instant' })
      return abiertos.add(id)
    },
  },
  el('summary', { class: 'boton lleno' }, titulo),
  intro && el('p', { class: 'intro' }, intro),
  ...bloques.map((bloque) => el('section', {},
    el('h2', {}, bloque.titulo),
    bloque.se_ve && el('p', { class: 'se-ve' }, el('b', {}, 'SE VE '), bloque.se_ve),
    ...bloque.lineas.map(({ quien, texto }) => el('p', { class: 'linea', 'data-quien': quien || null }, quien && el('b', {}, quien.toUpperCase()), quien && ' ', texto)))))
  porAbrir = ''
  return caja
}

/** Plegados, para no alargar la idea. Al abrirlos se colocan a la vista. */
function consejos({ titulo, puntos }) {
  const caja = el('details', { class: 'consejos', ontoggle: () => caja.open && caja.scrollIntoView({ block: 'start', behavior: 'instant' }) },
    el('summary', {}, 'cómo grabarlo bonito'),
    el('div', {}, el('h2', {}, titulo), el('ul', {}, ...puntos.map((punto) => {
      const [, nombre, resto] = punto.match(/^([^:]{1,20}):\s*(.+)$/s) ?? [null, '', punto]
      return el('li', {}, nombre && el('b', {}, `${nombre.toUpperCase()} `), resto)
    }))))
  return caja
}

export function pintarVideo(idea, { videos, hilo, quien, personas, ir, votar, contar, sePuedeMandar }) {
  // Se pasa de una a otra dentro de su grupo: las que siguen en pie o las apartadas.
  const ideas = videos.ideas.filter(({ estado }) => Boolean(estado) === Boolean(idea.estado))
  const n = ideas.indexOf(idea)
  const mio = votoDe(hilo, idea.id, quien)
  const dato = (nombre, texto) => texto && el('p', {}, el('b', {}, `${nombre} `), texto)
  const boton = (voto) => el('button', {
    class: `boton${mio === voto ? ' lleno' : ''}`, type: 'button', 'aria-pressed': String(mio === voto), 'data-voto': voto,
    onclick: () => (voto === 'cambios' ? contar({ sobre: idea.id, titulo: '¿QUÉ CAMBIARÍAS?', voto }) : mio !== voto && votar(idea.id, voto)),
  }, VOTOS[voto])
  return el('section', { class: 'video' },
    el('nav', { class: 'paso', 'aria-label': 'Ideas' },
      el('button', { class: 'enlace', type: 'button', onclick: () => ir('videos') }, 'todas'),
      idea.nueva && !idea.estado && !mio && el('span', { class: 'sello', 'data-voto': 'nueva' }, 'NUEVA'),
      pasar('Idea anterior', 'M15 4l-8 8 8 8', '', () => ir(ideas[n - 1]?.id ?? 'videos')),
      el('span', {}, `${n + 1} de ${ideas.length}`),
      pasar(ideas[n + 1] ? 'Idea siguiente' : 'Volver a la lista', 'M9 4l8 8-8 8', mio ? 'sigue' : '', () => ir(ideas[n + 1]?.id ?? 'videos'))),
    el('div', { class: 'cuenta-idea' },
      idea.estado && el('span', { class: 'sello', 'data-estado': idea.estado }, APARTADAS[idea.estado]),
      el('h1', {}, idea.titulo),
      el('p', { class: 'gancho' }, idea.gancho),
      idea.detalle && paraLeer(idea.id, idea.detalle),
      dato('SE VE', idea.se_ve),
      dato('EDICIÓN', [idea.edicion, idea.duracion && `${/^\d/.test(idea.duracion) ? 'Dura ' : ''}${idea.duracion}.`].filter(Boolean).join(' ')),
      dato('HACE FALTA', idea.hace_falta),
      idea.grabar && videos.guia && consejos(videos.guia),
      idea.grabar && sePuedeMandar && el('button', { class: 'enlace', type: 'button', onclick: () => ir('envios') }, 'mandar lo que has grabado'),
      votos(hilo, idea.id, personas.filter((persona) => persona !== quien)),
      respuestasDe(sobreElla(hilo, idea.id)),
      el('button', { class: 'enlace', type: 'button', onclick: () => contar({ sobre: idea.id, titulo: 'CUÉNTAME' }) }, 'comentar algo')),
    el('div', { class: 'votar' }, el('p', { class: 'aviso', role: 'alert' }), el('div', { class: 'fila', role: 'group', 'aria-label': '¿Qué te parece?' }, ...Object.keys(VOTOS).map(boton))))
}
