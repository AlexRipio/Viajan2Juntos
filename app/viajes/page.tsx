import type { Metadata } from 'next'
import { GuiasEnTexto } from '@/components/guias-en-texto'
import { JsonLd } from '@/components/json-ld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TripsShowcase } from '@/components/trips-showcase'
import { trips } from '@/data/site'
import { porVisitar } from '@/src/data/porVisitar'
import { siteUrl } from '@/src/data/siteSeo'
import { grafo, idMarca, idWeb, metaPagina, migas } from '@/src/lib/seo'

/** Las guías nuevas salen al llegar su fecha: la página se rehace cada cinco minutos. */
export const revalidate = 300

const titulo = 'Guías de viaje, rutas e itinerarios'

export const metadata: Metadata = metaPagina({
  titulo,
  descripcion: 'Guías de viaje de Viajan2Juntos organizadas por continente y país: rutas por libre, mapas, itinerarios y consejos útiles para preparar cada destino.',
  ruta: '/viajes',
})

/** Solo las guías completas: las que están a medias no se enseñan a los buscadores. */
const guias = [
  ...trips.filter(({ available }) => available).map(({ slug, title }) => ({ nombre: title, ruta: `/viajes/${slug}` })),
  ...porVisitar.filter(({ guia }) => guia).map(({ slug, title }) => ({ nombre: title, ruta: `/viajes/${slug}` })),
]

export default function TripsPage() {
  return (
    <main className="album">
      <JsonLd
        data={grafo(
          {
            '@type': 'CollectionPage',
            '@id': `${siteUrl}/viajes#collection`,
            url: `${siteUrl}/viajes`,
            name: titulo,
            description: 'Archivo de viajes de Viajan2Juntos organizado por destinos.',
            inLanguage: 'es-ES',
            isPartOf: { '@id': idWeb },
            publisher: { '@id': idMarca },
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: guias.map(({ nombre, ruta }, i) => ({ '@type': 'ListItem', position: i + 1, name: nombre, url: `${siteUrl}${ruta}` })),
            },
          },
          migas(['Viajes', '/viajes']),
        )}
      />
      <SiteHeader />
      <TripsShowcase trips={trips} />
      <GuiasEnTexto />
      <SiteFooter />
    </main>
  )
}
