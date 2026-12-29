import { el } from './dom.js'

/** Los tipos de guía. El color es el mismo en las listas, en el calendario y en su leyenda. */
export const TIPOS = {
  A: { nombre: 'DESTINOS', corto: 'destinos' },
  B: { nombre: 'ACTIVIDADES', corto: 'actividades', estilo: 'estilo-actividades' },
  C: { nombre: 'SITIOS DONDE COMER', corto: 'comer', estilo: 'estilo-sitios' },
  D: { nombre: 'CONSEJOS', corto: 'consejos' },
  V: { nombre: 'VÍDEOS', corto: 'vídeos' },
}

/** Se distinguen por el principio del id: actividades-londres, sitios-roma, consejos-esim, clip-cuenta-roma. */
const PRINCIPIOS = { 'actividades-': 'B', 'sitios-': 'C', 'consejos-': 'D', 'clip-': 'V' }
export const tipoDe = ({ id }) => PRINCIPIOS[Object.keys(PRINCIPIOS).find((principio) => id.startsWith(principio))] ?? 'A'

/** Los que se enseñan: los consejos y los vídeos, solo cuando hay alguno. */
export const tiposDe = (piezas) => Object.entries(TIPOS).filter(([tipo]) => !['D', 'V'].includes(tipo) || piezas.some((pieza) => tipoDe(pieza) === tipo))

/** La letra con su color: nunca va el color solo. */
export const chapa = (tipo) => el('b', { class: 'chapa', 'data-tipo': tipo }, tipo)

/** Desde ese día, uno de cada: B, C, A y vuelta a empezar. */
const PRIMER_DIA = '2026-12-26'
const RUEDA = ['B', 'C', 'A']
/** Los consejos y los vídeos no tienen turno: les vale cualquier día. */
export const leToca = (tipo, fecha) => !RUEDA.includes(tipo) || tocaEl(fecha) === tipo
export function tocaEl(fecha) {
  const dias = (Date.parse(fecha) - Date.parse(PRIMER_DIA)) / 86400000
  return dias < 0 ? null : RUEDA[dias % 3]
}
