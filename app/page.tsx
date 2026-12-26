import { ArrowRight, Map, MoveUpRight } from 'lucide-react'
import Link from 'next/link'
import { AnimatedNumber } from '@/components/animated-number'
import { Intro } from '@/components/album/intro'
import { Avion, Planeta } from '@/components/album/planeta'
import { Expositor } from '@/components/expositor'
import { SeccionPlanifica } from '@/components/planifica/seccion'
import { KineticWords, Reveal } from '@/components/reveal'
import { ScrollStory } from '@/components/scroll-story'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { WorldTravelMap } from '@/components/world-travel-map'
import { travelStats } from '@/data/site'
import { metaPagina } from '@/src/lib/seo'

const portada = metaPagina({
  titulo: 'Viajan2Juntos: blog de viajes en pareja, rutas y mapas',
  descripcion: 'Andrea y Alejandro comparten rutas por libre, mapas, itinerarios y trucos para preparar viajes en pareja sin correr.',
  ruta: '/',
})
export const metadata: Metadata = { ...portada, title: { absolute: String(portada.title) } }

export default function HomePage() {
  return (
    <main className="album">
      <Intro />
      <SiteHeader overlay />
      <Planeta>
        <p className="nota">Un blog de viajes en pareja</p>
        <h1>El mundo se vive mejor <em>juntos.</em></h1>
        <p className="planeta-intro">Somos Andrea y Alejandro. Viajamos para descubrir lugares, guardar historias y volver mirando el mundo de otra manera.</p>
        <div className="botones">
          <Link className="button" href="/viajes">Ver las guías <ArrowRight size={20} /></Link>
          <Link className="button button-crema" href="/nosotros">Conócenos <ArrowRight size={20} /></Link>
        </div>
      </Planeta>

      <section className="home-purpose">
        <div className="section-shell purpose-grid">
          <Reveal><span className="eyebrow">Nuestro cuaderno abierto</span><h2><KineticWords>No contamos países. Contamos las historias que nos trajimos de ellos.</KineticWords></h2></Reveal>
          <Reveal delay={0.12}><p>Y también las cuentas, los horarios de autobús y ese truco que nadie te cuenta hasta que ya has vuelto. Aquí está todo ordenado por destinos, para que prepares tu viaje sin abrir cuarenta pestañas.</p><Link className="text-arrow" href="/viajes">Ir a las guías <MoveUpRight size={20} /></Link></Reveal>
        </div>
        <div className="section-shell trio">
          <Reveal className="cuadro"><figure><img src="/about/espana-playa.webp" width="900" height="1200" loading="lazy" alt="Andrea y Alejandro con la bandera de España en una playa de Costa Rica" /></figure></Reveal>
          <Reveal className="cuadro" delay={0.1}><figure><img src="/about/playa-palmeras.webp" width="900" height="1200" loading="lazy" alt="Andrea y Alejandro bajo las palmeras de una playa de Costa Rica" /><figcaption>Isla Tortuga</figcaption></figure></Reveal>
          <Reveal className="cuadro" delay={0.2}><figure><img src="/about/atardecer-playa.webp" width="900" height="1200" loading="lazy" alt="Andrea y Alejandro frente a un atardecer en la playa" /><figcaption>Playa Santa Teresa</figcaption></figure></Reveal>
        </div>
      </section>

      <SeccionPlanifica />

      <ScrollStory />

      <Expositor />

      <section className="world-section" id="mapa">
        <div className="section-shell">
          <Reveal className="map-intro"><span className="eyebrow">Atlas en movimiento</span><h2><KineticWords>Elige un país y empieza por ahí.</KineticWords></h2><p>Los países de color ya tienen guía. Vamos sumando más.</p></Reveal>
          <Reveal delay={0.1}><WorldTravelMap /></Reveal>
        </div>
      </section>

      <section className="about-us-section" id="nosotros">
        <div className="section-shell about-us-grid">
          <Reveal className="couple-photo-placeholder couple-photo-real">
            <img src="/about/aventura-montana.webp" loading="lazy" width="900" height="1200" alt="Andrea y Alejandro durante una aventura de montaña en Costa Rica" />
            <div><strong>Extremo Park, Monteverde</strong></div>
          </Reveal>
          <Reveal className="about-us-copy" delay={0.12}>
            <span className="eyebrow">Andrea & Alejandro</span><h2>Viajar es nuestra forma favorita de estar juntos.</h2>
            <p>No somos viajeros a tiempo completo ni pretendemos saberlo todo. Somos dos personas a las que les encanta preparar una ruta, desviarse de ella y convertir cada viaje en una historia compartida.</p>
            <p>Las guías las hacemos como nos gustaría encontrarlas: con el mapa, los precios y los avisos a la vista. Hay viajes largos, como Filipinas o Sri Lanka, y escapadas de fin de semana por España.</p>
            <Link className="text-arrow" href="/nosotros">Conocernos de verdad <MoveUpRight size={17} /></Link>
            <div className="about-signature">Andrea <span>&</span> Alejandro</div>
          </Reveal>
        </div>
      </section>

      <section className="stats-section home-stats">
        <div className="section-shell">
          <div className="stats-grid">{travelStats.map((stat, index) => <Reveal className="stat-item" delay={index * .06} key={stat.label}><AnimatedNumber value={stat.value} delay={index * 120} /><span>{stat.label}</span></Reveal>)}</div>
          <Reveal className="next-trip-banner"><Avion /><div><span>El mundo todavía es muy grande</span><h2>¿Y tú, a dónde vas ahora?</h2></div><Link href="/viajes">Ver las guías <Map /></Link></Reveal>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
import type { Metadata } from 'next'
