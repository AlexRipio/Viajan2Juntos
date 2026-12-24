/* Lo que el navegador sabe de un carrusel de /estudio: nada de notas, decisiones ni calendario. */
export type Carrusel = {
  /** El del viaje si ya lo hemos hecho; si no, el de la propia pieza. */
  slug: string
  id: string
  version: string
  nombre: string
  subtitulo: string
  /** Qué se ve en cada lámina, en texto. */
  laminas: string[]
  precios: string
}

/** El servidor solo la entrega si está publicada o hay sesión de /estudio. */
export const rutaCarrusel = ({ id, version }: Carrusel, n: number) => `/revistas/${id}/${version}/${n + 1}`
