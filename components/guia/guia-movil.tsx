'use client'

import { ArrowRight, ChevronLeft } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import type { TripImage } from '@/src/data/images'
import { cuidarFotos } from './cuidar-fotos'

export type Capitulo = {
  id: string
  titulo: string
  frase: string
  foto: TripImage
  /** Secciones de la página que forman el capítulo. Con más de una, salen pestañas. */
  partes: { id: string; nombre: string }[]
}

type Props = {
  destino: string
  capitulos: Capitulo[]
  /** Fichas que se abren en su propia pantalla dentro de un capítulo. */
  fichas: { capitulo: string; volver: string; siguiente: string; lista: { id: string; nombre: string }[] }
}

const alPintar = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * La guía en el móvil: una portada con seis puertas y una pantalla para cada cosa.
 * El contenido es el mismo de la página y sigue en el HTML; aquí solo se decide qué parte se ve. Lo que manda es el
 * ancla de la dirección, así que el gesto de volver del teléfono y los enlaces directos funcionan solos.
 * En pantallas anchas nada de esto se ve (guia.css).
 */
export function GuiaMovil({ destino, capitulos, fichas }: Props) {
  const [ancla, setAncla] = useState('')
  const cabeza = useRef<HTMLDivElement>(null)
  /** Altura a la que se dejaron la portada ('') y la lista de fichas, para volver al mismo punto. */
  const alturas = useRef<Record<string, number>>({})
  const antes = useRef('')

  const donde = useMemo(() => {
    const n = fichas.lista.findIndex(({ id }) => id === ancla)
    const ficha = n < 0 ? undefined : { ...fichas.lista[n], despues: fichas.lista[n + 1] }
    const indice = capitulos.findIndex((c) => c.id === (ficha ? fichas.capitulo : ancla) || (!ficha && c.partes.some((p) => p.id === ancla)))
    if (indice < 0) return null
    const capitulo = capitulos[indice]
    return { capitulo, ficha, parte: capitulo.partes.find((p) => p.id === ancla) ?? capitulo.partes[0], despues: capitulos[indice + 1] }
  }, [ancla, capitulos, fichas])

  useEffect(() => {
    const mirar = () => setAncla(decodeURIComponent(window.location.hash.slice(1)))
    // Solo mientras la dirección y lo que se ve coinciden: al cambiar de pantalla, la página salta y esa altura no vale.
    const apuntar = () => { if (window.location.hash.slice(1) === antes.current) alturas.current[antes.current] = window.scrollY }
    mirar()
    window.addEventListener('hashchange', mirar)
    window.addEventListener('scroll', apuntar, { passive: true })
    return () => { window.removeEventListener('hashchange', mirar); window.removeEventListener('scroll', apuntar) }
  }, [])

  useEffect(() => {
    const guia = cabeza.current?.closest<HTMLElement>('.guia-movil')
    return guia ? cuidarFotos(guia) : undefined
  }, [])

  alPintar(() => {
    const guia = cabeza.current?.closest<HTMLElement>('.guia-movil')
    if (!guia) return
    guia.toggleAttribute('data-capitulo', !!donde)
    guia.toggleAttribute('data-ficha', !!donde?.ficha)
    for (const { partes } of capitulos) for (const { id } of partes) document.getElementById(id)?.toggleAttribute('data-vista', id === donde?.parte.id)
    for (const { id } of fichas.lista) document.getElementById(id)?.toggleAttribute('data-vista', id === donde?.ficha?.id)

    const pantalla = donde ? donde.ficha?.id ?? donde.capitulo.id : ''
    if (pantalla === antes.current) return
    const vuelve = !pantalla || (pantalla === fichas.capitulo && fichas.lista.some(({ id }) => id === antes.current))
    antes.current = pantalla
    if (!window.matchMedia('(max-width: 760px)').matches) return
    window.scrollTo({ top: vuelve ? alturas.current[pantalla] ?? 0 : 0, behavior: 'instant' })
    if (pantalla) cabeza.current?.focus({ preventScroll: true })
  }, [donde, capitulos, fichas])

  const irAPortada = useCallback((evento: React.MouseEvent) => {
    evento.preventDefault()
    window.history.pushState(window.history.state, '', window.location.pathname)
    setAncla('')
  }, [])

  const siguiente = donde?.ficha?.despues
    ? { href: `#${donde.ficha.despues.id}`, rotulo: fichas.siguiente, nombre: donde.ficha.despues.nombre }
    : donde?.despues && { href: `#${donde.despues.id}`, rotulo: 'Siguiente', nombre: donde.despues.titulo }

  return (
    <>
      <nav className="puertas" aria-label={`La guía de ${destino}`}>
        <h2>¿Por dónde empezamos?</h2>
        <ul>
          {capitulos.map((c, n) => (
            <li key={c.id}>
              <a href={`#${c.id}`}>
                <FotoViaje image={c.foto} alt="" loading={n < 2 ? 'eager' : 'lazy'} sizes={n < 2 ? '66vw' : '44vw'} />
                <strong>{c.titulo}</strong>
                <small>{c.frase}</small>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="capitulo-cabeza" ref={cabeza} tabIndex={-1} role="group" aria-label={donde ? donde.ficha?.nombre ?? donde.capitulo.titulo : undefined}>
        {donde && (
          <>
            <a className="capitulo-volver" href={donde.ficha ? `#${donde.capitulo.id}` : '#'} onClick={donde.ficha ? undefined : irAPortada}>
              <ChevronLeft aria-hidden="true" /> {donde.ficha ? fichas.volver : destino}
            </a>
            {!donde.ficha && (
              <>
                <FotoViaje key={donde.capitulo.id} image={donde.capitulo.foto} alt="" sizes="66vw" />
                <h2>{donde.capitulo.titulo}</h2>
                <p>{donde.capitulo.frase}</p>
                {donde.capitulo.partes.length > 1 && (
                  <nav className="capitulo-partes" aria-label={donde.capitulo.titulo}>
                    {donde.capitulo.partes.map((p) => (
                      <a href={`#${p.id}`} aria-current={p.id === donde.parte.id ? 'true' : undefined} key={p.id} onClick={(evento) => {
                        // Cambiar de pestaña no es cambiar de pantalla: ni salta ni llena el historial.
                        evento.preventDefault()
                        window.history.replaceState(window.history.state, '', `#${p.id}`)
                        setAncla(p.id)
                      }}>{p.nombre}</a>
                    ))}
                  </nav>
                )}
              </>
            )}
          </>
        )}
      </div>

      {donde && (
        <div className="capitulo-pie">
          {siguiente
            ? <a href={siguiente.href}><small>{siguiente.rotulo}</small><strong>{siguiente.nombre}</strong><ArrowRight aria-hidden="true" /></a>
            : <a href="#" onClick={irAPortada}><small>Has llegado al final</small><strong>Volver a {destino}</strong><ArrowRight aria-hidden="true" /></a>}
        </div>
      )}
    </>
  )
}
