/** Enlace de Google Maps a un sitio; con la zona delante para no acabar en otra ciudad. */
export const enMapa = (texto: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(texto)}`

/** Google Maps con la ruta hasta un sitio desde donde esté quien lo abre. */
export const hastaAlli = (texto: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(texto)}`
