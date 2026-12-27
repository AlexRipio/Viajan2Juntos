'use client'

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { hoy, salidaInicial } from '@/src/lib/viaje/fechas'
import { aeropuertos, dePais, paises, type FilaAeropuerto } from '@/src/lib/viaje/lugares'
import type { Lugar, Pedido } from '@/src/lib/viaje/tipos'
import { Globo, type Sitio } from './globo'
import { Pedir } from './pedir'

const vacio: Pedido = { desde: 'MAD', ida: '', dias: 7, personas: 2, ritmo: 'normal', gustos: [], presupuesto: '' }
const MADRID: Sitio = [40.47, -3.56]

export function Pantalla({ guias }: { guias: Lugar[] }) {
  const [pedido, setPedido] = useState<Pedido>(vacio)
  const [minimo, setMinimo] = useState<string>()
  const [fallo, setFallo] = useState('')
  const [pistas, setPistas] = useState<FilaAeropuerto[]>([])

  useEffect(() => {
    setMinimo(hoy())
    setPedido((p) => ({ ...p, ida: salidaInicial() }))
    aeropuertos().then(setPistas).catch(() => {})
  }, [])

  const cambiar = useCallback((nuevo: Partial<Pedido>) => { setPedido((p) => ({ ...p, ...nuevo })); setFallo('') }, [])
  const tocar = useCallback((num: number) => {
    paises().then((filas) => { const fila = filas.find((f) => f[1] === num); if (fila) cambiar({ lugar: dePais(fila) }) }).catch(() => {})
  }, [cambiar])
  const desde = useMemo((): Sitio => { const a = pistas.find((f) => f[0] === pedido.desde); return a ? [a[1], a[2]] : MADRID }, [pistas, pedido.desde])
  const { lugar } = pedido

  return (
    <section className="vj" style={{ '--destino': lugar?.color ?? '#8a3a1c' } as CSSProperties}>
      <Globo desde={desde} hasta={lugar?.en} pais={lugar?.num} alTocar={tocar} />
      <Pedir pedido={pedido} cambiar={cambiar} guias={guias} minimo={minimo} buscar={async () => []} montar={() => setFallo(lugar ? '' : 'Dime primero adónde quieres ir.')} fallo={fallo} />
    </section>
  )
}
