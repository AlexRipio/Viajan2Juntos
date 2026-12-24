'use client'

import dynamic from 'next/dynamic'
import { useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useCarruseles } from './usar-carruseles'
import type { Origen } from './revista-abierta'

const cargar = () => import('./revista-abierta')
const RevistaAbierta = dynamic(cargar, { ssr: false })

type Props = {
  slug: string
  children: ReactNode
  className?: string
  /** Con enlace, si no hay JavaScript o se abre en otra pestaña, lleva a la guía. */
  enlace?: string
  etiqueta?: string
  /** La revista vuela desde este botón: al abrirla deja su hueco vacío. */
  vuela?: boolean
}

/* Abre la revista de un viaje. El motor y las páginas se descargan al ir a tocarlo. */
export function BotonRevista({ slug, children, className, enlace, etiqueta, vuela }: Props) {
  const [abierta, setAbierta] = useState(false)
  const [desde, setDesde] = useState<Origen>()
  const carrusel = useCarruseles().find((c) => c.slug === slug)
  const origen = useRef<HTMLElement | null>(null)

  const abrir = (evento: MouseEvent<HTMLElement>) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return
    evento.preventDefault()
    origen.current = evento.currentTarget
    if (vuela) {
      const c = (evento.currentTarget.querySelector('[data-libro]') ?? evento.currentTarget).getBoundingClientRect()
      setDesde({ x: c.left + c.width / 2, y: c.top + c.height / 2, alto: c.height })
    }
    setAbierta(true)
  }
  const comunes = { className, onClick: abrir, onPointerEnter: cargar, onPointerDown: cargar, 'aria-label': etiqueta, 'aria-haspopup': 'dialog' as const, 'data-fuera': (vuela && abierta) || undefined }

  return (
    <>
      {enlace ? <a href={enlace} {...comunes}>{children}</a> : <button type="button" {...comunes}>{children}</button>}
      {abierta && <RevistaAbierta slug={slug} desde={desde} carrusel={carrusel} alCerrar={() => { setAbierta(false); window.setTimeout(() => origen.current?.focus({ preventScroll: true }), 60) }} />}
    </>
  )
}
