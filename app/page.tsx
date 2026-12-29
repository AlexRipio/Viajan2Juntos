import { ArrowRight, MoveUpRight } from 'lucide-react'
import Link from 'next/link'
import { Intro } from '@/components/album/intro'
import { Planeta } from '@/components/album/planeta'
import { Expositor } from '@/components/expositor'
import { SeccionPlanifica } from '@/components/planifica/seccion'
import { KineticWords, Reveal } from '@/components/reveal'
import { ScrollStory } from '@/components/scroll-story'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { guiasConPlan } from '@/components/viaje/guias'
import { BuscadorPortada } from '@/components/viaje/portada'
import { WorldTravelMap } from '@/components/world-travel-map'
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
          <Reveal delay={0.12}><p>Y todos los trucos que nos hubiese gustado saber antes: qué reservar con tiempo, cómo moverte sin pagar de más, dónde sacar dinero o qué dejar fuera de la maleta. Está todo ordenado por destinos, para que prepares tu viaje sin abrir cuarenta pestañas.</p><Link className="text-arrow" href="/viajes">Ir a las guías <MoveUpRight size={20} /></Link></Reveal>
        </div>
        <div className="section-shell trio">
          <Reveal className="cuadro"><figure><img src="/about/barco-costa-rica-1152.webp" width="1152" height="1536" loading="lazy" alt="Andrea y Alejandro navegando junto a la costa de Costa Rica" /></figure></Reveal>
          <Reveal className="cuadro" delay={0.1}><figure><img src="/images/costa-rica/personal/mono-manuel-antonio.jpg" width="960" height="1280" loading="lazy" alt="Un mono capuchino entre las ramas de Manuel Antonio, en Costa Rica" /><figcaption>Manuel Antonio</figcaption></figure></Reveal>
          <Reveal className="cuadro" delay={0.2}><figure><img src="/images/costa-rica/personal/playa-santa-teresa.jpg" width="960" height="1280" loading="lazy" alt="Alejandro caminando por la playa de Santa Teresa, con las palmeras al fondo" /><figcaption>Playa Santa Teresa</figcaption></figure></Reveal>
        </div>
      </section>

      <SeccionPlanifica />

      <ScrollStory />

      <Expositor />

      <section className="world-section" id="mapa">
        <div className="section-shell">
          <Reveal className="map-intro"><span className="eyebrow">Atlas en movimiento</span><h2><KineticWords>Elige un país y empieza por ahí.</KineticWords></h2><p>Los países en color ya tienen guía. Vamos sumando más.</p></Reveal>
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
            <p>Las guías las hacemos como nos gustaría encontrarlas: con el mapa, los precios y los avisos a la vista. Hay viajes largos, como Filipinas o Sri Lanka, y escapadas de fin de semana por España o Europa.</p>
            <Link className="text-arrow" href="/nosotros">Conócenos <MoveUpRight size={17} /></Link>
            <div className="about-signature">Andrea <span>&</span> Alejandro</div>
          </Reveal>
        </div>
      </section>

      <BuscadorPortada guias={guiasConPlan} />

      <SiteFooter />
    </main>
  )
}
import type { Metadata } from 'next'
