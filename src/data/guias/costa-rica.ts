import { extraStops } from '../costaRicaExtras'
import { costaRicaGuideExtras, type PlaceRecommendation } from '../costaRicaGuideExtras'
import { costaRicaGuides } from '../costaRicaGuides'
import { fotosGuia } from '../fotosGuia'
import { initialTripData } from '../tripData'
import { mesasCostaRica } from './mesas/costa-rica'
import type { Guia, Parada, Sitio } from './tipos'

/* Costa Rica tiene página propia. Aquí sus textos toman la forma del resto de guías, para que la ruta, los mapas y las fichas sean los mismos. */

const sitio = (p: PlaceRecommendation): Sitio => [p.name, `${p.label} · ${p.priceRange}`, p.text]

export const paradasCostaRica: (Parada & { slug: string })[] = costaRicaGuides.map((guia) => {
  const extra = costaRicaGuideExtras[guia.slug]
  return {
    id: `parada-${guia.slug}`,
    slug: guia.slug,
    nombre: guia.title,
    tiempo: guia.stay,
    en: initialTripData.destinations.find(({ id }) => id === guia.destinationId)!.coordinates as [number, number],
    buscar: extra.mapQuery,
    foto: fotosGuia[guia.slug].portada,
    texto: guia.intro,
    ver: guia.essentials.map(({ title, text }) => ({ titulo: title, texto: text })),
    truco: guia.advice[0],
    llegar: `${extra.arrival}. ${guia.gettingAround}`,
    dormir: extra.stayRecommendations.map(sitio),
    comer: extra.eatRecommendations.map(sitio),
  }
})

export const extrasCostaRica = extraStops.map(({ name, text, practical }) => ({ titulo: name, texto: `${text} ${practical}` }))

export const mesasDeCostaRica: NonNullable<Guia['mesas']> = {
  titulo: 'Restaurantes en Costa Rica',
  texto: 'De la soda de un casado a la cena con vistas, parada a parada. Toca una zona o un número del mapa y vas a su ficha.',
  grupos: costaRicaGuides.map((guia) => {
    const extra = costaRicaGuideExtras[guia.slug]
    return {
      nombre: guia.title,
      nota: extra.eat,
      sitios: extra.eatRecommendations.map((p) => {
        const { en: _, ...ficha } = mesasCostaRica[p.name] ?? {}
        return { nombre: p.name, zona: p.label, texto: p.text, precio: `${p.priceRange} ${p.priceBasis}`, mapa: new URL(p.mapUrl).searchParams.get('query')!, ...ficha }
      }),
    }
  }),
  nota: 'Las fotos son de los platos, no de cada local. Precios orientativos, sin alcohol, revisados en agosto de 2026. Los sitios sin punto en el mapa son los que no se han podido situar con seguridad: su botón abre la búsqueda en Google Maps.',
}

const puestos = new Set(mesasDeCostaRica.grupos.flatMap(({ sitios }) => sitios.map(({ nombre }) => nombre)))
for (const nombre of Object.keys(mesasCostaRica)) if (!puestos.has(nombre)) throw new Error(`Dónde comer en Costa Rica: no existe «${nombre}»`)
