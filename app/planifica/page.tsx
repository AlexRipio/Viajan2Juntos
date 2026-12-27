import type { Metadata } from 'next'
import { colorDe } from '@/components/album/colores'
import { SiteHeader } from '@/components/site-header'
import { Pantalla } from '@/components/viaje/pantalla'
import '@/components/viaje/pantalla.css'
import { trips } from '@/data/site'
import { visitas } from '@/components/planifica/ciudades'
import { aeropuertos, sueltas } from '@/components/planifica/coordenadas'
import { guias as fichas } from '@/src/data/guias'
import type { TripImage } from '@/src/data/images'
import { fotosLocales } from '@/src/data/fotosLocales'
import { esNuestra } from '@/components/album/foto-viaje'
import { planes } from '@/src/data/planes'
import { metaPagina } from '@/src/lib/seo'
import type { DeGuia } from '@/src/lib/viaje/de-guia'
import type { Lugar } from '@/src/lib/viaje/tipos'

export const metadata: Metadata = metaPagina({
  titulo: 'Planificador de viajes: monta tu ruta día a día',
  descripcion: 'Di adónde quieres ir, cuántos días tienes y desde dónde sales. Te montamos la ruta día a día con lo que hay que ver, vuelos y dónde dormir.',
  ruta: '/planifica',
})

const guias: Lugar[] = Object.keys(planes).flatMap((slug) => {
  const t = trips.find((v) => v.slug === slug)
  return t ? [{ id: slug, nombre: t.title, que: t.subtitle, en: [t.mapCoordinates[1], t.mapCoordinates[0]], tipo: 'guia', num: Number(t.mapId), color: colorDe(slug) }] : []
})

const copiaDe = ({ id, url }: TripImage) => (fotosLocales[id] ? `/fotos/${id}-800.webp` : url.replace('width=2600', 'width=960'))
const deGuia: Record<string, DeGuia> = Object.fromEntries(guias.map(({ id }) => {
  const paradas = fichas[id]?.paradas ?? []
  const pista = aeropuertos[planes[id].aeropuerto.iata]
  return [id, {
    donde: { ...sueltas[id], ...Object.fromEntries(paradas.map((p) => [p.id, p.en])), ...Object.fromEntries(Object.entries(visitas[id] ?? {}).map(([v, [, lat, lon]]) => [v, [lat, lon] as [number, number]])) },
    pista: pista && [pista[1], pista[0]],
    fotos: Object.fromEntries(paradas.flatMap(({ id: parada, foto }) => (foto && !esNuestra(foto) ? [[parada, { src: copiaDe(foto), alt: foto.alt, autor: foto.author, licencia: foto.license, ficha: foto.source }]] : []))),
  }]
}))

export default function PlanificaPage() {
  return (
    <main className="album viaje-pantalla">
      <SiteHeader overlay />
      <Pantalla guias={guias} deGuia={deGuia} />
    </main>
  )
}
