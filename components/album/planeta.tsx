'use client'

import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { trips } from '@/data/site'
import { colorDe } from './colores'
import { Dibujo } from './dibujos'

const paso = 360 / trips.length

/* El planeta gira un viaje cada pocos segundos y el cielo toma el color de su portada. */
export function Planeta({ children }: { children: ReactNode }) {
  const [giro, setGiro] = useState(0)
  const [andando, setAndando] = useState(true)
  const seccion = useRef<HTMLElement>(null)
  const quieto = useRef(false)
  const arrastre = useRef<number | null>(null)
  const actual = ((giro % trips.length) + trips.length) % trips.length
  const viaje = trips[actual]

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAndando(false)
  }, [])

  useEffect(() => {
    if (!andando || !seccion.current) return
    let visible = true
    const vigia = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    vigia.observe(seccion.current)
    const reloj = window.setInterval(() => {
      if (visible && !quieto.current && !document.hidden) setGiro((v) => v + 1)
    }, 3600)
    return () => { vigia.disconnect(); window.clearInterval(reloj) }
  }, [andando])

  const mover = (n: number) => { setAndando(false); setGiro((v) => v + n) }

  return (
    <section className="planeta-hero" ref={seccion} style={{ '--fondo': colorDe(viaje.slug) } as CSSProperties}>
      <div className="cielo" aria-hidden="true">
        <svg className="nube nube-1" viewBox="0 0 160 70"><path d="M18 66C-6 62-2 34 22 36 24 8 62 2 74 24c18-14 42-2 40 18 28-6 44 22 18 24Z" /></svg>
        <svg className="nube nube-2" viewBox="0 0 160 70"><path d="M18 66C-6 62-2 34 22 36 24 8 62 2 74 24c18-14 42-2 40 18 28-6 44 22 18 24Z" /></svg>
        <Avion className="avion-hero" />
      </div>
      <div className="planeta-texto">{children}</div>
      <div
        className="planeta-escena"
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') quieto.current = true }}
        onPointerLeave={() => { quieto.current = false; arrastre.current = null }}
        onPointerDown={(e) => { arrastre.current = e.clientX }}
        onPointerUp={(e) => {
          const d = arrastre.current === null ? 0 : e.clientX - arrastre.current
          arrastre.current = null
          if (Math.abs(d) > 36) mover(d < 0 ? 1 : -1)
        }}
        onPointerCancel={() => { arrastre.current = null }}
        onFocus={() => { quieto.current = true }}
        onBlur={() => { quieto.current = false }}
      >
        <div className="planeta" aria-hidden="true" style={{ transform: `rotate(${-giro * paso}deg)` }}>
          <svg className="planeta-tierra" viewBox="0 0 1000 1000">
            <circle cx="500" cy="500" r="500" fill="#3bb3b0" />
            <circle cx="500" cy="500" r="452" fill="#2f9d9b" />
            <g fill="#efb23e">
              <path d="M392 12c70-16 150-14 214 2 10 36-26 48-34 82-12 46-62 40-90 16-34-24-100-40-90-100Z" />
              <path d="M836 130c56 48 96 108 124 172-24 26-66 8-86-18-36-10-84-20-86-66 2-36 18-62 48-88Z" />
              <path d="M992 470c8 70-4 150-26 208-36 12-58-24-52-62-34-40-8-122 78-146Z" />
              <path d="M850 858c-44 46-100 82-160 106-28-20-16-60 16-74 20-46 100-78 144-32Z" />
              <path d="M560 996c-70 8-150-2-206-20-6-34 30-50 62-44 40-32 130-10 144 64Z" />
              <path d="M172 878c-50-42-90-92-118-148 16-30 58-28 78 2 44 12 78 88 40 146Z" />
              <path d="M6 580c-10-64-6-126 10-186 34-8 56 24 48 58 32 40 14 112-58 128Z" />
              <path d="M66 246c30-56 74-108 126-148 34 8 34 48 8 72-6 48-76 96-134 76Z" />
            </g>
          </svg>
          {trips.map((t, i) => (
            <div className={`parada ${i === actual ? 'parada-activa' : ''}`} style={{ transform: `rotate(${i * paso}deg)` }} key={t.slug}>
              <Dibujo slug={t.slug} />
            </div>
          ))}
        </div>
        <div className="planeta-mandos">
          <button type="button" className="redondo" onClick={() => mover(-1)} aria-label="Viaje anterior"><ArrowLeft /></button>
          <Link className="planeta-ficha" href={`/viajes/${viaje.slug}`} key={viaje.slug}>
            <strong>{viaje.title}</strong>
            <span>{viaje.subtitle}</span>
          </Link>
          <button type="button" className="redondo" onClick={() => mover(1)} aria-label="Viaje siguiente"><ArrowRight /></button>
        </div>
        <button type="button" className="redondo planeta-pausa" onClick={() => setAndando((v) => !v)} aria-label={andando ? 'Parar el planeta' : 'Hacer girar el planeta'}>
          {andando ? <Pause /> : <Play />}
        </button>
      </div>
    </section>
  )
}

export function Avion({ className = '' }: { className?: string }) {
  return (
    <svg className={`avion ${className}`} viewBox="0 0 200 110" aria-hidden="true">
      <path d="M22 18 50 56l-26 8Z" fill="#c8492f" />
      <path d="M20 62c30-22 96-30 142-14 22 8 30 20 26 28-6 12-40 16-76 14-40 0-84-8-92-28Z" fill="#f6e9d2" />
      <path d="M22 66c32 10 110 14 166 8-6 14-40 18-76 16-40 0-82-6-90-24Z" fill="#c8492f" />
      <path d="M146 45c18 4 30 10 36 18h-32c-6-6-8-12-4-18Z" fill="#8fcbe0" />
      <path d="M92 70c-18 14-32 26-42 38h26c20-10 36-22 50-36Z" fill="#efb23e" />
      <g fill="#3a1a0e"><circle cx="70" cy="58" r="5" /><circle cx="90" cy="55" r="5" /><circle cx="110" cy="53" r="5" /><circle cx="130" cy="53" r="5" /></g>
    </svg>
  )
}
