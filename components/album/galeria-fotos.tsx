'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { TripImage } from '@/src/data/images'
import { FotoViaje, esNuestra } from './foto-viaje'

/* Fotos que se amplían a pantalla completa: con el dedo, con las flechas o con los botones. */
export function GaleriaFotos({ fotos, forma, etiqueta }: { fotos: TripImage[]; forma: 'doble' | 'mosaico' | 'retratos'; etiqueta: string }) {
  const [abierta, setAbierta] = useState<number | null>(null)
  const dialogo = useRef<HTMLDialogElement>(null)
  const inicio = useRef<{ x: number; y: number } | null>(null)
  const deslizo = useRef(false)
  const visible = abierta !== null
  const total = fotos.length

  const mover = useCallback(
    (paso: number) => setAbierta((actual) => (actual === null ? null : (actual + paso + total) % total)),
    [total],
  )

  useEffect(() => {
    const elemento = dialogo.current
    if (!elemento || !visible) return
    if (!elemento.open) elemento.showModal()
    const raiz = document.documentElement
    const antes = raiz.style.overflow
    raiz.style.overflow = 'hidden'
    return () => { raiz.style.overflow = antes }
  }, [visible])

  const foto = visible ? fotos[abierta] : null

  return (
    <>
      <div className={`galeria-${forma}`} role="group" aria-label={etiqueta}>
        {fotos.map((image, indice) => (
          <button type="button" key={image.id} onClick={() => setAbierta(indice)} aria-label={`Ampliar: ${image.alt}`}>
            <FotoViaje image={image} alt="" loading="lazy" sizes={forma === 'doble' ? '50vw' : '(max-width: 760px) 50vw, 34vw'} />
            <span>{esNuestra(image) ? `${image.location} · foto nuestra` : image.location}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialogo}
        className="visor"
        aria-label={etiqueta}
        onClose={() => setAbierta(null)}
        onClick={(evento) => {
          if (deslizo.current) { deslizo.current = false; return }
          if (evento.target === evento.currentTarget) dialogo.current?.close()
        }}
        onKeyDown={(evento) => {
          if (evento.key === 'ArrowRight') mover(1)
          if (evento.key === 'ArrowLeft') mover(-1)
        }}
        onPointerDown={(evento) => { inicio.current = { x: evento.clientX, y: evento.clientY }; deslizo.current = false }}
        onPointerUp={(evento) => {
          const desde = inicio.current
          inicio.current = null
          if (!desde) return
          const dx = evento.clientX - desde.x
          if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(evento.clientY - desde.y)) return
          deslizo.current = true
          mover(dx < 0 ? 1 : -1)
        }}
        onPointerCancel={() => { inicio.current = null }}
      >
        {foto && (
          <>
            <figure key={foto.id}>
              <FotoViaje image={foto} sizes="100vw" />
              <figcaption aria-live="polite">
                <strong>{foto.location}</strong>
                <span>{esNuestra(foto) ? 'Foto nuestra · ' : ''}{(abierta ?? 0) + 1} de {total}</span>
              </figcaption>
            </figure>
            <button type="button" className="visor-cerrar" onClick={() => dialogo.current?.close()} aria-label="Cerrar la foto"><X /></button>
            <button type="button" className="visor-antes" onClick={() => mover(-1)} aria-label="Foto anterior"><ChevronLeft /></button>
            <button type="button" className="visor-despues" onClick={() => mover(1)} aria-label="Foto siguiente"><ChevronRight /></button>
          </>
        )}
      </dialog>
    </>
  )
}
