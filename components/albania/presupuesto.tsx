'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { LEK, cuentas, sumables } from '@/src/data/albania'

const DIAS = 7
const euros = (n: number, decimales = 0) => n.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales, useGrouping: 'always' })

/** La cifra corre hasta su nuevo valor en vez de saltar. */
function useCorre(meta: number) {
  const [valor, setValor] = useState(meta)
  const actual = useRef(meta)
  useEffect(() => {
    const desde = actual.current
    if (desde === meta) return
    const inicio = performance.now()
    const dura = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 450
    let marco = requestAnimationFrame(function paso(ahora) {
      const t = Math.min(1, Math.max(0, (ahora - inicio) / dura))
      actual.current = desde + (meta - desde) * (1 - (1 - t) ** 3)
      setValor(actual.current)
      if (t < 1) marco = requestAnimationFrame(paso)
    })
    return () => cancelAnimationFrame(marco)
  }, [meta])
  return valor
}

export function Presupuesto() {
  const [comida, setComida] = useState(20)
  const [marcados, setMarcados] = useState(() => sumables.filter((s) => s.de).map((s) => s.id))
  const extras = sumables.filter((s) => marcados.includes(s.id)).reduce((t, s) => t + s.euros, 0)
  const comer = comida * DIAS
  const total = cuentas.total + comer + extras
  const visto = useCorre(total)
  const partes = [
    { nombre: 'Vuelos', euros: cuentas.ida + cuentas.vuelta, color: '#1d4e89' },
    { nombre: 'Dormir', euros: cuentas.dormir, color: '#ab3560' },
    { nombre: 'Comer', euros: comer, color: '#b04427' },
    { nombre: 'Moverse y entradas', euros: extras, color: '#14605e' },
  ]
  return (
    <div className="presupuesto">
      <div className="presupuesto-mandos">
        <label className="presupuesto-comida">
          <span>Comer y beber cada día <output>{comida} €</output></span>
          <input type="range" min={10} max={50} step={5} value={comida} onChange={(e) => setComida(Number(e.target.value))} aria-valuetext={`${comida} euros al día`} style={{ '--va': (comida - 10) / 40 } as CSSProperties} />
          <small>Para hacerte una idea: un plato principal son 600–1.200 lek (7–13 €) y un café, 50–100 lek.</small>
        </label>
        <fieldset>
          <legend>¿Qué más sumas?</legend>
          {sumables.map((s) => (
            <label key={s.id}>
              <input type="checkbox" checked={marcados.includes(s.id)} onChange={() => setMarcados((m) => (m.includes(s.id) ? m.filter((x) => x !== s.id) : [...m, s.id]))} />
              <span><strong>{s.nombre}</strong><small>{s.nota}</small></span>
              <b>{euros(s.euros, s.euros % 1 ? 2 : 0)} €</b>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="presupuesto-total">
        <span>Tu semana, por persona</span>
        <strong aria-hidden="true">{euros(visto)} €</strong>
        <p className="solo-lectores" role="status">Total: {euros(total)} euros</p>
        <div className="presupuesto-barra" aria-hidden="true">{partes.map((p) => <i style={{ flexGrow: p.euros, background: p.color }} key={p.nombre} />)}</div>
        <ul>{partes.map((p) => <li key={p.nombre}><i style={{ background: p.color }} aria-hidden="true" /><span>{p.nombre}</span><b>{euros(p.euros)} €</b></li>)}</ul>
        <p>Cuenta orientativa. Vuelos y alojamiento, a precio del {cuentas.vistos}. No incluye seguro, traslados sueltos ni una última noche en Tirana.</p>
      </div>
    </div>
  )
}

const billetes = [100, 500, 1000, 2000]

export function Conversor() {
  const [lek, setLek] = useState(1000)
  const visto = useCorre(lek / LEK)
  return (
    <div className="conversor">
      <label><span>Lek</span><input type="number" inputMode="numeric" min={0} max={1000000} value={lek || ''} placeholder="0" onChange={(e) => setLek(Math.min(1_000_000, Math.max(0, Number(e.target.value) || 0)))} /></label>
      <p><span>Son</span><strong>{euros(visto, 2)} €</strong></p>
      <div role="group" aria-label="Cantidades rápidas">
        {billetes.map((b) => <button type="button" aria-pressed={lek === b} onClick={() => setLek(b)} key={b}>{euros(b)}</button>)}
      </div>
      <small>Cambio oficial del Banco de Albania del 22/12/2026: 89,49 lek por euro.</small>
    </div>
  )
}
