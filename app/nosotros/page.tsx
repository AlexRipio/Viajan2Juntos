import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { ArrowRight, Camera, Compass, Heart, Map, NotebookPen, Route, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { colorDe } from '@/components/album/colores'
import { Dibujo } from '@/components/album/dibujos'
import { JsonLd } from '@/components/json-ld'
import { Reveal } from '@/components/reveal'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { trips } from '@/data/site'
import { images } from '@/src/data/images'
import { siteName, siteUrl, tiktokUrl } from '@/src/data/siteSeo'
import { grafo, idMarca, idWeb, metaPagina, migas, personas } from '@/src/lib/seo'

export const metadata: Metadata = metaPagina({
  titulo: 'Quiénes somos: Andrea y Alejandro',
  descripcion: 'La historia y la forma de viajar de Andrea y Alejandro, la pareja que escribe Viajan2Juntos.',
  ruta: '/nosotros',
  imagen: { url: '/about/barco-costa-rica-1152.webp', alt: 'Andrea y Alejandro navegando en Costa Rica' },
})

const sitios = [images.personalManuelAntonioSunset, images.personalSantaTeresaBeach, images.personalMonkeyManuelAntonio]

export default function AboutPage() {
  return (
    <main className="album about-page">
      <JsonLd
        data={grafo(
          {
            '@type': 'ProfilePage',
            '@id': `${siteUrl}/nosotros#pagina`,
            url: `${siteUrl}/nosotros`,
            inLanguage: 'es-ES',
            isPartOf: { '@id': idWeb },
            mainEntity: { '@id': idMarca, '@type': 'Organization', name: siteName, url: siteUrl, sameAs: [tiktokUrl], founder: personas },
          },
          migas(['Quiénes somos', '/nosotros']),
        )}
      />
      <SiteHeader overlay />
      <section className="about-hero">
        <div className="portada-foto"><img src="/about/barco-costa-rica-1152.webp" srcSet="/about/barco-costa-rica.webp 900w, /about/barco-costa-rica-1152.webp 1152w" sizes="100vw" width="1152" height="1536" fetchPriority="high" alt="Andrea y Alejandro navegando junto a la costa de Costa Rica" /></div>
        <Reveal className="about-hero-copy">
          <span>Andrea & Alejandro</span>
          <h1>Dos personas,<br />una misma forma<br />de mirar el mundo.</h1>
          <p>Viajan2Juntos es donde guardamos las historias que nos traemos y las guías que preparamos, por si te sirven a ti también.</p>
        </Reveal>
      </section>

      <section className="about-story-section">
        <div className="section-shell about-story-grid">
          <Reveal className="about-portrait-placeholder about-real-portrait">
            <img src="/about/aventura-montana.webp" alt="Andrea y Alejandro preparados para una aventura de montaña en Costa Rica" />
            <div><strong>Extremo Park, Monteverde</strong></div>
          </Reveal>
          <Reveal className="about-story-copy" delay={0.1}>
            <span className="eyebrow">Quiénes somos</span>
            <h2>No vivimos viajando. Viajamos para vivir un poco más.</h2>
            <p>Somos Andrea y Alejandro, una pareja que disfruta tanto imaginando una ruta como recorriéndola. Nos gusta investigar, organizar lo importante y dejar espacio suficiente para que el viaje también nos sorprenda.</p>
            <p>Este blog no nace para presumir de destinos. Nace para conservar los pequeños detalles: aquella carretera, una comida inesperada, un paisaje que obligó a parar o el plan que salió distinto y acabó siendo el mejor recuerdo.</p>
            <div className="about-handwritten">Nuestro álbum, nuestra guía, nuestra historia. Y ahora, también puede ser la tuya.</div>
            <figure className="about-candid-photo">
              <img src="/about/senderismo-selva.webp" alt="Andrea y Alejandro haciendo senderismo por la selva de Costa Rica" />
              <figcaption>Bosque Nuboso de Monteverde</figcaption>
            </figure>
          </Reveal>
        </div>
        <div className="section-shell trio">
          {sitios.map(({ url, alt, location }, index) => (
            <Reveal className="cuadro" delay={index * 0.1} key={url}><figure><img src={url} width="960" height="1280" loading="lazy" alt={alt} /><figcaption>{location}</figcaption></figure></Reveal>
          ))}
        </div>
      </section>

      <section className="about-values">
        <div className="section-shell">
          <Reveal className="about-section-heading"><span className="eyebrow eyebrow-light">Nuestra manera de viajar</span><h2>Con curiosidad, sin correr y siempre juntos.</h2></Reveal>
          <div className="about-value-grid">
            <Reveal><Compass /><span>01</span><h3>Mirar con curiosidad</h3><p>Intentamos entender cada lugar más allá de la fotografía y regresar con preguntas nuevas.</p></Reveal>
            <Reveal delay={.07}><Route /><span>02</span><h3>Planear sin encorsetarnos</h3><p>Llevamos una ruta clara, pero dejamos hueco para desviarnos cuando el camino lo merece.</p></Reveal>
            <Reveal delay={.14}><Heart /><span>03</span><h3>Compartir el recuerdo</h3><p>Viajar juntos convierte cada anécdota en una parte de nuestra propia historia.</p></Reveal>
          </div>
        </div>
      </section>

      <section className="about-timeline-section">
        <div className="section-shell about-timeline-grid">
          <Reveal><span className="eyebrow">Nuestras guías</span><h2>Un mapa que solo acaba de empezar.</h2><p>Playa, montaña o fin de semana con tapas. Tú eliges.</p></Reveal>
          <div className="about-trip-years">
            {trips.map((trip, index) => (
              <Reveal delay={index * .06} key={trip.slug}>
                <Link href={`/viajes/${trip.slug}`} style={{ '--fondo': colorDe(trip.slug) } as CSSProperties}>
                  <span>{trip.continent}</span><div><h3>{trip.country}</h3><p>{trip.subtitle}</p></div><Dibujo slug={trip.slug} />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="about-blog-section">
        <div className="section-shell">
          <Reveal className="about-section-heading"><span className="eyebrow">Qué encontrarás aquí</span><h2>Un blog hecho para recordar y para ayudar.</h2></Reveal>
          <div className="about-blog-grid">
            <Reveal><Map /><h3>Rutas con mapa</h3><p>Las paradas en un orden que tiene sentido, para no cruzar el país dos veces.</p></Reveal>
            <Reveal delay={.06}><NotebookPen /><h3>Consejos sin adornos</h3><p>Lo que compensa, lo que te puedes saltar y lo que cuesta. Si un dato no está confirmado, lo avisamos.</p></Reveal>
            <Reveal delay={.12}><Camera /><h3>Muchas fotos</h3><p>Para que te hagas una idea de cada sitio antes de decidirte. La autoría de cada una está en los créditos.</p></Reveal>
            <Reveal delay={.18}><Sparkles /><h3>Guías nuevas</h3><p>Vamos sumando destinos. Si echas de menos alguno, pídenoslo.</p></Reveal>
          </div>
          <Reveal className="about-final-cta"><p>¿Empezamos por el mapa?</p><Link className="button button-coral" href="/viajes">Ver las guías <ArrowRight /></Link></Reveal>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
