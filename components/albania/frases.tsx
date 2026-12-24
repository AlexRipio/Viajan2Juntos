'use client'

import { useState } from 'react'
import { frases } from '@/src/data/albania'

/* Tarjetas que se dan la vuelta: en albanés por delante, en español por detrás. */
export function Frases() {
  const [vueltas, setVueltas] = useState<string[]>([])
  return (
    <div className="frases">
      {frases.map(([albanes, espanol]) => {
        const girada = vueltas.includes(albanes)
        return (
          <button type="button" aria-pressed={girada} onClick={() => setVueltas((v) => (girada ? v.filter((x) => x !== albanes) : [...v, albanes]))} key={albanes}>
            <span>
              <b lang="sq" aria-hidden={girada}>{albanes}</b>
              <b aria-hidden={!girada}>{espanol}</b>
            </span>
          </button>
        )
      })}
    </div>
  )
}
