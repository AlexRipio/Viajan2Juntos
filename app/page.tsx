import { ArrowDown, ArrowRight, Compass, Map, MoveUpRight, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { AnimatedNumber } from '@/components/animated-number'
import { HeroLine, HeroMotion, KineticWords, Reveal } from '@/components/reveal'
import { ScrollStory } from '@/components/scroll-story'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TravelChapters } from '@/components/travel-chapters'
import { WorldTravelMap } from '@/components/world-travel-map'
import { travelStats } from '@/data/site'
import { defaultSocialImage } from '@/src/data/siteSeo'

export const metadata: Metadata = {
  title: 'Blog de viajes en pareja: rutas por libre y mapas',
  description: 'Andrea y Alejandro comparten rutas por libre, mapas, itinerarios y consejos reales para preparar viajes en pareja sin correr.',
  alternates: { canonical: '/' },
  openGraph: { url: '/', images: [{ url: defaultSocialImage, alt: 'Logo de Viajan2Juntos' }] },
}

export default function HomePage() {
  return (
    <main>
      <SiteHeader overlay />
      <section className="journal-hero personal-home-hero">
        <div className="journal-hero-image"><img src="/about/espana-playa.jpeg" alt="Andrea y Alejandro con la bandera de España en una playa de Costa Rica" /></div>
        <div className="journal-hero-shade" />
        <HeroMotion>
          <HeroLine className="hero-kicker"><Compass size={16} /> Un blog de viajes en pareja</HeroLine>
          <HeroLine delay={0.12}><h1>El mundo se vive mejor <em>juntos.</em></h1></HeroLine>
          <HeroLine className="journal-hero-copy" delay={0.24}><p>Somos Andrea y Alejandro. Viajamos para descubrir lugares, guardar historias y volver mirando el mundo de otra manera.</p></HeroLine>
          <HeroLine className="hero-home-actions" delay={0.36}>
            <Link className="button button-light" href="/viajes">Ver nuestros viajes <ArrowRight size={17} /></Link>
            <Link className="button button-glass" href="/nosotros">Conócenos <ArrowDown size={17} /></Link>
          </HeroLine>
        </HeroMotion>
        <div className="hero-memory-strip">
          <figure><img src="/about/playa-palmeras.jpeg" alt="Andrea y Alejandro bajo las palmeras de una playa de Costa Rica" /><figcaption>Isla Tortuga</figcaption></figure>
          <figure><img src="/about/atardecer-playa.jpeg" alt="Andrea y Alejandro frente a un atardecer en la playa" /><figcaption>Playa Santa Teresa</figcaption></figure>
        </div>
        <div className="hero-year-mark" aria-hidden="true">
          <img src="/brand/nombre.svg" alt="" />
        </div>
      </section>

      <section className="home-purpose">
        <div className="section-shell purpose-grid">
          <Reveal><span className="eyebrow">Nuestro cuaderno abierto</span><h2><KineticWords>No contamos países. Contamos las historias que nos trajimos de ellos.</KineticWords></h2></Reveal>
          <Reveal delay={0.12}><p>Aquí reunimos itinerarios que de verdad usamos, rincones que repetiríamos y recuerdos que no queremos perder. Una guía personal para viajar con curiosidad, calma y los ojos muy abiertos.</p><Link className="text-arrow" href="/viajes">Entrar en el archivo <MoveUpRight size={17} /></Link></Reveal>
        </div>
      </section>

      <ScrollStory />

      <TravelChapters />

      <section className="world-section" id="mapa">
        <div className="section-shell">
          <Reveal className="map-intro"><span className="eyebrow">Atlas en movimiento</span><h2><KineticWords>Un mapa que crece con nosotros.</KineticWords></h2><p>Cada país coloreado es un viaje vivido. El resto, posibilidades.</p></Reveal>
          <Reveal delay={0.1}><WorldTravelMap /></Reveal>
        </div>
      </section>

      <section className="about-us-section" id="nosotros">
        <div className="section-shell about-us-grid">
          <Reveal className="couple-photo-placeholder couple-photo-real">
            <img src="/about/aventura-montana.jpeg" alt="Andrea y Alejandro durante una aventura de montaña en Costa Rica" />
            <div><strong>Extremo Park, Monteverde</strong></div>
          </Reveal>
          <Reveal className="about-us-copy" delay={0.12}>
            <span className="eyebrow">Andrea & Alejandro</span><h2>Viajar es nuestra forma favorita de estar juntos.</h2>
            <p>No somos viajeros a tiempo completo ni pretendemos saberlo todo. Somos dos personas a las que les encanta preparar una ruta, desviarse de ella y convertir cada viaje en una historia compartida.</p>
            <p>Empezamos guardando Filipinas, Sri Lanka y Costa Rica. Después abrimos el mapa: Italia, Roma, Marrakech y esas escapadas por España que también forman parte de nuestra historia.</p>
            <Link className="text-arrow" href="/nosotros">Conocernos de verdad <MoveUpRight size={17} /></Link>
            <div className="about-signature">Andrea <span>&</span> Alejandro</div>
          </Reveal>
        </div>
      </section>

      <section className="stats-section home-stats">
        <div className="section-shell">
          <div className="stats-grid">{travelStats.map((stat, index) => <Reveal className="stat-item" delay={index * .06} key={stat.label}><AnimatedNumber value={stat.value} delay={index * 120} /><span>{stat.label}</span></Reveal>)}</div>
          <Reveal className="next-trip-banner"><div><Sparkles /><span>El mundo todavía es muy grande</span><h2>La siguiente historia empieza con una idea.</h2></div><Link href="/viajes">Abrir el atlas <Map /></Link></Reveal>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
import type { Metadata } from 'next'
