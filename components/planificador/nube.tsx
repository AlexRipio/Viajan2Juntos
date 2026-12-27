'use client'

import { useEffect } from 'react'
import { Nube as NubePlana } from '@/components/mascota/nube'
import type { EstadoNube, GestoNube } from '@/components/mascota/nube-viva'
import { useNube3D } from '@/components/mascota/usar-nube-3d'

const poses = { reposo: 'reposo', fechas: 'reposo', buscando: 'calculando', ruta: 'listo', hoteles: 'listo', salir: 'listo', sinresultados: 'sinresultados' } as const
const gestos: Record<GestoNube, string> = { saluda: 'saluda', fechaelegida: 'asiente', siguiente: 'saltitos', encontrado: 'encontrado', chollo: 'encontrado', aplaude: 'aplaude', adios: 'adios' }

/** La nube de cada guía: en 3D donde se puede y, si no, la de tinta. Es un adorno: lo que dice va en texto al lado. */
export function Nube({ destino, color, estado, gesto }: { destino: string; color: string; estado: EstadoNube; gesto: { nombre: GestoNube; vez: number } }) {
  const { lienzo, nube, falla } = useNube3D(color)
  const { nombre, vez } = gesto

  useEffect(() => { nube?.estado(poses[estado]) }, [nube, estado])
  useEffect(() => { if (vez) nube?.gesto(gestos[nombre]) }, [nube, nombre, vez])
  // Con la ruta delante se moldea en algo de allí; al cerrar, en la maleta.
  useEffect(() => {
    if (estado === 'ruta') nube?.destino(destino, color)
    if (estado === 'salir') nube?.transforma('maleta')
  }, [nube, estado, destino, color])

  return falla ? <NubePlana estado={estado} gesto={gesto} /> : <canvas className="plan-nube-3d" ref={lienzo} aria-hidden="true" />
}
