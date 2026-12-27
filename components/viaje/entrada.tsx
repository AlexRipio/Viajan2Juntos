'use client'

import { ArrowRight, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import { salidas } from '@/components/planificador/salidas'
import { buscarEnTodo } from '@/src/lib/viaje/datos'
import { escribir, sinCambios } from '@/src/lib/viaje/direccion'
import { salidaInicial } from '@/src/lib/viaje/fechas'
import type { Lugar, Pedido } from '@/src/lib/viaje/tipos'
import { Buscador } from './pedir'
import './pantalla.css'

/** El planificador, empezado desde la portada: el sitio, los días y de dónde se sale. Lo demás pasa en /planifica. */
export function Entrada({ guias }: { guias: Lugar[] }) {
  const [lugar, setLugar] = useState<Lugar>()
  const [dias, setDias] = useState(7)
  const [desde, setDesde] = useState('MAD')
  const router = useRouter()
  const buscar = useCallback((texto: string) => buscarEnTodo(texto), [])
  const pedido: Pedido = { lugar, desde, ida: '', dias, personas: 2, ritmo: 'normal', gustos: [], presupuesto: '' }

  return (
    <form
      className="vj-entrada" role="search" aria-label="Planifica tu viaje" onPointerDown={(e) => e.stopPropagation()}
      onSubmit={(e) => { e.preventDefault(); router.push(lugar ? `/planifica${escribir({ ...pedido, ida: salidaInicial() }, sinCambios)}` : `/planifica?desde=${desde}&dias=${dias}`) }}
    >
      <Buscador lugar={lugar} elegir={setLugar} guias={guias} buscar={buscar} ayuda="¿Adónde vas? Te monto el viaje" />
      <div className="vj-entrada-dias" role="group" aria-label="Días">
        <button type="button" aria-label="Menos días" disabled={dias <= 2} onClick={() => setDias((d) => d - 1)}>−</button>
        <output aria-live="polite">{dias} días</output>
        <button type="button" aria-label="Más días" disabled={dias >= 30} onClick={() => setDias((d) => d + 1)}>+</button>
      </div>
      <label className="vj-entrada-sale">
        <span aria-hidden="true">Desde {salidas.find(([iata]) => iata === desde)![1]}<ChevronDown /></span>
        <select aria-label="Desde dónde sales" value={desde} onChange={(e) => setDesde(e.target.value)}>{salidas.map(([iata, nombre]) => <option value={iata} key={iata}>{nombre}</option>)}</select>
      </label>
      <button className="vj-entrada-va" data-analytics-event="planner_start" data-analytics-label={lugar?.nombre ?? ''}>Planificar <ArrowRight aria-hidden="true" /></button>
    </form>
  )
}
