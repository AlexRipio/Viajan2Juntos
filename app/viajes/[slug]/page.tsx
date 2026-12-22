import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import {
  ArrowDown,
  ArrowRight, BookOpen,
  CalendarDays,
  Camera,
  Check,
  Clock3,
  Map,
  MapPin,
  NotebookPen,
  Route,
  Users,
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
import { IatiContextualText, IatiEditorialCard } from '@/components/iati-affiliate'
import { LivingStatement } from '@/components/living-statement'
import { Reveal } from '@/components/reveal'
import { SiteFooter } from '@/components/site-footer'
import { TripSectionNav } from '@/components/trip-section-nav'
import { SiteHeader } from '@/components/site-header'
import { trips } from '@/data/site'
import { fotosViajes } from '@/src/data/fotosViajes'
import { travelJournals } from '@/src/data/travelJournals'
import { contentUpdatedAt, defaultSocialImage, siteLaunchedAt, siteName, siteUrl } from '@/src/data/siteSeo'

export function generateStaticParams() {
  return trips.filter((trip) => trip.slug !== 'costa-rica-2026').map((trip) => ({ slug: trip.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const trip = trips.find((item) => item.slug === slug && item.slug !== 'costa-rica-2026')
  const journal = travelJournals[slug]
  if (!trip || !journal) return {}
  const description = `${journal.introTitle} Guía de viaje de Andrea y Alejandro con mapa, ruta, lugares y consejos para preparar el destino.`
  const socialImage = trip.hasPersonalPhotos ? trip.image.url : defaultSocialImage

  return {
    title: trip.title,
    description,
    alternates: { canonical: `/viajes/${trip.slug}` },
    robots: trip.available
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: 'article',
      url: `/viajes/${trip.slug}`,
      title: `${trip.title} | Viajan2Juntos`,
      description,
      publishedTime: `${siteLaunchedAt}T12:00:00+02:00`,
      modifiedTime: `${contentUpdatedAt}T12:00:00+02:00`,
      authors: [`${siteUrl}/nosotros`],
      images: [{ url: socialImage, alt: trip.image.alt }],
    },
  }
}

export default async function TravelJournalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tripIndex = trips.findIndex((item) => item.slug === slug && item.slug !== 'costa-rica-2026')
  const trip = trips[tripIndex]
  const journal = travelJournals[slug]
  if (!trip || !journal) notFound()

  const fotos = fotosViajes[trip.slug]
  const previous = trips[(tripIndex - 1 + trips.length) % trips.length]
  const next = trips[(tripIndex + 1) % trips.length]
  const hasRoute = journal.route.length > 0
  const hasPlaces = journal.places.length > 0
  const hasNotes = journal.reflections.length > 0 || journal.practical.length > 0

  return (
    <main
      className="album travel-journal-page destination-blog-guide"
      style={{
        '--destino': colorDe(trip.slug),
      } as CSSProperties}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: trip.title,
          description: journal.introTitle,
          url: `${siteUrl}/viajes/${trip.slug}`,
          mainEntityOfPage: `${siteUrl}/viajes/${trip.slug}`,
          datePublished: siteLaunchedAt,
          dateModified: contentUpdatedAt,
          inLanguage: 'es-ES',
          author: [
            { '@type': 'Person', name: 'Andrea', url: `${siteUrl}/nosotros` },
            { '@type': 'Person', name: 'Alejandro', url: `${siteUrl}/nosotros` },
          ],
          publisher: { '@id': `${siteUrl}/#publisher`, '@type': 'Organization', name: siteName, url: siteUrl },
          isPartOf: { '@id': `${siteUrl}/#website` },
        }}
      />
      <SiteHeader overlay />

      <Portada
        slug={trip.slug}
        titulo={trip.title}
        antes={<p className="nota">{journal.kicker}</p>}
        foto={<Foto image={trip.image} sizes="100vw" fetchPriority="high" />}
      >
        <p className="portada-sub">{trip.subtitle}</p>
        <div className="portada-botones">
          <a className="button" href="#historia">Abrir la guía <ArrowDown size={20} /></a>
          <BotonRevista slug={trip.slug} className="button button-crema">Hojear la revista <BookOpen size={20} /></BotonRevista>
        </div>
        <p className="portada-estado"><strong>Guía del destino</strong> {trip.status}</p>
      </Portada>

      <TripSectionNav
        ariaLabel={`Secciones del viaje a ${trip.title}`}
        items={[
          { href: '#historia', label: 'La guía' },
          { href: '#mapa', label: 'Mapa' },
          ...(hasRoute ? [{ href: '#ruta', label: 'Ruta' }] : []),
          ...(hasPlaces ? [{ href: '#lugares', label: 'Lugares' }] : []),
          ...(hasNotes ? [{ href: '#notas', label: 'Notas' }] : []),
          { href: '#seguro', label: 'Seguro' },
          { href: '#fotos', label: 'Fotos' },
        ]}
      />

      <section className="journal-intro" id="historia">
        <div className="section-shell journal-intro-grid">
          <Reveal>
            <span className="eyebrow">Guía del viaje</span>
            <h2>{journal.introTitle}</h2>
          </Reveal>
          <Reveal className="journal-intro-copy" delay={0.1}>
            {journal.intro.map((paragraph) => <p key={paragraph}><IatiContextualText text={paragraph} slug={trip.slug} /></p>)}
          </Reveal>
        </div>
        <div className="section-shell journal-facts">
          <div><MapPin /><small>Destino</small><strong>{trip.territory}</strong></div>
          <div><CalendarDays /><small>Cuándo</small><strong>{trip.dates}</strong></div>
          <div><Clock3 /><small>Duración</small><strong>{trip.duration}</strong></div>
          <div><Route /><small>Tipo de viaje</small><strong>{journal.tripType}</strong></div>
          <div><Users /><small>Con quién</small><strong>{journal.companions.replace('TODO: confirmar acompañantes', 'Por confirmar')}</strong></div>
        </div>
      </section>

      <FranjaFoto image={fotos.franja} />

      <section className="journal-map-section" id="mapa">
        <div className="section-shell journal-map-grid">
          <Reveal className="journal-map-copy">
            <span className="eyebrow eyebrow-light">Ponlo en el mapa</span>
            <h2>Antes de contar la ruta, hay que saber <em>dónde estamos.</em></h2>
            <p>Este mapa sitúa el viaje sin inventar paradas. Cuando recuperemos el recorrido exacto, añadiremos aquí cada etapa en su orden real.</p>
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

      <section className="journal-confirmed">
        <div className="section-shell">
          <Reveal className="journal-section-heading">
            <span className="eyebrow">Lo que sí sabemos</span>
            <h2>Recuerdos confirmados.<br /><em>Sin rellenar los huecos.</em></h2>
          </Reveal>
          <div className="journal-confirmed-grid">
            {journal.confirmed.map((item, index) => (
              <Reveal className="journal-confirmed-card" delay={index * 0.05} key={item}>
                <span>0{index + 1}</span><Check /><p><IatiContextualText text={item} slug={trip.slug} /></p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {hasRoute && (
        <section className="journal-route" id="ruta">
          <div className="section-shell">
            <Reveal className="journal-section-heading">
              <span className="eyebrow eyebrow-light">La ruta que podemos confirmar</span>
              <h2>Paradas que ya tienen <em>nombre propio.</em></h2>
            </Reveal>
            <div className="journal-route-list">
              {journal.route.map((stop, index) => (
                <Reveal className="journal-route-stop" key={`${stop.title}-${index}`}>
                  <span className="journal-route-number">{String(index + 1).padStart(2, '0')}</span>
                  <div><small>{stop.label}</small><h3>{stop.title}</h3><p><IatiContextualText text={stop.text} slug={trip.slug} /></p></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <GaleriaFotos forma="doble" fotos={fotos.doble} etiqueta={`Dos fotos de ${trip.title}`} />

      <section className="journal-statement">
        <div className="section-shell">
          <LivingStatement {...journal.statement} />
        </div>
      </section>

      {hasPlaces && (
        <section className="journal-places" id="lugares">
          <div className="section-shell">
            <Reveal className="journal-section-heading">
              <span className="eyebrow">Los lugares</span>
              <h2>Lo que ya podemos contar <em>con honestidad.</em></h2>
            </Reveal>
            <div className="journal-places-grid">
              {journal.places.map((place, index) => (
                <Reveal className="journal-place-card" delay={index * 0.06} key={place.title}>
                  <span>{String(index + 1).padStart(2, '0')}</span><MapPin /><h3>{place.title}</h3><p><IatiContextualText text={place.text} slug={trip.slug} /></p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {hasNotes && (
        <section className="journal-notes" id="notas">
          <div className="section-shell">
            <Reveal className="journal-section-heading">
              <span className="eyebrow eyebrow-light">Notas al margen</span>
              <h2>Lo que el viaje nos dejó.</h2>
            </Reveal>
            <div className="journal-notes-grid">
              {[...journal.reflections, ...journal.practical].map((note) => (
                <Reveal className="journal-note" key={note.title}>
                  <NotebookPen /><h3>{note.title}</h3><p><IatiContextualText text={note.text} slug={trip.slug} /></p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <IatiEditorialCard slug={trip.slug} scope={trip.scope} destination={trip.title} />

      <section className="journal-gallery" id="fotos">
        <div className="section-shell">
          <Reveal className="journal-section-heading">
            <span className="eyebrow">Diario visual</span>
            <h2>{trip.title}, en imágenes.</h2>
            <p>Son fotos del lugar, no nuestras. Toca cualquiera para verla en grande.</p>
          </Reveal>
        </div>
        <GaleriaFotos forma="mosaico" fotos={fotos.galeria} etiqueta={`Fotos de ${trip.title}`} />
        <div className="section-shell">
          <Reveal className="journal-section-heading">
            <h2>Aquí irán las nuestras.</h2>
          </Reveal>
          <div className="journal-photo-placeholders">
            {journal.todoPhotos.map((item, index) => (
              <Reveal className="journal-photo-placeholder" key={item}>
                <Camera /><span>Foto {String(index + 1).padStart(2, '0')}</span><p>{item.replace('TODO: ', '')}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FranjaFoto image={fotos.cierre} />

      <section className="journal-pending">
        <div className="section-shell journal-pending-grid">
          <Reveal>
            <span className="eyebrow eyebrow-light">Esta guía seguirá creciendo</span>
            <h2>Lo próximo es volver a nuestras reservas, fotos y notas.</h2>
            <p>No verás datos personales inventados. Estos son exactamente los detalles que faltan para convertir esta base en nuestra historia completa.</p>
          </Reveal>
          <ul>
            {journal.todoDetails.map((item) => <li key={item}><span>→</span>{item.replace('TODO: completar con Alejandro — ', '')}</li>)}
          </ul>
        </div>
      </section>

      <nav className="journal-neighbours section-shell" aria-label="Otros viajes">
        <Link href={`/viajes/${previous.slug}`} style={{ '--fondo': colorDe(previous.slug) } as CSSProperties}><Dibujo slug={previous.slug} /><span><small>Viaje anterior</small>{previous.title}</span></Link>
        <Link href="/viajes"><Map /><span><small>Ver el atlas</small>Todos los viajes</span></Link>
        <Link href={`/viajes/${next.slug}`} style={{ '--fondo': colorDe(next.slug) } as CSSProperties}><Dibujo slug={next.slug} /><span><small>Siguiente viaje</small>{next.title}</span></Link>
      </nav>
      <SiteFooter />
    </main>
  )
}
