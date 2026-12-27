'use client'

import { useEffect, useRef, useState } from 'react'
import type { Nube3D } from './nube3d/nube3d'

/**
 * Pone la nube en 3D en un lienzo cuando está a punto de verse, y saluda.
 * `falla` avisa de que aquí no se puede (sin WebGL2 o sin tarjeta gráfica): toca enseñar la de tinta.
 */
export function useNube3D(color: string) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const [nube, setNube] = useState<Nube3D | null>(null)
  const [falla, setFalla] = useState(false)

  useEffect(() => {
    let viva: Nube3D | null = null
    let fuera = false
    const rendirse = () => { if (!fuera) { setNube(null); setFalla(true) } }
    const vigia = new IntersectionObserver((avisos) => {
      if (!avisos.some((a) => a.isIntersecting)) return
      vigia.disconnect()
      import('./nube3d/nube3d').then(({ crearNube3D }) => {
        if (fuera || !lienzo.current) return
        viva = crearNube3D(lienzo.current, { color, alFallar: rendirse })
        if (!viva) return rendirse()
        viva.gesto('saluda')
        setNube(viva)
      }).catch(rendirse)
    }, { rootMargin: '300px' })
    vigia.observe(lienzo.current!)
    return () => { fuera = true; vigia.disconnect(); viva?.destruir() }
    // La nube nace una vez: lo demás se le va diciendo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { lienzo, nube, falla }
}
