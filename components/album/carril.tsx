'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Rejilla que en el móvil se convierte en una fila que se desliza con el dedo.
 * En pantallas anchas es la rejilla de siempre: los mandos ni se ven ni reciben el foco.
 */
export function Carril({ className, etiqueta, children }: { className: string; etiqueta: string; children: ReactNode }) {
  const fila = useRef<HTMLDivElement>(null)
  const [estado, setEstado] = useState({ va: 0, total: 0 })

  useEffect(() => {
    const el = fila.current
    if (!el) return
    let marco = 0
    const mirar = () => {
      marco = 0
      const total = el.scrollWidth > el.clientWidth + 4 ? el.children.length : 0
      const medio = el.scrollLeft + el.clientWidth / 2
      let va = 0
      if (total) {
        const lejos = [...el.children].map((c) => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - medio))
        va = lejos.indexOf(Math.min(...lejos))
      }
      setEstado((antes) => (antes.va === va && antes.total === total ? antes : { va, total }))
    }
    const pedir = () => { marco ||= requestAnimationFrame(mirar) }
    const ojo = new ResizeObserver(pedir)
    ojo.observe(el)
    el.addEventListener('scroll', pedir, { passive: true })
    return () => { cancelAnimationFrame(marco); ojo.disconnect(); el.removeEventListener('scroll', pedir) }
  }, [])

  const ir = (n: number) => {
    const el = fila.current
    const meta = el?.children[n] as HTMLElement | undefined
    if (!el || !meta) return
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: meta.offsetLeft - (el.clientWidth - meta.offsetWidth) / 2, behavior: calma ? 'instant' : 'smooth' })
  }

  const { va, total } = estado
  return (
    <div className="carril">
      <div className={`${className} carril-fila`} ref={fila} role="group" aria-label={etiqueta} tabIndex={total ? 0 : undefined}>
        {children}
      </div>
      <div className="carril-mandos" hidden={!total}>
        <button type="button" onClick={() => ir(va - 1)} disabled={va === 0} aria-label={`Anterior: ${etiqueta}`}><ArrowLeft aria-hidden="true" /></button>
        <span aria-live="polite"><strong>{va + 1}</strong> de {total}</span>
        <button type="button" onClick={() => ir(va + 1)} disabled={va >= total - 1} aria-label={`Siguiente: ${etiqueta}`}><ArrowRight aria-hidden="true" /></button>
      </div>
    </div>
  )
}
