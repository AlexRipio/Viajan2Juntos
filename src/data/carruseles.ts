/* Lo que el navegador sabe de un carrusel de /estudio: nada de notas, decisiones ni calendario. */
export type Carrusel = { slug: string; id: string; version: string; laminas: string[]; precios: string }

/** Las imágenes siguen detrás de la sesión de /estudio. */
export const rutaCarrusel = ({ id, version }: Carrusel, n: number) => `/estudio/lamina/${id}/${version}/${n + 1}`
