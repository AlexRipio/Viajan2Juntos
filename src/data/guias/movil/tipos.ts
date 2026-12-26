import type { TripImage } from '../../images'

/** Uno de los pasos en que se cuenta el viaje. Cada uno abre su pantalla. */
export type Capitulo = {
  id: string
  fase: string
  titulo: string
  /** Lo que se lee en la portada, debajo del título. */
  frase: string
  /** Lo que se lee al entrar. */
  relato: string
  /** Lo que lleva hasta este paso desde el anterior. */
  puente?: string
  foto: TripImage
  /** Secciones de la página que forman el paso. Con más de una, salen pestañas. `alias` son anclas que también llevan ahí. */
  partes: { id: string; nombre: string; alias?: string[] }[]
}

export type Lugar = {
  nombre: string
  foto: TripImage
  dato: string
  texto: string
  /** Cómo se busca en Google Maps. */
  mapa: string
}

/** Una carpeta de sitios que ver. `paradas` son las fichas donde está el resto de la zona. */
export type Zona = { id: string; nombre: string; foto: TripImage; lugares: Lugar[]; paradas: string[] }

export type CarpetaPlatos = {
  id: string
  nombre: string
  /** Nombre del plato en la ficha, su foto y, si no es exactamente ese plato, el aviso. */
  platos: { nombre: string; foto: TripImage; aviso?: string }[]
}

export type GuiaMovil = {
  capitulos: Capitulo[]
  visitar: Zona[]
  platos: CarpetaPlatos[]
  /** Página de Booking de cada alojamiento, localizada con un buscador (Booking no deja abrirlas de forma automática). Son enlaces normales, sin afiliación. */
  booking: Record<string, string>
  /** Paradas en las que no hay restaurantes que recomendar, sino un consejo. */
  sinRestaurantes: string[]
}
