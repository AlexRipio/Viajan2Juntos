'use client'

import { useEffect, useRef, useState } from 'react'
import type { crearNube, EstadoNube, GestoNube } from './nube-viva'

type NubeViva = ReturnType<typeof crearNube>

/**
 * La nube de la casa. `estado` se queda en bucle; `gesto` se hace una vez cada vez que cambia `vez`.
 * No se descarga hasta que está a punto de verse. Es un adorno: lo que dice va siempre en texto al lado.
 */
export function Nube({ estado = 'reposo', gesto, alListar }: { estado?: EstadoNube; gesto?: { nombre: GestoNube; vez: number }; alListar?: (nube: NubeViva) => void }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const [nube, setNube] = useState<NubeViva>()

  useEffect(() => {
    let viva: NubeViva | undefined
    let fuera = false
    const vigia = new IntersectionObserver((avisos) => {
      // Si su pantalla se abre justo al cargar, llegan juntos «no se ve» y «ya se ve».
      if (!avisos.some((a) => a.isIntersecting)) return
      vigia.disconnect()
      import('./nube-viva.js').then(({ crearNube }) => {
        if (fuera || !lienzo.current) return
        viva = crearNube(lienzo.current, { base: '/mascota/' })
        setNube(viva)
      }).catch(() => {})
    }, { rootMargin: '300px' })
    vigia.observe(lienzo.current!)
    return () => { fuera = true; vigia.disconnect(); viva?.destruir() }
  }, [])

  const avisar = useRef(alListar)
  avisar.current = alListar
  useEffect(() => { if (nube) avisar.current?.(nube) }, [nube])

  useEffect(() => nube?.estado(estado), [nube, estado])
  const { nombre, vez } = gesto ?? {}
  useEffect(() => { if (nombre) nube?.gesto(nombre) }, [nube, nombre, vez])

  return <canvas ref={lienzo} aria-hidden="true" />
}
