import { colorDe } from '@/components/album/colores'
import { trips } from '@/data/site'
import { planes } from '@/src/data/planes'
import type { Lugar } from '@/src/lib/viaje/tipos'

/** Los destinos que tienen guía nuestra y plan escrito a mano. */
export const guiasConPlan: Lugar[] = Object.keys(planes).flatMap((slug) => {
  const t = trips.find((v) => v.slug === slug)
  return t ? [{ id: slug, nombre: t.title, que: t.subtitle, en: [t.mapCoordinates[1], t.mapCoordinates[0]], tipo: 'guia', num: Number(t.mapId), color: colorDe(slug) }] : []
})
