import type { TripImage } from '../../images'

/** Uno de los pasos en que se cuenta el viaje. Cada uno abre su pantalla; el orden y las fases los pone movil/recorrido.ts. */
export type Capitulo = {
  id: string
  titulo: string
  /** Nombre en el menú de arriba, si no vale el de siempre (movil/recorrido.ts). */
  corto?: string
  /** Lo que se lee en la portada, debajo del título. */
  frase: string
  /** Lo que se lee al entrar. */
  relato: string
  foto: TripImage
  /** Secciones de la página que forman el paso. Con más de una, el paso abre con la lista para entrar en cada una. `alias` son anclas que también llevan ahí. */
  partes: { id: string; nombre: string; alias?: string[] }[]
}

export type Lugar = {
  nombre: string
  /** Sin foto si no hay ninguna que sea de ese sitio. */
  foto?: TripImage
  dato?: string
  texto: string
  /** Cómo se busca en Google Maps. */
  mapa: string
}

/** Una carpeta de sitios que ver. `paradas` son las fichas donde está el resto de la zona. */
export type Zona = { id: string; nombre: string; foto: TripImage; lugares: Lugar[]; paradas: string[] }

export type CarpetaPlatos = {
  id: string
  nombre: string
  /** Nombre del plato en la ficha, su foto y, si no es exactamente ese plato, el aviso. Al menos uno lleva foto: es la de la carpeta. */
  platos: { nombre: string; foto?: TripImage; aviso?: string }[]
}

export type Enlace = { texto: string; href: string }

export type GuiaMovil = {
  capitulos: Capitulo[]
  visitar: Zona[]
  platos: CarpetaPlatos[]
  /** Enlaces a Booking de cada alojamiento (movil/booking.ts). */
  booking: Record<string, Enlace[]>
  /** Paradas en las que no hay restaurantes que recomendar, sino un consejo. */
  sinRestaurantes: string[]
}

/** Lo que se lista dentro de una carpeta. `mapa` y `booking` son enlaces ya hechos. */
export type Ficha = { nombre: string; foto?: TripImage; aviso?: string; dato?: string; texto: string; mapa?: string; booking?: Enlace[] }

type CarpetaSuelta = {
  id: string
  nombre: string
  foto: TripImage
  /** Cómo se cuenta lo de dentro: sitio, plato, opción. */
  uno: string
  varios: string
  lista: Ficha[]
  nota?: string
  mas?: { texto: string; href: string }
}

/** Una pantalla de la guía hecha de secciones o, si es corta, de una sola lista. */
export type Estante = { id: string; etiqueta: string } & (
  | { carpetas: CarpetaSuelta[]; siguiente: string }
  | { lista: Ficha[]; nota?: string }
)
