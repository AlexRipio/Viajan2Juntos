'use client'

import { ArrowRight, Radio } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { LiveTravelState } from '@/data/live-types'

/** Si hay un viaje en marcha o no. Se pone al día al abrir la página. */
export function FamilyLiveCard({ initialState, estrasburgo }: { initialState: LiveTravelState; estrasburgo: boolean }) {
  const [state, setState] = useState<LiveTravelState & { estrasburgo?: boolean }>(initialState)
  useEffect(() => {
    fetch('/api/familia/state', { cache: 'no-store' })
      .then((respuesta) => (respuesta.ok ? respuesta.json().then(setState) : undefined))
      .catch(() => {})
  }, [])
  const { active } = state

  if ((state.estrasburgo ?? estrasburgo) && !active) {
    return (
      <div className="family-live-empty">
        <strong>Estrasburgo · Diciembre de 2026</strong><p>Ruta por días y alojamientos del viaje.</p>
        <Link href="/familia/estrasburgo">Ver el viaje de Estrasburgo <ArrowRight /></Link>
      </div>
    )
  }
  return (
    <div className={`family-live-empty ${active ? 'is-live' : ''}`}>
      <span className="family-live-label"><i /> {active ? 'En directo' : 'Próximamente'}</span>
      <Radio />
      <strong>{active ? state.tripName : 'Sin viaje en directo'}</strong>
      <p>{active ? state.message : 'Ahora mismo estamos en casa. Activaremos este espacio en nuestra próxima aventura.'}</p>
      {active && <Link href="/familia/directo">Abrir seguimiento ahora <ArrowRight /></Link>}
    </div>
  )
}
