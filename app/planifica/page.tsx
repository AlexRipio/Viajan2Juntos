import type { Metadata } from 'next'
import { colorDe } from '@/components/album/colores'
import { SiteHeader } from '@/components/site-header'
import { Pantalla } from '@/components/viaje/pantalla'
import '@/components/viaje/pantalla.css'
import { trips } from '@/data/site'
import { planes } from '@/src/data/planes'
import { metaPagina } from '@/src/lib/seo'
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

export default function PlanificaPage() {
  return (
    <main className="album viaje-pantalla">
      <SiteHeader overlay />
      <Pantalla guias={guias} />
    </main>
  )
}
