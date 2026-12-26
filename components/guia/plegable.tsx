'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

/** Avisa a los demás plegables del mismo grupo de que se ha abierto uno. */
const AVISO = 'plegable-abierto'

type Props = {
  /** Etiqueta HTML del bloque: las secciones de la página o las fichas de dentro. */
  como: 'section' | 'article'
  id: string
  className?: string
  /** Solo hay uno abierto por grupo, para que la pantalla no se llene. */
  grupo: string
  titulo: string
  /** Una línea que dice qué hay dentro sin abrirlo. */
  resumen: string
  /** Lo que va a la izquierda del título: un número o una miniatura. */
  marca?: ReactNode
  children: ReactNode
}

/**
 * En el móvil, una banda con su título que se abre al tocarla. En pantallas anchas la banda no existe y el contenido
 * se ve siempre (guia.css). El contenido está en el HTML en los dos casos.
 */
export function Plegable({ como: Bloque, id, className = '', grupo, titulo, resumen, marca, children }: Props) {
  const [abierto, setAbierto] = useState(false)
  const bloque = useRef<HTMLElement>(null)
  /** Altura a la que estaba la banda al tocarla: se conserva mientras se cierra lo de arriba. */
  const antes = useRef<number | null>(null)
  const cuerpo = useId()

  useEffect(() => {
    const cerrar = (evento: Event) => {
      const aviso = (evento as CustomEvent<{ grupo: string; id: string }>).detail
      if (aviso.grupo === grupo && aviso.id !== id) setAbierto(false)
    }
    // Un enlace a algo de dentro («Ver las rutas», una parada) abre el bloque antes de que la página salte.
    const abrirPara = (ancla: string) => {
      const meta = ancla.length > 1 && document.getElementById(decodeURIComponent(ancla.slice(1)))
      if (!meta || !bloque.current?.contains(meta)) return false
      flushSync(() => {
        window.dispatchEvent(new CustomEvent(AVISO, { detail: { grupo, id } }))
        setAbierto(true)
      })
      return true
    }
    const alTocar = (evento: MouseEvent) => {
      const ancla = (evento.target as Element).closest?.('a[href^="#"]')?.getAttribute('href')
      if (ancla) abrirPara(ancla)
    }
    const alCambiar = () => {
      if (abrirPara(window.location.hash) && window.location.hash === `#${id}`) bloque.current?.scrollIntoView({ behavior: 'instant' })
    }
    const entrada = requestAnimationFrame(alCambiar)
    window.addEventListener(AVISO, cerrar)
    window.addEventListener('hashchange', alCambiar)
    document.addEventListener('click', alTocar, true)
    return () => {
      cancelAnimationFrame(entrada)
      window.removeEventListener(AVISO, cerrar)
      window.removeEventListener('hashchange', alCambiar)
      document.removeEventListener('click', alTocar, true)
    }
  }, [grupo, id])

  useLayoutEffect(() => {
    const el = bloque.current
    if (!el || antes.current === null) return
    window.scrollBy({ top: el.getBoundingClientRect().top - antes.current, behavior: 'instant' })
    antes.current = null
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: calma ? 'instant' : 'smooth', block: 'start' })
  }, [abierto])

  const tocar = () => {
    antes.current = bloque.current?.getBoundingClientRect().top ?? null
    if (!abierto) window.dispatchEvent(new CustomEvent(AVISO, { detail: { grupo, id } }))
    setAbierto(!abierto)
  }

  const Titulo = Bloque === 'section' ? 'h2' : 'h3'
  return (
    <Bloque className={`plegable ${className}`} id={id} ref={bloque} data-abierto={abierto || undefined}>
      <Titulo className="plegable-banda">
        <button type="button" aria-expanded={abierto} aria-controls={cuerpo} onClick={tocar}>
          {marca}
          <span><strong>{titulo}</strong> <small>{resumen}</small></span>
          <ChevronDown aria-hidden="true" />
        </button>
      </Titulo>
      <div className="plegable-cuerpo" id={cuerpo}>{children}</div>
    </Bloque>
  )
}
