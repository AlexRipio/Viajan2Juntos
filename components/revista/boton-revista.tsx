'use client'

import dynamic from 'next/dynamic'
import { useRef, useState, type MouseEvent, type ReactNode } from 'react'

const cargar = () => import('./revista-abierta')
const RevistaAbierta = dynamic(cargar, { ssr: false })

type Props = {
  slug: string
  children: ReactNode
  className?: string
  /** Con enlace, si no hay JavaScript o se abre en otra pestaña, lleva a la guía. */
  enlace?: string
  etiqueta?: string
}

/* Abre la revista de un viaje. El motor y las páginas se descargan al ir a tocarlo. */
export function BotonRevista({ slug, children, className, enlace, etiqueta }: Props) {
  const [abierta, setAbierta] = useState(false)
  const origen = useRef<HTMLElement | null>(null)

  const abrir = (evento: MouseEvent<HTMLElement>) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return
    evento.preventDefault()
    origen.current = evento.currentTarget
    setAbierta(true)
  }
  const comunes = { className, onClick: abrir, onPointerEnter: cargar, onPointerDown: cargar, 'aria-label': etiqueta, 'aria-haspopup': 'dialog' as const }

  return (
    <>
      {enlace ? <a href={enlace} {...comunes}>{children}</a> : <button type="button" {...comunes}>{children}</button>}
      {abierta && <RevistaAbierta slug={slug} alCerrar={() => { setAbierta(false); window.setTimeout(() => origen.current?.focus({ preventScroll: true }), 60) }} />}
    </>
  )
}
