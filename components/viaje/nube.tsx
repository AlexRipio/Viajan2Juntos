'use client'

import { useEffect } from 'react'
import { Nube as NubePlana } from '@/components/mascota/nube'
import type { Nube3D } from '@/components/mascota/nube3d/nube3d'
import { useNube3D } from '@/components/mascota/usar-nube-3d'

export type EstadoNube = 'reposo' | 'calculando' | 'listo' | 'sinresultados'
type Props = { estado: EstadoNube; color: string; /** Sitio elegido: se moldea en algo de allí. */ destino?: string; dias: number; clima?: 'sol' | 'lluvia' | 'frio'; alListar: (n: Nube3D | null) => void }

/** La nube que acompaña: en 3D donde se puede y, si no, la de tinta. */
export function Nube({ estado, color, destino, dias, clima, alListar }: Props) {
  const { lienzo, nube, falla } = useNube3D(color)

  useEffect(() => { alListar(nube); return () => alListar(null) }, [nube, alListar])
  useEffect(() => { nube?.dias(dias) }, [nube, dias])
  useEffect(() => { if (destino) nube?.destino(destino, color); else nube?.color(color) }, [nube, color, destino])
  useEffect(() => { nube?.clima(clima ?? '') }, [nube, clima])
  useEffect(() => { nube?.estado(estado); if (estado === 'listo') nube?.gesto('encontrado') }, [nube, estado])

  if (falla) return <NubePlana estado={estado === 'calculando' ? 'buscando' : estado === 'listo' ? 'ruta' : estado} />
  return <canvas ref={lienzo} role="img" aria-label="La nube de Viajan2Juntos" />
}
