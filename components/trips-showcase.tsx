'use client'

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown, Search, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Trip } from '@/data/site'
import { colorDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { Foto } from './album/foto'
import { BotonRevista } from './revista/boton-revista'

const continents = ['Todos', 'América', 'Europa', 'Asia', 'África'] as const
type ContinentFilter = (typeof continents)[number]

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')

function DestinationPanel({ trip, index }: { trip: Trip; index: number }) {
  const panelRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const prefiereCalma = useReducedMotion()
  // El servidor no sabe la preferencia: se aplica tras montar para no romper la hidratación.
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  const reduceMotion = montado && prefiereCalma
  const { scrollYProgress } = useScroll({
    target: panelRef,
    offset: ['start end', 'end start'],
  })
  const mediaY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  const copyY = useTransform(scrollYProgress, [0, 1], [26, -26])

  useEffect(() => {
    const video = videoRef.current
    const panel = panelRef.current
    if (!video || !panel || reduceMotion) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => undefined)
        } else {
          video.pause()
        }
      },
      { threshold: 0.2 },
    )

    observer.observe(panel)
    return () => observer.disconnect()
  }, [reduceMotion])

  return (
    <motion.article
      className="viaje"
      id={`destino-${trip.slug}`}
      ref={panelRef}
      style={{ '--fondo': colorDe(trip.slug) } as CSSProperties}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      layout
    >
      <Link className="viaje-enlace" href={`/viajes/${trip.slug}`} aria-label={`Entrar en el viaje a ${trip.title}`}>
        <motion.div className="viaje-texto" style={reduceMotion ? undefined : { y: copyY }}>
          <span className="nota">{trip.territory} · {trip.year}</span>
          <h2>{trip.title}</h2>
          <p>{trip.subtitle}</p>
          <p className="viaje-datos"><span>{trip.duration}</span><span>{trip.status}</span></p>
          <span className="button">Entrar en el viaje <ArrowRight size={20} /></span>
        </motion.div>
        <div className="viaje-lamina">
          <div className="viaje-foto">
            <motion.div className="viaje-media" style={reduceMotion ? undefined : { y: mediaY }}>
              {trip.heroVideo && !reduceMotion ? (
                <video ref={videoRef} muted loop playsInline preload="none" poster={trip.heroVideo.poster}>
                  <source media="(max-width: 720px)" src={trip.heroVideo.mobile} type="video/mp4" />
                  <source src={trip.heroVideo.desktop} type="video/mp4" />
                </video>
              ) : <Foto image={trip.image} alt="" loading={index < 1 ? 'eager' : 'lazy'} draggable={false} />}
            </motion.div>
          </div>
          <Dibujo slug={trip.slug} />
        </div>
      </Link>
    </motion.article>
  )
}

export function TripsShowcase({ trips }: { trips: Trip[] }) {
  const [continent, setContinent] = useState<ContinentFilter>('Todos')
  const [query, setQuery] = useState('')
  const [jumpTarget, setJumpTarget] = useState('')

  const estante = useRef<HTMLUListElement>(null)
  const [tapa, setTapa] = useState(0)

  /* Tras la última vuelve la primera. */
  const moverEstante = (paso: number) => {
    const lista = estante.current
    if (!lista) return
    const siguiente = (tapa + paso + trips.length) % trips.length
    lista.scrollTo({ left: siguiente * lista.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  const visibleTrips = useMemo(() => {
    const normalizedQuery = normalize(query.trim())
    return trips.filter((trip) => {
      const matchesContinent = continent === 'Todos' || trip.continent === continent
      const haystack = normalize(`${trip.title} ${trip.country} ${trip.territory} ${trip.subtitle}`)
      return matchesContinent && (!normalizedQuery || haystack.includes(normalizedQuery))
    })
  }, [continent, query, trips])

  useEffect(() => {
    if (!jumpTarget) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(`destino-${jumpTarget}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setJumpTarget('')
    })
    return () => window.cancelAnimationFrame(frame)
  }, [jumpTarget, visibleTrips])

  const jumpTo = (slug: string) => {
    if (!slug) return
    setContinent('Todos')
    setQuery('')
    setJumpTarget(slug)
  }

  return (
    <>
      <section className="atlas-portada">
        <div className="atlas-texto">
          <span className="eyebrow">El atlas de Viajan2Juntos</span>
          <h1>Viajes que se <em>quedan contigo.</em></h1>
          <p>Recorre nuestro mapa de historias. Diez viajes, cuatro continentes y una guía construida desde lo que vivimos de verdad.</p>
          <a className="button" href="#explorar-destinos">Descubrir destinos <ArrowDown size={20} /></a>
        </div>
        <ul className="estanteria" ref={estante} onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget
          setTapa(Math.min(trips.length - 1, Math.round(scrollLeft / Math.max(clientWidth, 1))))
        }}>
          {trips.map((trip, index) => (
            <li key={trip.slug} style={{ '--fondo': colorDe(trip.slug), '--n': index } as CSSProperties}>
              <BotonRevista slug={trip.slug} enlace={`/viajes/${trip.slug}`} etiqueta={`Abrir la revista de ${trip.country}`}>
                <span className="lomo" aria-hidden="true">{trip.country}</span>
                <span className="tapa" aria-hidden="true"><b>{trip.country}</b><Dibujo slug={trip.slug} sizes="(max-width: 760px) 60vw, 250px" /></span>
              </BotonRevista>
            </li>
          ))}
        </ul>
        <div className="estanteria-mandos">
          <button type="button" className="redondo" onClick={() => moverEstante(-1)} aria-label="Revista anterior"><ArrowLeft /></button>
          <span aria-live="polite">{tapa + 1} de {trips.length}</span>
          <button type="button" className="redondo" onClick={() => moverEstante(1)} aria-label="Revista siguiente"><ArrowRight /></button>
        </div>
      </section>

      <section className="explorador" id="explorar-destinos" aria-label="Buscar y filtrar destinos">
        <div className="explorador-dentro">
          <div className="campo">
            <Search aria-hidden="true" />
            <label className="solo-lectores" htmlFor="trip-search">Buscar un destino</label>
            <input
              id="trip-search"
              type="search"
              placeholder="Buscar país o ciudad"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Borrar búsqueda"><X /></button>}
          </div>

          <div className="campo campo-salto">
            <label className="solo-lectores" htmlFor="trip-jump">Ir a un destino</label>
            <select id="trip-jump" value="" onChange={(event) => jumpTo(event.target.value)}>
              <option value="">Ir a un destino</option>
              {trips.map((trip) => <option value={trip.slug} key={trip.slug}>{trip.title}</option>)}
            </select>
            <ChevronDown aria-hidden="true" />
          </div>

          <div className="filtros" aria-label="Filtrar por continente">
            {continents.map((item) => (
              <button
                                type="button"
                key={item}
                onClick={() => setContinent(item)}
                aria-pressed={continent === item}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="cuantos" aria-live="polite">
            {visibleTrips.length === 1 ? '1 destino' : `${visibleTrips.length} destinos`}
          </p>
        </div>
      </section>

      <section className="viajes-lista" aria-label="Destinos de Viajan2Juntos">
        <AnimatePresence initial={false} mode="popLayout">
          {visibleTrips.map((trip) => (
            <DestinationPanel trip={trip} index={trips.indexOf(trip)} key={trip.slug} />
          ))}
        </AnimatePresence>
        {!visibleTrips.length && (
          <div className="viajes-vacio">
            <span>Sin coordenadas para esa búsqueda</span>
            <h2>Ese destino todavía no está en nuestro mapa.</h2>
            <button type="button" onClick={() => { setQuery(''); setContinent('Todos') }}>Ver todos los viajes</button>
          </div>
        )}
      </section>
    </>
  )
}
