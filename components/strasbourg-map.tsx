'use client'

import { useEffect, useState } from 'react'
import type { LiveTravelState } from '@/data/live-types'

const stops = [
  ['Toulouse', 43.6045, 1.444], ['Estrasburgo', 48.583, 7.748],
  ['Bernardswiller', 48.452, 7.483], ['Colmar', 48.079, 7.358],
  ['Endingen', 48.142, 7.703], ['Friburgo', 47.996, 7.85],
  ['Schwanau', 48.354, 7.763], ['Europa-Park', 48.268, 7.721],
  ['Colomiers', 43.612, 1.337],
] as const

export function StrasbourgMap() {
  const [stop, setStop] = useState(1)
  const [position, setPosition] = useState<LiveTravelState | null>(null)
  const [now, setNow] = useState(0)
  const [failed, setFailed] = useState(false)
  const [mode, setMode] = useState<'route' | 'live'>('route')
  useEffect(() => {
    const controller = new AbortController()
    async function refresh() {
      try {
        const r = await fetch('/api/familia/state', {cache: 'no-store', signal: controller.signal})
        if (!r.ok) throw Error()
        const state: LiveTravelState = await r.json()
        setPosition(state); setFailed(false)
      } catch { if (!controller.signal.aborted) setFailed(true) }
      if (!controller.signal.aborted) setNow(Date.now())
    }
    void refresh()
    const poll = window.setInterval(refresh, 30000)
    return () => { controller.abort(); window.clearInterval(poll) }
  }, [])
  const live = position?.active && position.tripSlug === 'estrasburgo-2026' && position.latitude != null && position.longitude != null && position.locationExpiresAt && Date.parse(position.locationExpiresAt) > now
  const [label, lat, lon] = stops[stop]
  const y = mode === 'live' && live ? position.latitude! : lat
  const x = mode === 'live' && live ? position.longitude! : lon
  return <section id="mapa" className="als-map"><h2>Mapa del viaje</h2>
    <label>Ver en el mapa <select value={mode === 'live' ? 'live' : stop} onChange={event => {
      if (event.target.value === 'live') setMode('live')
      else { setMode('route'); setStop(Number(event.target.value)) }
    }}><option value="live">Ubicación compartida</option>{stops.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select></label>
    {mode === 'live' && (!live || failed) ? <p role="status">{failed ? 'No se ha podido consultar la ubicación.' : 'Todavía no hay una ubicación compartida vigente para este viaje.'}</p> :
      <iframe loading="lazy" referrerPolicy="no-referrer" title={mode === 'live' ? 'Última ubicación compartida' : 'Etapa prevista: ' + label} src={'https://www.openstreetmap.org/export/embed.html?bbox='+[x-.04,y-.025,x+.04,y+.025].join(',')+'&layer=mapnik&marker='+y+','+x}/>}
    <p>{mode === 'route' ? 'El marcador indica la parada prevista.' : 'El mapa consulta cada 30 segundos la última posición que hayamos compartido.'}</p>
  </section>
}
