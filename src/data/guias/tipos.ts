import type { TripImage } from '../images'

/*
 * Ficha única de cada guía: de aquí salen la página web y la revista que se hojea.
 * Los textos orientan al lector y no cuentan vivencias. Cada precio o requisito tiene su fuente, con fecha, al final
 * de la ficha; lo que dos fuentes dan distinto se dice en el propio texto.
 */
export type Apunte = { titulo: string; texto: string }

/** Nombre, precio o zona, y por qué ir. */
export type Sitio = [nombre: string, dato: string, texto: string]

export type Parada = {
  id: string
  nombre: string
  /** Cuánto tiempo dedicarle. */
  tiempo: string
  /** Latitud y longitud, para el mapa. */
  en: [number, number]
  /** Cómo se busca en Google Maps. */
  buscar: string
  foto?: TripImage
  /** Foto que de momento solo sale en la guía de móvil; al aprobarla para ordenador, pasa a `foto`. */
  fotoMovil?: TripImage
  /** Para sumar o cambiar: no entra en la línea de la ruta. */
  aparte?: true
  texto: string
  ver: Apunte[]
  truco: string
  llegar: string
  dormir: Sitio[]
  /** Otros alojamientos citados en las fuentes, sin más detalle. */
  dormirMas?: string
  comer: Sitio[]
  comerMas?: string
}

export type Ruta = { nombre: string; para: string; dias: [cuando: string, plan: string][] }

export type Fuente = { nombre: string; url: string; que: string; fecha: string; oficial?: true }

export type Guia = {
  /** Título y descripción para buscadores. */
  titulo: string
  descripcion: string
  /** Fecha de la última revisión, AAAA-MM-DD. */
  revisado: string
  entradilla: string
  intro: string[]
  lema: { before: string; accent: string; after: string }
  datos: [etiqueta: string, valor: string][]
  paradas: Parada[]
  rutas: Ruta[]
  platos: { nombre: string; texto: string; precio?: string }[]
  /** Cosas que casi nadie cuenta. */
  trucos: Apunte[]
  /** Costumbres e historias del sitio para llevarse a casa. */
  historias: Apunte[]
  moverse: Apunte[]
  cuando: Apunte[]
  presupuesto: { nota: string; filas: [concepto: string, importe: string][] }
  preparar: Apunte[]
  evitar: string[]
  dudas: { pregunta: string; respuesta: string }[]
  fuentes: Fuente[]
}
