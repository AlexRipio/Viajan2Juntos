'use client'

import { ArrowRight, CalendarDays, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { rutaLamina } from '@/components/album/dibujos'
import { salidas } from '@/components/planificador/salidas'
import type { Gusto } from '@/src/data/planes/tipos'
import { esFecha } from '@/src/lib/planear'
import { dePais, llano, paises } from '@/src/lib/viaje/lugares'
import type { Lugar, Pedido, Ritmo } from '@/src/lib/viaje/tipos'

export const nombresRitmo: [Ritmo, string][] = [['tranquilo', 'Sin prisa'], ['normal', 'Normal'], ['intenso', 'A tope']]
export const nombresGusto: [Gusto, string][] = [['cultura', 'Cultura'], ['naturaleza', 'Naturaleza'], ['playa', 'Playa']]
const fechaCorta = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const diaSemana = new Intl.DateTimeFormat('es-ES', { weekday: 'long', timeZone: 'UTC' })

type Props = {
  pedido: Pedido
  cambiar: (nuevo: Partial<Pedido>) => void
  guias: Lugar[]
  minimo?: string
  buscar: (texto: string, corte: AbortSignal) => Promise<Lugar[]>
  montar: () => void
  ocupado: boolean
  /** Lo que falla lo cuenta la nube. */
  mal: boolean
}

/** La primera pantalla: un sitio, unos días y a volar. */
export function Pedir({ pedido, cambiar, guias, minimo, buscar, montar, ocupado, mal }: Props) {
  const [afinar, setAfinar] = useState(false)
  const origen = salidas.find(([iata]) => iata === pedido.desde)![1]
  const extras = [pedido.ritmo !== 'normal' && nombresRitmo.find(([r]) => r === pedido.ritmo)![1], ...pedido.gustos.map((g) => nombresGusto.find(([id]) => id === g)![1]), pedido.presupuesto && `${pedido.presupuesto} €`].filter(Boolean)

  return (
    <form className="vj-pedir" noValidate onSubmit={(e) => { e.preventDefault(); montar() }}>
      <div className="vj-pregunta">
        <h1>¿Adónde <br />vamos?</h1>
        <p className="vj-lema">Nace de nuestras guías de viaje, no de las respuestas de una IA genérica.</p>
        <Buscador lugar={pedido.lugar} elegir={(lugar) => cambiar({ lugar })} guias={guias} buscar={buscar} />
        <div className="vj-guias" role="group" aria-label="Destinos con guía nuestra">
          <p>Con guía nuestra</p>
          <div>
            {guias.map((g) => (
              <button type="button" key={g.id} aria-pressed={pedido.lugar?.id === g.id} onClick={() => cambiar({ lugar: g })}>
                <img src={rutaLamina(g.id, 360)} alt="" width={44} height={44} loading="lazy" draggable={false} />{g.nombre}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="vj-consola">
        {afinar && (
          <div className="vj-afinar" id="vj-afinar">
            <Grupo nombre="Ritmo">
              {nombresRitmo.map(([id, nombre]) => <button type="button" key={id} aria-pressed={pedido.ritmo === id} onClick={() => cambiar({ ritmo: id })}>{nombre}</button>)}
            </Grupo>
            <Grupo nombre="Nos tira más">
              {nombresGusto.map(([id, nombre]) => <button type="button" key={id} aria-pressed={pedido.gustos.includes(id)} onClick={() => cambiar({ gustos: pedido.gustos.includes(id) ? pedido.gustos.filter((g) => g !== id) : [...pedido.gustos, id] })}>{nombre}</button>)}
            </Grupo>
            <label className="vj-tope">
              <span>Presupuesto entre todos, sin vuelos</span>
              <input type="text" inputMode="numeric" maxLength={6} placeholder="Sin tope" value={pedido.presupuesto} onChange={(e) => cambiar({ presupuesto: e.target.value.replace(/\D/g, '') })} />
            </label>
          </div>
        )}
        <div className="vj-mandos">
          <label className="vj-celda">
            <span>Salgo de</span>
            <strong aria-hidden="true">{origen}<ChevronDown /></strong>
            <select value={pedido.desde} onChange={(e) => cambiar({ desde: e.target.value })}>
              {salidas.map(([iata, nombre]) => <option value={iata} key={iata}>{nombre}</option>)}
            </select>
          </label>
          <label className="vj-celda">
            <span>{esFecha(pedido.ida) ? diaSemana.format(new Date(pedido.ida)) : 'El día'}</span>
            <strong aria-hidden="true">{esFecha(pedido.ida) ? fechaCorta.format(new Date(pedido.ida)) : 'Elegir'}<CalendarDays /></strong>
            <input
              type="date" aria-label="Qué día sales" aria-invalid={mal || undefined} value={pedido.ida} min={minimo} onChange={(e) => cambiar({ ida: e.target.value })}
              onClick={(e) => { if (window.matchMedia('(pointer: fine)').matches) try { e.currentTarget.showPicker() } catch { /* ya está abierto o no se puede */ } }}
            />
          </label>
          <Contador nombre="Días" valor={pedido.dias} min={2} max={30} alCambiar={(dias) => cambiar({ dias })} />
          <Contador nombre="Viajeros" valor={pedido.personas} min={1} max={8} alCambiar={(personas) => cambiar({ personas })} />
          <button type="button" className="vj-celda vj-mas" aria-expanded={afinar} aria-controls="vj-afinar" onClick={() => setAfinar((a) => !a)}>
            <span>A mi gusto</span>
            <strong>{extras.length ? extras.join(', ') : 'Ritmo y gustos'}<SlidersHorizontal aria-hidden="true" /></strong>
          </button>
          <button className="vj-montar" disabled={ocupado} data-analytics-event="planner_build" data-analytics-label={pedido.lugar?.nombre ?? ''}>{ocupado ? 'Montándolo…' : 'Montar mi viaje'} <ArrowRight aria-hidden="true" /></button>
        </div>
      </div>
    </form>
  )
}

function Grupo({ nombre, children }: { nombre: string; children: ReactNode }) {
  return <div className="vj-grupo" role="group" aria-label={nombre}><span>{nombre}</span><div>{children}</div></div>
}

export function Contador({ nombre, valor, min, max, alCambiar }: { nombre: string; valor: number; min: number; max: number; alCambiar: (n: number) => void }) {
  return (
    <div className="vj-celda vj-contador" role="group" aria-label={nombre}>
      <span>{nombre}</span>
      <div>
        <button type="button" aria-label={`Menos ${nombre.toLowerCase()}`} disabled={valor <= min} onClick={() => alCambiar(valor - 1)}>−</button>
        <output aria-live="polite">{valor}</output>
        <button type="button" aria-label={`Más ${nombre.toLowerCase()}`} disabled={valor >= max} onClick={() => alCambiar(valor + 1)}>+</button>
      </div>
    </div>
  )
}

/** Escribir un sitio y elegirlo: primero lo nuestro y los países, que están aquí; después, el resto del mundo. */
export function Buscador({ lugar, elegir, guias, buscar, ayuda = 'Cualquier sitio del mundo' }: { ayuda?: string; lugar?: Lugar; elegir: (l?: Lugar) => void; guias: Lugar[]; buscar: Props['buscar'] }) {
  const [texto, setTexto] = useState('')
  const [lista, setLista] = useState<Lugar[]>([])
  const [estado, setEstado] = useState<'quieto' | 'buscando' | 'nada'>('quieto')
  const [abierto, setAbierto] = useState(false)
  const [marcado, setMarcado] = useState(0)
  const caja = useRef<HTMLInputElement>(null)
  /** Le ha dado a Intro antes de que saliera la lista: en cuanto salga, se toma el primero. */
  const deprisa = useRef(false)
  const id = useId()

  useEffect(() => { setTexto(lugar?.nombre ?? '') }, [lugar])

  useEffect(() => {
    const q = llano(texto)
    if (!abierto || q.length < 2 || texto === lugar?.nombre) { setLista([]); setEstado('quieto'); return }
    const corte = new AbortController()
    setEstado('buscando')
    const empieza = (l: Lugar) => llano(l.nombre).split(/[ ,-]+/).some((p) => p.startsWith(q)) || llano(l.nombre).startsWith(q)
    let cerca: Lugar[] = guias.filter(empieza)
    const unir = (otros: Lugar[]) => {
      if (corte.signal.aborted) return
      // Granada es una ciudad y es un país: solo sobra lo que se llama igual y está en el mismo sitio.
      setLista([...cerca, ...otros.filter((l) => !cerca.some((c) => llano(c.nombre) === llano(l.nombre) && Math.abs(c.en[0] - l.en[0]) + Math.abs(c.en[1] - l.en[1]) < 1.5))].slice(0, 7))
      setMarcado(0)
    }
    paises().then((filas) => { cerca = [...cerca, ...filas.map(dePais).filter(empieza).slice(0, 4)]; unir([]) }).catch(() => unir([]))
    const reloj = setTimeout(() => {
      buscar(texto, corte.signal).then((otros) => {
        if (corte.signal.aborted) return
        unir(otros); setEstado(cerca.length + otros.length ? 'quieto' : 'nada')
        const primero = cerca[0] ?? otros[0]
        if (deprisa.current && primero) tomar(primero)
        deprisa.current = false
      })
        .catch(() => { if (!corte.signal.aborted) setEstado(cerca.length ? 'quieto' : 'nada') })
    }, 220)
    return () => { corte.abort(); clearTimeout(reloj) }
  }, [texto, abierto, lugar, guias, buscar])

  const tomar = (l: Lugar) => { elegir(l); setTexto(l.nombre); setAbierto(false); caja.current?.blur() }
  const salen = abierto && (lista.length > 0 || estado === 'nada')

  return (
    <div className="vj-buscador" data-lleno={lugar ? '' : undefined}>
      <Search aria-hidden="true" />
      <input
        ref={caja} type="text" role="combobox" aria-label="Adónde quieres ir" aria-expanded={salen} aria-controls={id} aria-autocomplete="list"
        aria-activedescendant={salen && lista[marcado] ? `${id}-${marcado}` : undefined}
        autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder={ayuda} value={texto}
        onFocus={(e) => { setAbierto(true); e.currentTarget.select() }}
        onBlur={() => setTimeout(() => setAbierto(false), 120)}
        onChange={(e) => { deprisa.current = false; setTexto(e.target.value); setAbierto(true); if (lugar) elegir(undefined) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setMarcado((m) => (m + (e.key === 'ArrowDown' ? 1 : lista.length - 1)) % Math.max(1, lista.length)) }
          if (e.key === 'Enter' && salen && lista[marcado]) { e.preventDefault(); tomar(lista[marcado]) }
          else if (e.key === 'Enter' && !lugar && estado === 'buscando') { e.preventDefault(); deprisa.current = true }
          if (e.key === 'Escape') setAbierto(false)
        }}
      />
      {texto && <button type="button" aria-label="Borrar" onClick={() => { elegir(undefined); setTexto(''); caja.current?.focus() }}><X /></button>}
      {salen && (
        <ul id={id} role="listbox" aria-label="Sitios">
          {lista.map((l, i) => (
            <li key={l.id} id={`${id}-${i}`} role="option" aria-selected={i === marcado} onPointerDown={(e) => { e.preventDefault(); tomar(l) }} onPointerMove={() => setMarcado(i)}>
              <strong>{l.nombre}</strong><span>{l.tipo === 'guia' ? 'Con guía nuestra' : l.que}</span>
            </li>
          ))}
          {!lista.length && estado === 'nada' && <li className="vj-nada">No encuentro ese sitio. Prueba con otra forma de escribirlo.</li>}
        </ul>
      )}
    </div>
  )
}
