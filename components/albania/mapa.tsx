'use client'

import '@/app/leaflet-capa.css'
import type { Map as Mapa, Marker } from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { puntos } from '@/src/data/albania'

/* Ksamil y Butrint están a 4 km: se apartan un poco para que ninguno tape al otro. */
const separa: Record<string, [number, number]> = { ksamil: [33, 27], butrint: [5, 7] }
const ruta = puntos.filter((p) => !p.extra)

/* Mapa de la semana: los puntos numerados son la ruta; los de letra, lugares para sumar. */
export function MapaAlbania() {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<Mapa | null>(null)
  const marcas = useRef<Record<string, Marker>>({})
  const [elegido, setElegido] = useState('ksamil')
  const punto = puntos.find((p) => p.id === elegido)!

  useEffect(() => {
    let fuera = false
    void import('leaflet').then((L) => {
      if (fuera || !caja.current || mapa.current) return
      const m = L.map(caja.current, { scrollWheelZoom: false })
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 18 }).addTo(m)
      const linea = ruta.map((p) => p.en)
      L.polyline(linea, { color: '#fff', weight: 9, opacity: 0.92, lineCap: 'round', lineJoin: 'round' }).addTo(m)
      L.polyline(linea, { color: '#b04427', weight: 4, lineCap: 'round', lineJoin: 'round', className: 'mapa-trazo' }).addTo(m)
      puntos.forEach((p, n) => {
        marcas.current[p.id] = L.marker(p.en, {
          title: p.nombre,
          keyboard: true,
          icon: L.divIcon({ className: `route-map-div-icon ${p.extra ? 'es-extra' : ''}`, html: `<span>${p.extra ? '+' : n + 1}</span>`, iconAnchor: separa[p.id] ?? [18, 18], iconSize: [36, 36] }),
        }).on('click', () => setElegido(p.id)).addTo(m)
      })
      // Se abre sobre el sur, donde está casi todo: con el aeropuerto dentro, los puntos se pisan.
      m.fitBounds(L.latLngBounds(ruta.slice(1).map((p) => p.en)), { animate: false, padding: [40, 40] })
      mapa.current = m
    })
    return () => {
      fuera = true
      mapa.current?.remove()
      mapa.current = null
    }
  }, [])

  const ir = (id: string) => {
    setElegido(id)
    const { en } = puntos.find((p) => p.id === id)!
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    mapa.current?.flyTo(en, 11, { animate: !calma, duration: 1.4 })
  }

  return (
    <div className="story-map real-story-map mapa-albania">
      <div className="mapa-marco">
        <div className="real-route-map" ref={caja} role="region" aria-label="Mapa interactivo de la ruta por Albania" />
        <div className="mapa-ficha" aria-live="polite">
          <div key={punto.id}>
            <FotoViaje image={punto.foto} loading="lazy" sizes="(max-width: 900px) 92vw, 380px" />
            <div><strong>{punto.nombre}</strong><p>{punto.texto}</p></div>
          </div>
        </div>
      </div>
      <div className="mapa-botones" role="group" aria-label="Lugares del mapa">
        {puntos.map((p, n) => (
          <button type="button" aria-pressed={p.id === elegido} onClick={() => ir(p.id)} key={p.id}>
            <span aria-hidden="true">{p.extra ? '+' : n + 1}</span><strong>{p.nombre}</strong><small>{p.corto}</small>
          </button>
        ))}
      </div>
      <p className="mapa-nota">Las líneas unen los lugares en orden; no siguen la carretera exacta.</p>
    </div>
  )
}
