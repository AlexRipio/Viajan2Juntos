'use client'

import { useEffect, useRef } from 'react'
import { colorDe } from '@/components/album/colores'
import { Nube as NubePlana } from '@/components/mascota/nube'
import type { GestoNube } from '@/components/mascota/nube-viva'
import { useNube3D } from '@/components/mascota/usar-nube-3d'

type Mira = { mirar: (x?: number, y?: number) => void }
type Props = { /** Vacío mientras no hay destino. */ slug: string; nombre: string; dias: number; busca: boolean; gesto: { nombre: GestoNube; vez: number }; alListar: (nube: Mira) => void }

/** La nube de la portada: busca entre las guías, se moldea en algo del destino y sigue al avión. Sin 3D, la de tinta. */
export function Nube({ slug, nombre, dias, busca, gesto, alListar }: Props) {
  const { lienzo, nube, falla } = useNube3D(colorDe(slug))
  const antes = useRef({ slug, dias, vez: gesto.vez })

  useEffect(() => { if (nube) alListar({ mirar: (x, y) => { if (x !== undefined && y !== undefined) nube.mirar(x, y) } }) }, [nube, alListar])
  useEffect(() => { nube?.estado(busca ? 'calculando' : 'reposo') }, [nube, busca])
  useEffect(() => {
    const previo = antes.current
    antes.current = { slug, dias, vez: gesto.vez }
    if (!nube) return
    if (previo.slug !== slug) { if (slug) nube.destino(nombre, colorDe(slug)) }
    else if (previo.dias !== dias) nube.dias(dias)
    else if (previo.vez !== gesto.vez) nube.gesto(gesto.nombre === 'aplaude' ? 'aplaude' : 'asiente')
  }, [nube, slug, nombre, dias, gesto])

  return falla ? <NubePlana estado={busca ? 'buscando' : 'reposo'} gesto={gesto} alListar={alListar} /> : <canvas className="pv-nube-3d" ref={lienzo} aria-hidden="true" />
}
