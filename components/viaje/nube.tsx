'use client'

import { useEffect, useRef, useState } from 'react'
import { Nube as NubePlana } from '@/components/mascota/nube'
import type { Nube3D } from './nube3d/nube3d'

export type EstadoNube = 'reposo' | 'calculando' | 'listo' | 'sinresultados'
/** La nube en 3D está hecha y probada: se enciende cuando se dé por buena. */
const EN_3D = false
type Props = { estado: EstadoNube; color: string; dias: number; clima?: 'sol' | 'lluvia' | 'frio'; alListar: (n: Nube3D | null) => void }

/** La nube que acompaña: en 3D donde se puede y, si no, la de siempre. */
export function Nube({ estado, color, dias, clima, alListar }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const nube = useRef<Nube3D | null>(null)
  const [plana, setPlana] = useState(!EN_3D)
  const [lista, setLista] = useState(false)

  useEffect(() => {
    if (!EN_3D) return
    let fuera = false
    import('./nube3d/nube3d').then(({ crearNube3D }) => {
      if (fuera || !lienzo.current) return
      const n = crearNube3D(lienzo.current, { color, alFallar: () => { setPlana(true); alListar(null) } })
      if (!n) { setPlana(true); return }
      nube.current = n
      setLista(true)
      alListar(n)
      n.gesto('saluda')
    }).catch(() => setPlana(true))
    return () => { fuera = true; nube.current?.destruir(); nube.current = null; alListar(null) }
    // La nube nace una vez: lo demás se le va diciendo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { nube.current?.color(color) }, [color, lista])
  useEffect(() => { nube.current?.dias(dias) }, [dias, lista])
  useEffect(() => { nube.current?.clima(clima ?? '') }, [clima, lista])
  useEffect(() => { nube.current?.estado(estado); if (estado === 'listo') nube.current?.gesto('encontrado') }, [estado, lista])

  if (plana) return <NubePlana estado={estado === 'calculando' ? 'buscando' : estado === 'listo' ? 'ruta' : estado} />
  return <canvas ref={lienzo} role="img" aria-label="La nube de Viajan2Juntos" />
}
