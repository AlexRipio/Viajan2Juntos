import type { Precio } from '../../data/planes/tipos'
import type { Estilo, Gastos } from '../planear'
import type { Clase } from './jornadas'
import type { Punto } from './tipos'

/* El viaje montado, igual de donde venga: de una guía nuestra o de los datos abiertos. Es lo único que conoce la pantalla. */

export type Foto = { src: string; alt: string; autor?: string; licencia?: string; ficha?: string; wiki?: string }
export type Bloque = {
  id: string
  /** «9:40», «Tarde», «Todo el día». */
  cuando: string
  nombre: string
  texto?: string
  en?: Punto
  /** Número en Wikidata: de ahí salen la foto y la ficha. */
  qid?: number
  clase?: Clase
  /** Cómo se llega desde lo anterior. */
  camino?: string
  /** Por qué está aquí y a esta hora. */
  porque?: string
  /** Se puede quitar y rehacer el día. */
  quitar?: true
}
export type Dia = { fecha: string; etapa: number; traslado?: string; enlace?: string; bloques: Bloque[]; nota?: string }
export type Etapa = {
  id: string
  nombre: string
  en: Punto
  entra: string
  sale: string
  noches: number
  cama: { nivel: Precio; hotel?: string; zona: string; precio: number }
  porque?: string
  quitar?: true
  qid?: number
  foto?: Foto
}
export type Opcion = { id: Estilo; nombre: string; porque: string; gastos: Gastos }
export type Vista = {
  titulo: string
  /** Guía nuestra de la que sale, si la hay. */
  guia?: string
  pista?: { iata: string; nombre: string; en: Punto }
  vuelve?: { iata: string; nombre: string }
  ida: string
  vuelta: string
  aterriza: number
  etapas: Etapa[]
  dias: Dia[]
  opciones: Opcion[]
  opcion: Opcion
  corto: boolean
  avisos: string[]
  fuera: { id: string; nombre: string; porque: string; cabe: boolean }[]
  /** Cuántas maneras se han comparado. */
  comparadas: number
  papeles: { titulo: string; texto: string; enlace?: [texto: string, url: string] }[]
  clima?: { grados: number; lluvia: number; tipo: 'sol' | 'lluvia' | 'frio' }
}
export type Cambios = { sin: string[]; con: string[]; estilo: Estilo }
export const nombresEstilo: Record<Estilo, string> = { barato: 'La más barata', equilibrado: 'La equilibrada', comodo: 'La más cómoda' }

/** Un encargo que no se puede montar, dicho para quien lo lee. */
export class NoSale extends Error {}
