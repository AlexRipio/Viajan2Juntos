'use client'

import { ArrowRight, CalendarDays, ChevronDown, Plane } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { salidas } from '@/components/planificador/salidas'
import { esFecha } from '@/src/lib/planear'
import { buscarEnTodo } from '@/src/lib/viaje/datos'
import { escribir, sinCambios } from '@/src/lib/viaje/direccion'
import { hoy, salidaInicial } from '@/src/lib/viaje/fechas'
import { km } from '@/src/lib/viaje/geo'
import { aeropuertos } from '@/src/lib/viaje/lugares'
import type { Lugar } from '@/src/lib/viaje/tipos'
import { Buscador, Contador } from './pedir'
import './pantalla.css'
import './portada.css'

const corta = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

/** El planificador, al final de la portada: un buscador para cualquier destino. El viaje se monta en /planifica. */
export function BuscadorPortada({ guias }: { guias: Lugar[] }) {
  const [lugar, setLugar] = useState<Lugar>()
  const [desde, setDesde] = useState('MAD')
  const [ida, setIda] = useState('')
  const [dias, setDias] = useState(7)
  const [personas, setPersonas] = useState(2)
  const [minimo, setMinimo] = useState<string>()
  const [lejos, setLejos] = useState<number>()
  const [falta, setFalta] = useState(false)
  const router = useRouter()
  const origen = salidas.find(([iata]) => iata === desde)![1]

  // La fecha de hoy solo se sabe en el navegador: la página está hecha de antes.
  useEffect(() => { setMinimo(hoy()); setIda(salidaInicial()) }, [])

  useEffect(() => {
    setLejos(undefined)
    if (!lugar) return
    let fuera = false
    aeropuertos().then((filas) => {
      const sale = filas.find(([iata]) => iata === desde)
      if (!fuera && sale) setLejos(Math.round(km([sale[1], sale[2]], lugar.en)))
    }).catch(() => {})
    return () => { fuera = true }
  }, [lugar, desde])

  const buscar = (e: FormEvent) => {
    e.preventDefault()
    if (!lugar) { setFalta(true); return }
    router.push(`/planifica${escribir({ lugar, desde, ida: esFecha(ida) && ida >= hoy() ? ida : salidaInicial(), dias, personas, ritmo: 'normal', gustos: [], presupuesto: '' }, sinCambios)}`)
  }

  return (
    <section className="bv" id="planifica" aria-labelledby="bv-titulo">
      <div className="section-shell">
        <div className="bv-cabeza">
          <h2 id="bv-titulo">Planifica tu viaje</h2>
          <p>A cualquier destino, con los vuelos buscados, la ruta día a día y dónde dormir.</p>
        </div>
        <form className="bv-panel" noValidate onSubmit={buscar}>
          <div className="bv-trayecto" data-vuela={lugar ? '' : undefined}>
            <span><b>{desde}</b>{origen}</span>
            <i aria-hidden="true"><Plane /></i>
            <span><b>{lugar ? lugar.nombre : 'Tu destino'}</b>{lejos !== undefined ? `${lejos.toLocaleString('es-ES', { useGrouping: 'always' })} km en línea recta` : lugar ? '' : 'Elige adónde vas'}</span>
          </div>
          <div className="bv-barra">
            <label className="vj-celda">
              <span>Desde</span>
              <strong aria-hidden="true">{origen}<ChevronDown /></strong>
              <select value={desde} onChange={(e) => setDesde(e.target.value)}>{salidas.map(([iata, nombre]) => <option value={iata} key={iata}>{nombre}</option>)}</select>
            </label>
            <div className="bv-adonde" data-falta={falta || undefined}>
              <Buscador lugar={lugar} elegir={(l) => { setLugar(l); setFalta(false) }} guias={guias} buscar={buscarEnTodo} ayuda="¿Adónde?" />
            </div>
            <label className="vj-celda">
              <span>Salida</span>
              <strong aria-hidden="true">{esFecha(ida) ? corta.format(new Date(ida)) : 'Elegir'}<CalendarDays /></strong>
              <input
                type="date" value={ida} min={minimo} onChange={(e) => setIda(e.target.value)}
                onClick={(e) => { if (window.matchMedia('(pointer: fine)').matches) try { e.currentTarget.showPicker() } catch { /* ya está abierto o no se puede */ } }}
              />
            </label>
            <Contador nombre="Días" valor={dias} min={2} max={30} alCambiar={setDias} />
            <Contador nombre="Viajeros" valor={personas} min={1} max={8} alCambiar={setPersonas} />
            <button className="bv-va" data-analytics-event="planner_start" data-analytics-label={lugar?.nombre ?? ''}>Buscar viaje <ArrowRight aria-hidden="true" /></button>
          </div>
          <p className="bv-falta" role="status">{falta && 'Dime primero adónde quieres ir.'}</p>
        </form>
      </div>
    </section>
  )
}
