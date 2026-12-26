'use client'

import { ArrowRight, ChevronLeft } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import type { Capitulo } from '@/src/data/guias/movil/tipos'
import { cuidarFotos } from './cuidar-fotos'

type Props = {
  destino: string
  capitulos: Capitulo[]
  /** Fichas que se abren en su propia pantalla dentro de un paso. */
  grupos: { parte: string; volver: string; siguiente: string; lista: { id: string; nombre: string }[] }[]
}

const alPintar = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * La guía en el móvil: el viaje contado por pasos y una pantalla para cada cosa.
 * El contenido es el mismo de la página y sigue en el HTML; aquí solo se decide qué parte se ve. Lo que manda es el
 * ancla de la dirección, así que el gesto de volver del teléfono y los enlaces directos funcionan solos.
 * En pantallas anchas nada de esto se ve (guia.css).
 */
export function GuiaMovil({ destino, capitulos, grupos }: Props) {
  const [ancla, setAncla] = useState('')
  const cabeza = useRef<HTMLDivElement>(null)
  /** Altura a la que se dejó cada pantalla, para volver al mismo punto. */
  const alturas = useRef<Record<string, number>>({})
  const antes = useRef({ pantalla: '', ancla: '' })

  const donde = useMemo(() => {
    const grupo = grupos.find(({ lista }) => lista.some(({ id }) => id === ancla))
    const n = grupo?.lista.findIndex(({ id }) => id === ancla) ?? -1
    const buscada = grupo?.parte ?? ancla
    const indice = capitulos.findIndex((c) => c.id === buscada || c.partes.some((p) => p.id === buscada || p.alias?.includes(buscada)))
    if (indice < 0) return null
    const capitulo = capitulos[indice]
    return {
      capitulo,
      paso: indice + 1,
      parte: capitulo.partes.find((p) => p.id === buscada || p.alias?.includes(buscada)) ?? capitulo.partes[0],
      ficha: grupo && { ...grupo, ...grupo.lista[n], despues: grupo.lista[n + 1] },
      despues: capitulos[indice + 1],
    }
  }, [ancla, capitulos, grupos])

  useEffect(() => {
    const mirar = () => setAncla(decodeURIComponent(window.location.hash.slice(1)))
    // Solo mientras la dirección y lo que se ve coinciden: al cambiar de pantalla, la página salta y esa altura no vale.
    const apuntar = () => { if (window.location.hash.slice(1) === antes.current.ancla) alturas.current[antes.current.pantalla] = window.scrollY }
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
    for (const { lista } of grupos) for (const { id } of lista) document.getElementById(id)?.toggleAttribute('data-vista', id === donde?.ficha?.id)

    const pantalla = donde ? donde.ficha?.id ?? donde.capitulo.id : ''
    const anterior = antes.current.pantalla
    antes.current = { pantalla, ancla }
    if (pantalla === anterior) return
    // Se vuelve al mismo punto al salir de un paso o de una de sus fichas; al avanzar, se empieza por arriba.
    const vuelve = !pantalla || (!donde?.ficha && grupos.some(({ parte, lista }) => parte === donde?.parte.id && lista.some(({ id }) => id === anterior)))
    if (!window.matchMedia('(max-width: 760px)').matches) return
    window.scrollTo({ top: vuelve ? alturas.current[pantalla] ?? 0 : 0, behavior: 'instant' })
    if (pantalla) cabeza.current?.focus({ preventScroll: true })
  }, [ancla, donde, capitulos, grupos])

  const irAPortada = useCallback((evento: React.MouseEvent) => {
    evento.preventDefault()
    window.history.pushState(window.history.state, '', window.location.pathname)
    setAncla('')
  }, [])

  const siguiente = donde?.ficha?.despues
    ? { href: `#${donde.ficha.despues.id}`, rotulo: donde.ficha.siguiente, nombre: donde.ficha.despues.nombre }
    : donde?.despues && { href: `#${donde.despues.id}`, rotulo: donde.despues.puente ?? 'Siguiente', nombre: donde.despues.titulo }
  const fases = [...new Set(capitulos.map(({ fase }) => fase))]

  return (
    <>
      <nav className="puertas" aria-label={`La guía de ${destino}, paso a paso`}>
        <h2>Tu viaje, paso a paso</h2>
        {fases.map((fase) => (
          <section key={fase}>
            <h3>{fase}</h3>
            <ol>
              {capitulos.map((c, n) => c.fase === fase && (
                <li key={c.id} value={n + 1}>
                  <a href={`#${c.id}`}>
                    <FotoViaje image={c.foto} alt="" loading={n < 2 ? 'eager' : 'lazy'} sizes="66vw" />
                    <strong><b>{n + 1}</b> {c.titulo}</strong>
                    <small>{c.frase}</small>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </nav>

      <div className="capitulo-cabeza" ref={cabeza} tabIndex={-1} role="group" aria-label={donde ? donde.ficha?.nombre ?? donde.capitulo.titulo : undefined}>
        {donde && (
          <>
            <div className="capitulo-barra">
              <a href={donde.ficha ? `#${donde.parte.id}` : '#'} onClick={donde.ficha ? undefined : irAPortada}>
                <ChevronLeft aria-hidden="true" /> {donde.ficha ? donde.ficha.volver : destino}
              </a>
              <span>Paso {donde.paso} de {capitulos.length}</span>
              <progress max={capitulos.length} value={donde.paso} aria-hidden="true" />
            </div>
            {!donde.ficha && (
              <>
                <h2>{donde.capitulo.titulo}</h2>
                <p>{donde.capitulo.relato}</p>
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
            : <a href="#" onClick={irAPortada}><small>Ya lo tienes todo</small><strong>Volver a {destino}</strong><ArrowRight aria-hidden="true" /></a>}
        </div>
      )}
    </>
  )
}
