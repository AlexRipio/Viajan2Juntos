'use client'

import { ListTree, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'

type TripSectionNavItem = {
  href: string
  label: string
}

type TripSectionNavProps = {
  ariaLabel: string
  items: TripSectionNavItem[]
}

export function TripSectionNav({ ariaLabel, items }: TripSectionNavProps) {
  const [activa, setActiva] = useState(items.find(({ href }) => href.startsWith('#'))?.href ?? '')
  const barra = useRef<HTMLElement>(null)
  /** Índice completo, para el móvil: en la barra solo caben tres o cuatro secciones. */
  const indice = useRef<HTMLDialogElement>(null)
  /** Sección a la que se está viajando tras pulsar un botón. */
  const viaje = useRef<HTMLElement | null>(null)
  const anclas = items.map(({ href }) => href).filter((href) => href.startsWith('#')).join()

  useEffect(() => {
    const secciones = anclas.split(',').flatMap((href) => document.getElementById(href.slice(1)) ?? [])
    if (!secciones.length) return
    let marco = 0
    let espera = 0

    const mirar = () => {
      marco = 0
      if (viaje.current) return
      // La activa es la última que ya ha llegado a la barra; antes de la primera, la primera.
      const linea = (barra.current?.offsetHeight ?? 0) + window.innerHeight * 0.25
      const tops = secciones.map((s) => ({ s, top: s.getBoundingClientRect().top })).sort((a, b) => a.top - b.top)
      setActiva(`#${(tops.findLast(({ top }) => top <= linea) ?? tops[0]).s.id}`)
    }
    const alMoverse = () => {
      marco ||= requestAnimationFrame(mirar)
      window.clearTimeout(espera)
      espera = window.setTimeout(alParar, 140)
    }
    // Las fotos que cargan por el camino mueven la página: al llegar se comprueba y se ajusta.
    let ajustes = 0
    const alParar = () => {
      const meta = viaje.current
      if (!meta) return
      const falta = meta.getBoundingClientRect().top - (barra.current?.offsetHeight ?? 0)
      const queda = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
      if (Math.abs(falta) > 3 && !(falta > 0 && queda < 2) && ajustes < 4) {
        ajustes++
        window.scrollBy({ top: falta, behavior: 'instant' })
        espera = window.setTimeout(alParar, 140)
        return
      }
      ajustes = 0
      viaje.current = null
    }
    const soltar = () => { viaje.current = null; ajustes = 0 }

    mirar()
    window.addEventListener('scroll', alMoverse, { passive: true })
    window.addEventListener('resize', alMoverse)
    window.addEventListener('wheel', soltar, { passive: true })
    window.addEventListener('touchmove', soltar, { passive: true })
    return () => {
      cancelAnimationFrame(marco)
      window.clearTimeout(espera)
      window.removeEventListener('scroll', alMoverse)
      window.removeEventListener('resize', alMoverse)
      window.removeEventListener('wheel', soltar)
      window.removeEventListener('touchmove', soltar)
    }
  }, [anclas])

  // Solo se desplaza la barra: con scrollIntoView se movía también la página y se cortaba el salto a la sección.
  useEffect(() => {
    const nav = barra.current
    const boton = nav?.querySelector<HTMLElement>('[aria-current]')
    if (!nav || !boton) return
    const { left, width } = boton.getBoundingClientRect()
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tapa = nav.querySelector<HTMLElement>('.indice-abrir')?.offsetWidth ?? 0
    nav.scrollTo({ left: nav.scrollLeft + left + width / 2 - (nav.clientWidth + tapa) / 2, behavior: calma ? 'instant' : 'smooth' })
  }, [activa])

  const ir = (href: string) => {
    const meta = document.getElementById(href.slice(1))
    if (!meta || !barra.current) return false
    viaje.current = meta
    setActiva(href)
    window.history.replaceState(window.history.state, '', href)
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollBy({ top: meta.getBoundingClientRect().top - barra.current.offsetHeight, behavior: calma ? 'instant' : 'smooth' })
    // Quien navega con teclado o lector de pantalla sigue desde la sección, no desde el menú.
    meta.tabIndex = -1
    meta.focus({ preventScroll: true })
    window.dispatchEvent(new Event('scroll'))
    return true
  }

  const enlace = ({ href, label }: TripSectionNavItem, dentro: ReactNode = label) => href.startsWith('#') ? (
    <a
      aria-current={activa === href ? 'true' : undefined}
      href={href}
      key={href}
      onClick={(evento) => {
        if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return
        indice.current?.close()
        if (ir(href)) evento.preventDefault()
      }}
    >
      {dentro}
    </a>
  ) : (
    <Link href={href} key={href} onClick={() => indice.current?.close()}>{dentro}</Link>
  )

  return (
    <>
      <nav className="trip-section-nav trip-section-nav-active" aria-label={ariaLabel} ref={barra}>
        {items.length > 4 && (
          <button type="button" className="indice-abrir" aria-haspopup="dialog" onClick={() => indice.current?.showModal()}>
            <ListTree aria-hidden="true" /> Índice
          </button>
        )}
        {items.map((item) => enlace(item))}
      </nav>
      {items.length > 4 && (
        <dialog
          className="indice"
          ref={indice}
          aria-label={ariaLabel}
          onClick={(evento) => { if (evento.target === evento.currentTarget) evento.currentTarget.close() }}
        >
          <div className="indice-hoja">
            <header>
              <strong>¿A dónde vamos?</strong>
              <button type="button" onClick={() => indice.current?.close()} aria-label="Cerrar el índice"><X aria-hidden="true" /></button>
            </header>
            <ol>
              {items.map((item, orden) => (
                <li key={item.href}>{enlace(item, <><span aria-hidden="true">{orden + 1}</span>{item.label}</>)}</li>
              ))}
            </ol>
          </div>
        </dialog>
      )}
    </>
  )
}
