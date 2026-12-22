'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/* La foto oficial vive en la web del hotel: si deja de cargar, se enseña la alternativa. */
export function FotoHotel({ src, alt, reserva = null }: { src: string; alt: string; reserva?: ReactNode }) {
  const foto = useRef<HTMLImageElement>(null)
  const [rota, setRota] = useState(false)

  useEffect(() => {
    // El fallo puede llegar antes de que React escuche el evento.
    if (foto.current?.complete && foto.current.naturalWidth === 0) setRota(true)
  }, [])

  if (rota) return reserva
  return <span className="saved-place-image"><img ref={foto} src={src} alt={alt} loading="lazy" onError={() => setRota(true)} /></span>
}
