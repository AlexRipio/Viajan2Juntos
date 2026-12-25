import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import {
  ArrowDown,
  ArrowRight, BookOpen,
  Clock3,
  Compass,
  Map,
  MapPin,
  Route,
} from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Foto } from '@/components/album/foto'
import { Dibujo } from '@/components/album/dibujos'
import { Portada } from '@/components/album/portada'
import { colorDe } from '@/components/album/colores'
import { FranjaFoto } from '@/components/album/foto-viaje'
import { GaleriaFotos } from '@/components/album/galeria-fotos'
import { BotonRevista } from '@/components/revista/boton-revista'
import { JsonLd } from '@/components/json-ld'
import { IatiEditorialCard } from '@/components/iati-affiliate'
import { Reveal } from '@/components/reveal'
import { SiteFooter } from '@/components/site-footer'
import { TripSectionNav } from '@/components/trip-section-nav'
import { SiteHeader } from '@/components/site-header'
import { trips } from '@/data/site'
import { fotosViajes } from '@/src/data/fotosViajes'
import { travelJournals } from '@/src/data/travelJournals'
import { fotoPublica } from '@/src/data/fotosLocales'
import { contentUpdatedAt, siteLaunchedAt } from '@/src/data/siteSeo'
import { articulo, grafo, metaPagina, migas } from '@/src/lib/seo'

/** Costa Rica y Albania tienen página propia. */
const conPagina = trips.filter(({ slug }) => slug in travelJournals)

export function generateStaticParams() {
  return conPagina.map((trip) => ({ slug: trip.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const trip = conPagina.find((item) => item.slug === slug)
  if (!trip) return {}

  return metaPagina({
    titulo: trip.title,
    descripcion: `${trip.subtitle}. Guía de viaje de ${trip.title} con mapa y fotos para preparar el destino.`,
    ruta: `/viajes/${trip.slug}`,
    ...(trip.hasPersonalPhotos && { imagen: { url: trip.image.url, alt: trip.image.alt } }),
    ...(!trip.available && { robots: { index: false, follow: true } }),
    publicado: siteLaunchedAt,
    revisado: contentUpdatedAt,
  })
}

export default async function TravelJournalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const trip = conPagina.find((item) => item.slug === slug)
  const journal = travelJournals[slug]
  if (!trip) notFound()
  const tripIndex = trips.indexOf(trip)

  const fotos = fotosViajes[trip.slug]
  const previous = trips[(tripIndex - 1 + trips.length) % trips.length]
  const next = trips[(tripIndex + 1) % trips.length]

  return (
    <main
      className="album travel-journal-page destination-blog-guide"
      style={{
        '--destino': colorDe(trip.slug),
      } as CSSProperties}
    >
      <JsonLd
        data={grafo(
          articulo({
            titulo: trip.title,
            descripcion: trip.subtitle,
            ruta: `/viajes/${trip.slug}`,
            publicado: siteLaunchedAt,
            revisado: contentUpdatedAt,
            imagenes: [fotoPublica(trip.image)],
          }),
          migas(['Viajes', '/viajes'], [trip.title, `/viajes/${trip.slug}`]),
        )}
      />
      <SiteHeader overlay />

      <Portada
        slug={trip.slug}
        titulo={trip.title}
        antes={<p className="nota">{trip.territory}</p>}
        foto={<Foto image={trip.image} sizes="100vw" fetchPriority="high" />}
      >
        <p className="portada-sub">{trip.subtitle}</p>
        <div className="portada-botones">
          <a className="button" href="#historia">Abrir la guía <ArrowDown size={20} /></a>
          <BotonRevista slug={trip.slug} className="button button-crema">Hojear la revista <BookOpen size={20} /></BotonRevista>
        </div>
      </Portada>

      <TripSectionNav
        ariaLabel={`Secciones de la guía de ${trip.title}`}
        items={[
          { href: '#historia', label: 'La guía' },
          { href: '#mapa', label: 'Mapa' },
          { href: '#seguro', label: 'Seguro' },
          { href: '#fotos', label: 'Fotos' },
        ]}
      />

      <section className="journal-intro" id="historia">
        <div className="section-shell">
          <Reveal className="journal-section-heading">
            <span className="eyebrow">Guía de viaje</span>
            <h2>{trip.subtitle}.</h2>
          </Reveal>
        </div>
        <div className="section-shell journal-facts">
          <div><MapPin /><small>Destino</small><strong>{trip.territory}</strong></div>
          <div><Route /><small>Paradas</small><strong>{trip.bases}</strong></div>
          {trip.duration && <div><Clock3 /><small>Duración</small><strong>{trip.duration}</strong></div>}
          <div><Compass /><small>Tipo de viaje</small><strong>{journal.tripType}</strong></div>
        </div>
      </section>

      <FranjaFoto image={fotos.franja} />

      <section className="journal-map-section" id="mapa">
        <div className="section-shell journal-map-grid">
          <Reveal className="journal-map-copy">
            <span className="eyebrow eyebrow-light">Ponlo en el mapa</span>
            <h2>Así te ubicas <em>de un vistazo.</em></h2>
            <p>Muévete por el mapa y guárdate lo que te interese en Google Maps, que luego en ruta se agradece.</p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(journal.mapQuery)}`} target="_blank" rel="noreferrer">
              Abrir en Google Maps <ArrowRight />
            </a>
          </Reveal>
          <Reveal className="journal-map-frame" delay={0.1}>
            <iframe
              title={`Mapa de ${trip.title}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(journal.mapQuery)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>
        </div>
      </section>

      <GaleriaFotos forma="doble" fotos={fotos.doble} etiqueta={`Dos fotos de ${trip.title}`} />

      <IatiEditorialCard slug={trip.slug} scope={trip.scope} destination={trip.title} />

      <section className="journal-gallery" id="fotos">
        <div className="section-shell">
          <Reveal className="journal-section-heading">
            <span className="eyebrow">Fotos</span>
            <h2>{trip.title}, en imágenes.</h2>
            <p>Toca una para verla en grande. La autoría está en los <Link href="/creditos">créditos</Link>.</p>
          </Reveal>
        </div>
        <GaleriaFotos forma="mosaico" fotos={fotos.galeria} etiqueta={`Fotos de ${trip.title}`} />
      </section>

      <FranjaFoto image={fotos.cierre} />

      <nav className="journal-neighbours section-shell" aria-label="Otras guías">
        <Link href={`/viajes/${previous.slug}`} style={{ '--fondo': colorDe(previous.slug) } as CSSProperties}><Dibujo slug={previous.slug} /><span><small>Guía anterior</small>{previous.title}</span></Link>
        <Link href="/viajes"><Map /><span><small>Ver el atlas</small>Todas las guías</span></Link>
        <Link href={`/viajes/${next.slug}`} style={{ '--fondo': colorDe(next.slug) } as CSSProperties}><Dibujo slug={next.slug} /><span><small>Siguiente guía</small>{next.title}</span></Link>
      </nav>
      <SiteFooter />
    </main>
  )
}
