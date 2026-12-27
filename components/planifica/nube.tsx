'use client'

import { useEffect, useRef } from 'react'
import { colorDe } from '@/components/album/colores'
import { Nube as NubePlana } from '@/components/mascota/nube'
import type { GestoNube } from '@/components/mascota/nube-viva'
import { useNube3D } from '@/components/mascota/usar-nube-3d'

type Mira = { mirar: (x?: number, y?: number) => void }
type Props = { slug: string; nombre: string; dias: number; gesto: { nombre: GestoNube; vez: number }; alListar: (nube: Mira) => void }

/** La nube del mapa: se moldea en algo del destino, crece con los días y sigue al avión. Sin 3D, la de tinta. */
export function Nube({ slug, nombre, dias, gesto, alListar }: Props) {
  const { lienzo, nube, falla } = useNube3D(colorDe(slug))
  const antes = useRef({ slug, dias, vez: gesto.vez })

  // Al volar mira al avión; cuando aterriza no hay que decirle nada, porque vuelve sola.
  useEffect(() => { if (nube) alListar({ mirar: (x, y) => { if (x !== undefined && y !== undefined) nube.mirar(x, y) } }) }, [nube, alListar])
  useEffect(() => {
    const previo = antes.current
    antes.current = { slug, dias, vez: gesto.vez }
    if (!nube) return
    if (previo.slug !== slug) nube.destino(nombre, colorDe(slug))
    else if (previo.dias !== dias) nube.dias(dias)
    else if (previo.vez !== gesto.vez) nube.gesto(gesto.nombre === 'aplaude' ? 'aplaude' : 'asiente')
  }, [nube, slug, nombre, dias, gesto])

  return falla ? <NubePlana gesto={gesto} alListar={alListar} /> : <canvas className="pv-nube-3d" ref={lienzo} aria-hidden="true" />
}
