'use client'

// El panel para actualizar el viaje sin Node.js: api/familia.php dice si hay sesión.
import { useEffect, useState } from 'react'
import { EditorLogin } from '@/components/editor-login'
import { LiveEditor } from '@/components/live-editor'
import type { LiveTravelState } from '@/data/live-types'

type Sesion = { estado: LiveTravelState; enlace: string } | 'fuera' | 'mal' | null

export default function UpdateTripPage() {
  const [sesion, setSesion] = useState<Sesion>(null)
  useEffect(() => {
    const fuera = () => setSesion(new URLSearchParams(location.search).has('error') ? 'mal' : 'fuera')
    fetch('/api/editor/state', { cache: 'no-store' })
      .then((respuesta) => (respuesta.ok ? respuesta.json() : Promise.reject(new Error('sin sesión'))))
      .then(({ enlace, ...estado }) => setSesion({ estado, enlace }))
      .catch(fuera)
  }, [])
  if (!sesion) return null
  if (typeof sesion === 'string') return <EditorLogin error={sesion === 'mal'} />
  return <LiveEditor initialState={sesion.estado} parentAccessUrl={sesion.enlace} />
}
