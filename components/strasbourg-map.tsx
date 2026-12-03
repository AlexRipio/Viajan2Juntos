'use client'

import { useEffect, useState } from 'react'

export type Waypoint = [time: number, name: string, latitude: number, longitude: number]
const clock = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })

export function StrasbourgMap({ timeline, initialTime }: { timeline: Waypoint[]; initialTime: number }) {
  const [now, setNow] = useState(initialTime)
  const [selection, setSelection] = useState('now')
  useEffect(() => {
    const update = () => setNow(Date.now())
    update()
    const timer = window.setInterval(update, 30000)
    document.addEventListener('visibilitychange', update)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', update) }
  }, [])

  if (!timeline.length) return <p id="mapa">El recorrido aún no está disponible.</p>
  const nextIndex = timeline.findIndex(([time]) => time > now)
  const index = nextIndex < 0 ? timeline.length - 1 : Math.max(0, nextIndex - 1)
  const current = timeline[selection === 'now' ? index : Number(selection)]
  const next = selection === 'now' && nextIndex > 0 ? timeline[nextIndex] : undefined
  const moving = next && next[1] !== current[1]
  const uncertain = moving && next[0] - current[0] > 4 * 3600000
  const fraction = moving && !uncertain ? (now - current[0]) / (next[0] - current[0]) : 0
  const y = current[2] + fraction * ((next?.[2] ?? current[2]) - current[2])
  const x = current[3] + fraction * ((next?.[3] ?? current[3]) - current[3])
  const title = moving ? current[1] + ' → ' + next[1] : current[1]
  const span = moving ? Math.max(.08, Math.abs(next[3]-current[3]), Math.abs(next[2]-current[2])) : .04
  const bbox = [x-span,y-span*.65,x+span,y+span*.65].join(',')
  return <section id="mapa" className="als-map"><h2>Por dónde vamos · mapa simulado</h2>
    <p>Estimación según la ruta corta y los horarios previstos. En los traslados, el marcador avanza en línea recta.</p>
    <label>Ver en el mapa <select value={selection} onChange={event => setSelection(event.target.value)}>
      <option value="now">Seguir el viaje ahora</option>
      {timeline.map((point,i) => timeline.findIndex(p => p[1] === point[1]) === i &&
        <option key={i} value={i}>{point[1]}</option>)}
    </select></label>
    <h3>{title}</h3>
    <p>{selection !== 'now' ? 'Parada del itinerario' : now < timeline[0][0] ? 'Salida prevista · ' + clock.format(timeline[0][0]) :
      !next ? 'Fin del itinerario previsto' : uncertain ? 'Horario del traslado pendiente. El marcador indica el punto de partida.' :
      (moving ? 'Llegada orientativa' : 'Siguiente cambio previsto') + ' · ' + clock.format(next[0]) + ' (hora local)'}</p>
    <iframe loading="lazy" referrerPolicy="no-referrer" title={'Mapa simulado: ' + title}
      src={'https://www.openstreetmap.org/export/embed.html?bbox='+bbox+'&layer=mapnik&marker='+y+','+x}/>
  </section>
}
