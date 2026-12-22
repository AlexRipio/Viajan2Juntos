'use client'

import { ArrowRight, BookOpen } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { trips } from '@/data/site'
import { colorDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { BotonRevista } from './revista/boton-revista'

const elegidos = ['costa-rica-2026', 'sri-lanka-2025', 'filipinas-2024']
  .map((slug) => trips.find((trip) => trip.slug === slug))
  .filter((trip): trip is (typeof trips)[number] => Boolean(trip))
const paradas = [0, .5, 1]

/* Tres revistas en abanico. En ordenador las pasa el scroll; en móvil, el dedo. La de delante se abre. */
export function TravelChapters() {
  const seccion = useRef<HTMLElement>(null)
  const [activa, setActiva] = useState(0)
  const [conScroll, setConScroll] = useState(false)
  const dedo = useRef<number | null>(null)
  const arrastrado = useRef(false)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)')
    const pon = () => setConScroll(media.matches)
    pon()
    media.addEventListener('change', pon)
    return () => media.removeEventListener('change', pon)
  }, [])

  useEffect(() => {
    if (!conScroll) return
    let marco = 0
    const mira = () => {
      marco = 0
      const s = seccion.current
      if (!s) return
      const k = (window.scrollY - s.offsetTop) / Math.max(s.offsetHeight - window.innerHeight, 1)
      setActiva(k < .32 ? 0 : k < .68 ? 1 : 2)
    }
    const pide = () => { marco ||= requestAnimationFrame(mira) }
    mira()
    window.addEventListener('scroll', pide, { passive: true })
    return () => { window.removeEventListener('scroll', pide); cancelAnimationFrame(marco) }
  }, [conScroll])

  const ir = (i: number) => {
    const s = seccion.current
    if (conScroll && s) window.scrollTo({ top: s.offsetTop + paradas[i] * (s.offsetHeight - window.innerHeight), behavior: 'smooth' })
    else setActiva(i)
  }

  return (
    <section className="travel-chapters" ref={seccion} aria-labelledby="travel-chapters-title">
      <div className="travel-chapters-sticky">
        <div className="travel-chapters-intro">
          <span className="eyebrow eyebrow-light">Historias en el mapa</span>
          <h2 id="travel-chapters-title">Tres historias.<br /><em>Un atlas que crece.</em></h2>
          <p>Empezamos por Filipinas, Sri Lanka y Costa Rica. El resto de nuestros viajes ya espera dentro del atlas.</p>
          <div className="travel-chapter-tabs" aria-label="Elegir viaje">
            {elegidos.map((trip, i) => (
              <button type="button" className={activa === i ? 'is-active' : ''} onClick={() => ir(i)} aria-pressed={activa === i} key={trip.slug}>
                <span>0{i + 1}</span>{trip.country}
              </button>
            ))}
          </div>
        </div>
        <div className="abanico">
          <div
            className="abanico-mesa"
            onPointerDown={(e) => { dedo.current = e.clientX; arrastrado.current = false }}
            onPointerUp={(e) => {
              const d = dedo.current === null ? 0 : e.clientX - dedo.current
              dedo.current = null
              if (Math.abs(d) < 32) return
              arrastrado.current = true
              ir(Math.min(2, Math.max(0, activa + (d < 0 ? 1 : -1))))
            }}
            onPointerCancel={() => { dedo.current = null }}
            onClickCapture={(e) => { if (arrastrado.current) { e.preventDefault(); e.stopPropagation(); arrastrado.current = false } }}
          >
            {elegidos.map((trip, i) => {
              const puesto = i - activa
              const portada = (
                <span className="ejemplar-tapa" data-libro>
                  <i>{trip.year}</i><b>{trip.country}</b><Dibujo slug={trip.slug} sizes="(max-width: 760px) 60vw, 400px" />
                </span>
              )
              return (
                <div className="ejemplar" data-puesto={puesto} style={{ '--p': puesto, '--fondo': colorDe(trip.slug) } as CSSProperties} key={trip.slug}>
                  {puesto === 0
                    ? <BotonRevista slug={trip.slug} vuela enlace={`/viajes/${trip.slug}`} etiqueta={`Abrir la revista de ${trip.country}`}>{portada}</BotonRevista>
                    : <button type="button" onClick={() => ir(i)} tabIndex={-1} aria-hidden="true">{portada}</button>}
                </div>
              )
            })}
          </div>
          <div className="abanico-fichas">
            {elegidos.map((trip, i) => (
              <div className="abanico-ficha" inert={activa !== i} key={trip.slug}>
                <small>{trip.status}</small>
                <h3>{trip.country}</h3>
                <p>{trip.subtitle}</p>
                <div className="botones">
                  <BotonRevista slug={trip.slug} className="button">Hojear la revista <BookOpen size={20} /></BotonRevista>
                  <Link className="button button-crema" href={`/viajes/${trip.slug}`}>Abrir el viaje <ArrowRight size={18} /></Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
