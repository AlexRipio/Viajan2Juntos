'use client'

// La página de Estrasburgo sin Node.js: los datos privados los da api/familia.php a quien tiene acceso.
import { useEffect, useState } from 'react'
import { StrasbourgGuide, type Plan } from '@/components/strasbourg-guide'
import type { Waypoint } from '@/components/strasbourg-map'
import './viaje-capa.css'

type Datos = { plan: Plan; timeline: Waypoint[]; ahora: number }

export default function Strasbourg() {
  const [datos, setDatos] = useState<Datos | null>(null)
  const [aviso, setAviso] = useState('Abriendo el viaje…')
  useEffect(() => {
    fetch('/api/familia/estrasburgo', { cache: 'no-store' })
      .then((respuesta) => (respuesta.ok ? respuesta.json() : Promise.reject(new Error('sin datos'))))
      .then((leidos: Omit<Datos, 'ahora'>) => setDatos({ ...leidos, ahora: Date.now() }))
      .catch(() => setAviso('Ahora mismo no se puede abrir. Prueba en un rato.'))
  }, [])
  if (!datos) return <main className="als-guide"><div className="als-wrap"><p role="status">{aviso}</p></div></main>
  return <StrasbourgGuide plan={datos.plan} timeline={datos.timeline} initialTime={datos.ahora} />
}
