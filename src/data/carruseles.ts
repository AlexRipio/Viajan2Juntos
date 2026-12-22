/* Lo que el navegador sabe de un carrusel de /estudio: nada de notas, decisiones ni calendario. */
export type Carrusel = { slug: string; id: string; version: string; laminas: string[]; precios: string }

/** El servidor solo la entrega si está publicada o hay sesión de /estudio. */
export const rutaCarrusel = ({ id, version }: Carrusel, n: number) => `/revistas/${id}/${version}/${n + 1}`
