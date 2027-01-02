import type { TripImage } from '../images'

/*
 * Ficha única de cada guía: de aquí salen la página web y la revista que se hojea.
 * Los textos orientan al lector y no cuentan vivencias. Cada precio o requisito tiene su fuente, con fecha, al final
 * de la ficha; lo que dos fuentes dan distinto se dice en el propio texto.
 */
export type Apunte = { titulo: string; texto: string }

/** Nombre, precio o zona, y por qué ir. */
export type Sitio = [nombre: string, dato: string, texto: string]

/** Lo que se sabe de un sitio concreto: su punto comprobado y lo que va en su ficha (components/guia/ficha-sitio.tsx). */
export type Detalle = {
  /** Latitud y longitud de la puerta o del centro del sitio. Con su fuente, en el archivo de puntos. */
  en?: [number, number]
  /** Sustituye al texto corto de la guía, sin repetir los datos que van aparte. */
  texto?: string
  /** Lo que no hay que perderse. */
  mira?: string
  precio?: string
  horario?: string
  /** Cuánto se tarda en verlo, orientativo. */
  tiempo?: string
  llegar?: string
  /** Cómo se busca en Google Maps. */
  mapa?: string
  foto?: TripImage
}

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
  /** Foto de la guía de móvil, si es otra. En ordenador sale solo `foto`. */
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

/** Un sitio donde comer contado entero, para la sección «Restaurantes». */
export type Mesa = {
  nombre: string
  zona: string
  texto: string
  /** Qué pedir. */
  pide?: string
  direccion?: string
  /** Con el mes en que se vio. */
  precio?: string
  horario?: string
  llegar?: string
  /** Cómo se busca en Google Maps. */
  mapa: string
  /** Foto del plato, no del local. */
  foto?: TripImage
}

/** Lo de comer que no lleva ficha: un puesto, una costumbre o un sitio citado de pasada. `zona` es dónde se busca en el mapa. */
export type Consejo = { nombre: string; dato: string; texto: string; zona?: string }

/** Un plan con su precio y, si se reserva en una web oficial, su enlace. */
export type Reserva = { nombre: string; precio: string; texto: string; enlace?: [texto: string, url: string]; mapa: string; foto: TripImage }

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
  /** Restaurantes, con dirección y mapa. Ancla: #donde-comer. */
  mesas?: { titulo: string; texto: string; grupos: { nombre: string; sitios: Mesa[]; consejos?: Consejo[]; nota?: string }[]; nota: string }
  /** Planes con su enlace de reserva. Ancla: #planes. */
  reservas?: { titulo: string; texto: string; planes: Reserva[]; nota: string }
  /** Punto y ficha de cada sitio, por su nombre en `mesas`, `reservas` y el «ver» de las paradas. Con esto salen los mapas con fichas. */
  sitios?: Record<string, Detalle>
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
