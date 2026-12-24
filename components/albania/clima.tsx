'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { clima } from '@/src/data/albania'

const consejo = (mar: number, lluvia: number) =>
  lluvia > 150 ? 'Mes de lluvia: mejor ciudades de piedra que playa.'
    : mar >= 22 ? 'Mar templado: mes de playa.'
      : mar >= 18 ? 'El agua está fresca, pero ya hay días de playa.'
        : 'Agua fría: mejor para caminar y ver ciudades.'

/* Doce meses que se tocan: la columna naranja es el aire y la azul, el mar. */
export function Clima() {
  const caja = useRef<HTMLDivElement>(null)
  const [mes, setMes] = useState(4)
  const [crece, setCrece] = useState(false)
  const [nombre, aire, mar, lluvia] = clima[mes]

  useEffect(() => {
    if (!caja.current) return
    const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCrece(true); ojo.disconnect() } }, { threshold: 0.35 })
    ojo.observe(caja.current)
    return () => ojo.disconnect()
  }, [])

  return (
    <div className="clima" ref={caja} data-crece={crece || undefined}>
      <div className="clima-ficha" aria-live="polite">
        <h3 key={nombre}>{nombre}</h3>
        <dl>
          <div className="de-aire"><dt>Máxima</dt><dd>{aire} °C</dd></div>
          <div className="de-mar"><dt>Mar</dt><dd>{mar} °C</dd></div>
          <div className="de-lluvia"><dt>Lluvia</dt><dd>{lluvia} mm</dd></div>
        </dl>
        <p>{consejo(mar, lluvia)}</p>
      </div>
      <div className="clima-meses" role="group" aria-label="Elige un mes">
        {clima.map(([m, a, w, l], n) => (
          <button type="button" aria-pressed={n === mes} aria-label={`${m}: ${a} grados de máxima, mar a ${w}, ${l} milímetros de lluvia`} onClick={() => setMes(n)} style={{ '--aire': a / 32, '--mar': w / 32, '--n': n } as CSSProperties} key={m}>
            <span><i /><i /></span>
            <b>{m[0]}<em>{m.slice(1, 3)}</em></b>
          </button>
        ))}
      </div>
    </div>
  )
}
