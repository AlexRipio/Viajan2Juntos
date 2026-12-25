import { el } from './dom.js'

/** Los tres tipos de guía. El color es el mismo en las listas, en el calendario y en su leyenda. */
export const TIPOS = {
  A: { nombre: 'DESTINOS', corto: 'destinos' },
  B: { nombre: 'ACTIVIDADES', corto: 'actividades', estilo: 'estilo-actividades' },
  C: { nombre: 'SITIOS DONDE COMER', corto: 'comer', estilo: 'estilo-sitios' },
}

/** Se distinguen por el principio del id: actividades-londres, sitios-roma. */
export const tipoDe = ({ id }) => (id.startsWith('actividades-') ? 'B' : id.startsWith('sitios-') ? 'C' : 'A')

/** La letra con su color: nunca va el color solo. */
export const chapa = (tipo) => el('b', { class: 'chapa', 'data-tipo': tipo }, tipo)

/** Desde ese día, uno de cada: B, C, A y vuelta a empezar. */
const PRIMER_DIA = '2026-12-26'
const RUEDA = ['B', 'C', 'A']
export function tocaEl(fecha) {
  const dias = (Date.parse(fecha) - Date.parse(PRIMER_DIA)) / 86400000
  return dias < 0 ? null : RUEDA[dias % 3]
}
