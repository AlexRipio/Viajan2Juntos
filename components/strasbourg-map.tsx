'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, LocateFixed, MapPin } from 'lucide-react'
import { RouteCanvas } from './strasbourg-route-canvas'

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
  const distinct = timeline.map((p,i) => ({p,i})).filter(({p,i}) => !i || timeline[i-1][1] !== p[1])
  const active = distinct.reduce((last, item, i) => item.i <= (selection === 'now' ? index : Number(selection)) ? i : last, 0)
  const upcoming = timeline.slice(index+1).find(p=>p[1] !== timeline[index][1])
  const home = selection === 'now'
  return <section id="mapa" className="als-tracker">
    <div className="als-tracker-copy"><h2><MapPin aria-hidden="true"/>{home?'Dónde estamos ahora':'Explorar una etapa'}</h2>
    <small>Simulación del itinerario · hora local</small>
    <h3 key={title}>{title}</h3>
    <p>{!home ? new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Paris',weekday:'long',day:'numeric',month:'long'}).format(current[0]) :
      now < timeline[0][0] ? 'Salida prevista a las '+clock.format(timeline[0][0]) : !next ? 'Fin del recorrido previsto' : uncertain ? 'Horario del traslado pendiente de confirmar' :
      upcoming ? 'Próxima parada: '+upcoming[1]+' · '+clock.format(upcoming[0]) : 'Última etapa del recorrido'}</p>
    <div className="als-controls"><button disabled={active===0} aria-label="Etapa anterior" onClick={()=>setSelection(String(distinct[active-1].i))}><ChevronLeft/></button>
      <select aria-label="Elegir una etapa" value={home?'now':selection} onChange={e=>setSelection(e.target.value)}><option value="now">Seguir el viaje ahora</option>{distinct.map(({p,i})=><option key={i} value={i}>{new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Paris',day:'numeric',month:'short'}).format(p[0])} · {p[1]}</option>)}</select>
      <button disabled={active===distinct.length-1} aria-label="Etapa siguiente" onClick={()=>setSelection(String(distinct[active+1].i))}><ChevronRight/></button></div>
    {!home && <button className="als-return" onClick={()=>setSelection('now')}><LocateFixed/> Volver a ahora</button>}</div>
    <RouteCanvas timeline={timeline} lat={y} lon={x} viewKey={selection + ':' + current[1]} moving={Boolean(moving)} />
  </section>
}
