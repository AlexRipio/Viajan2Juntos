// Ideas de vídeos para valorar: una lista con la pregunta a la vista y cada idea en su pantalla.
import { el, icono } from './dom.js'
import { respuestasDe, TRAZOS } from './ideas.js'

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

/** Las que esa persona aún no ha votado. */
export const sinVotar = (videos, hilo, persona) => videos.ideas.filter(({ id }) => !votoDe(hilo, id, persona))

const pasar = (rotulo, trazo, clase, onclick) => el('button', { class: `flecha ${clase}`, type: 'button', 'aria-label': rotulo, onclick }, icono(trazo))

/** `contar({ sobre, titulo, voto, hablando })` abre la hoja de voz o texto; `votar(id, voto)` guarda el voto. */
export function pintarVideos({ videos, hilo, quien, personas, conMicro, titulo, ir, contar }) {
  const { pregunta, ideas } = videos
  const faltan = sinVotar(videos, hilo, quien)
  const empezar = faltan[0] ?? ideas[0]
  const responder = (hablando) => contar({ sobre: pregunta.id, titulo: pregunta.titulo, hablando })
  return el('section', { class: 'ideas videos' }, titulo,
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
    el('ol', { class: 'indice', 'aria-label': 'Todas las ideas' }, ...ideas.map(({ id, titulo: nombre, nueva }) =>
      el('li', {}, el('button', { type: 'button', onclick: () => ir(id) }, el('b', {}, nombre), votos(hilo, id, personas) || (nueva && el('span', { class: 'sello', 'data-voto': 'nueva' }, 'NUEVA')))))))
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

export function pintarVideo(idea, { videos, hilo, quien, personas, ir, votar, contar }) {
  const { ideas } = videos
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
      idea.nueva && !mio && el('span', { class: 'sello', 'data-voto': 'nueva' }, 'NUEVA'),
      pasar('Idea anterior', 'M15 4l-8 8 8 8', '', () => ir(ideas[n - 1]?.id ?? 'videos')),
      el('span', {}, `${n + 1} de ${ideas.length}`),
      pasar(ideas[n + 1] ? 'Idea siguiente' : 'Volver a la lista', 'M9 4l8 8-8 8', mio ? 'sigue' : '', () => ir(ideas[n + 1]?.id ?? 'videos'))),
    el('div', { class: 'cuenta-idea' },
      el('h1', {}, idea.titulo),
      el('p', { class: 'gancho' }, idea.gancho),
      dato('SE VE', idea.se_ve),
      dato('EDICIÓN', [idea.edicion, idea.duracion && `${/^\d/.test(idea.duracion) ? 'Dura ' : ''}${idea.duracion}.`].filter(Boolean).join(' ')),
      dato('HACE FALTA', idea.hace_falta),
      idea.grabar && videos.guia && consejos(videos.guia),
      votos(hilo, idea.id, personas.filter((persona) => persona !== quien)),
      respuestasDe(sobreElla(hilo, idea.id)),
      el('button', { class: 'enlace', type: 'button', onclick: () => contar({ sobre: idea.id, titulo: 'CUÉNTAME' }) }, 'comentar algo')),
    el('div', { class: 'votar' }, el('p', { class: 'aviso', role: 'alert' }), el('div', { class: 'fila', role: 'group', 'aria-label': '¿Qué te parece?' }, ...Object.keys(VOTOS).map(boton))))
}
