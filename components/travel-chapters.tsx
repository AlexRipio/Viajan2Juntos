'use client'

import { ArrowRight, BookOpen } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { trips } from '@/data/site'
import { tapaDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { rutaCarrusel } from '@/src/data/carruseles'
import { porVisitar } from '@/src/data/porVisitar'
import { BotonRevista } from './revista/boton-revista'
import { useCarruseles } from './revista/usar-carruseles'

const portadas = ['costa-rica-2026', 'sri-lanka-2025', 'filipinas-2024']

/* Nuestras revistas, en abanico. Delante van las que ya tienen carrusel de TikTok. En ordenador las pasa el scroll; en móvil, el dedo. La de delante se abre. */
export function TravelChapters() {
  const seccion = useRef<HTMLElement>(null)
  const [activa, setActiva] = useState(0)
  const [conScroll, setConScroll] = useState(false)
  const dedo = useRef<number | null>(null)
  const arrastrado = useRef(false)
  const carruseles = useCarruseles()
  const elegidos = [...new Set([...carruseles.map((c) => c.slug), ...portadas])].flatMap((slug) => {
    const viaje = trips.find((t) => t.slug === slug)
    const futuro = porVisitar.find((d) => d.slug === slug)
    const ficha = viaje ?? (futuro && { ...futuro, year: '', status: 'Por visitar' })
    return ficha ? [{ ...ficha, enlace: viaje && `/viajes/${slug}`, carrusel: carruseles.find((c) => c.slug === slug) }] : []
  })
  const ultima = elegidos.length - 1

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
      if (!s || document.querySelector('dialog.revista[open]')) return
      const k = (window.scrollY - s.offsetTop) / Math.max(s.offsetHeight - window.innerHeight, 1)
      setActiva(Math.min(ultima, Math.max(0, Math.round(k * ultima))))
    }
    const pide = () => { marco ||= requestAnimationFrame(mira) }
    mira()
    window.addEventListener('scroll', pide, { passive: true })
    return () => { window.removeEventListener('scroll', pide); cancelAnimationFrame(marco) }
  }, [conScroll, ultima])

  const ir = (i: number) => {
    const s = seccion.current
    if (conScroll && s) window.scrollTo({ top: s.offsetTop + (i / ultima) * (s.offsetHeight - window.innerHeight), behavior: 'smooth' })
    else setActiva(i)
  }

  return (
    <section className="travel-chapters" ref={seccion} aria-labelledby="travel-chapters-title">
      <div className="travel-chapters-sticky">
        <div className="travel-chapters-intro">
          <span className="eyebrow eyebrow-light">Para hojear</span>
          <h2 id="travel-chapters-title">Nuestras <em>revistas.</em></h2>
          <p>Una por destino. Ábrela, pasa las páginas y, si quieres el detalle, salta a la guía completa.</p>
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
              ir(Math.min(ultima, Math.max(0, activa + (d < 0 ? 1 : -1))))
            }}
            onPointerCancel={() => { dedo.current = null }}
            onClickCapture={(e) => { if (arrastrado.current) { e.preventDefault(); e.stopPropagation(); arrastrado.current = false } }}
          >
            {elegidos.map((trip, i) => {
              const puesto = i - activa
              const portada = (
                <span className="ejemplar-tapa" data-libro>
                  {trip.carrusel
                    ? <img className="tapa-carrusel" src={rutaCarrusel(trip.carrusel, 0)} alt="" draggable={false} />
                    : <><i>{trip.year}</i><b>{trip.country}</b><Dibujo slug={trip.slug} sizes="(max-width: 760px) 60vw, 400px" /></>}
                </span>
              )
              return (
                <div className="ejemplar" data-puesto={puesto} style={{ '--p': puesto, '--fondo': tapaDe(trip.slug).fondo, '--letra': tapaDe(trip.slug).letra, ...(trip.carrusel && { '--r': 1.25 }) } as CSSProperties} key={trip.slug}>
                  {puesto === 0
                    ? <BotonRevista slug={trip.slug} vuela enlace={trip.enlace} etiqueta={`Abrir la revista de ${trip.country}`}>{portada}</BotonRevista>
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
                  <Link className="button button-crema" href={trip.enlace ?? '/viajes'}>{trip.enlace ? 'Leer la guía' : 'Ver la biblioteca'} <ArrowRight size={18} /></Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
