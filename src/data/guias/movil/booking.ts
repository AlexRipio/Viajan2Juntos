import type { Enlace } from './tipos'

/*
 * Enlaces normales a Booking, sin afiliación. Booking no deja abrir sus páginas de forma automática, así que la
 * dirección exacta solo se pone cuando un buscador la confirma; en lo demás se abre su buscador con el nombre escrito.
 */
export const paginasDeBooking = (pais: string, paginas: Record<string, string>): Record<string, Enlace[]> =>
  Object.fromEntries(Object.entries(paginas).map(([nombre, pagina]) => [
    nombre, [{ texto: 'Fotos y precios en Booking', href: `https://www.booking.com/hotel/${pais}/${pagina}.html` }],
  ]))

export const buscarEnBooking = (que: string, texto = 'Buscar en Booking'): Enlace =>
  ({ texto, href: `https://www.booking.com/searchresults.es.html?ss=${encodeURIComponent(que)}` })
