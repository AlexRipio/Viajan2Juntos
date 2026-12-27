'use client'

import '@/app/leaflet-capa.css'
import type { Map as Mapa, Marker } from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import type { TripImage } from '@/src/data/images'

export type PuntoRuta = { id: string; nombre: string; corto: string; en: [number, number]; texto: string; extra?: true; foto?: TripImage }

type Props = {
  puntos: PuntoRuta[]
  destino: string
  inicial?: string
  /** Lugares que abren el mapa; si no se dicen, toda la ruta. */
  encuadre?: string[]
  /** Ancla de las marcas que se pisan con otra. */
  separa?: Record<string, [number, number]>
  nota?: string
}

const nada = {}

/* Mapa de una guía: los puntos numerados son la ruta; los que llevan un más, lugares para sumar. */
export function MapaRuta({ puntos, destino, inicial = puntos[0].id, encuadre, separa = nada, nota = 'Las líneas unen los lugares en orden; no siguen la carretera exacta.' }: Props) {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<Mapa | null>(null)
  const marcas = useRef<Record<string, Marker>>({})
  const [elegido, setElegido] = useState(inicial)
  const punto = puntos.find((p) => p.id === elegido)!

  useEffect(() => {
    let fuera = false
    let ojo: ResizeObserver | undefined
    void import('leaflet').then((L) => {
      if (fuera || !caja.current || mapa.current) return
      const m = L.map(caja.current, { scrollWheelZoom: false })
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 18 }).addTo(m)
      const linea = puntos.filter((p) => !p.extra).map((p) => p.en)
      L.polyline(linea, { color: '#fff', weight: 9, opacity: 0.92, lineCap: 'round', lineJoin: 'round' }).addTo(m)
      L.polyline(linea, { color: '#b04427', weight: 4, lineCap: 'round', lineJoin: 'round', className: 'mapa-trazo' }).addTo(m)
      puntos.forEach((p, n) => {
        marcas.current[p.id] = L.marker(p.en, {
          title: p.nombre,
          keyboard: true,
          icon: L.divIcon({ className: `route-map-div-icon ${p.extra ? 'es-extra' : ''}`, html: `<span>${p.extra ? '+' : n + 1}</span>`, iconAnchor: separa[p.id] ?? [18, 18], iconSize: [36, 36] }),
        }).on('click', () => setElegido(p.id)).addTo(m)
      })
      const dentro = encuadre ? puntos.filter((p) => encuadre.includes(p.id)).map((p) => p.en) : linea
      const encuadrar = () => m.fitBounds(L.latLngBounds(dentro), { animate: false, padding: [40, 40] })
      encuadrar()
      mapa.current = m
      // Dentro de una sección plegada nace sin tamaño: se encuadra al abrirla.
      let ancho = caja.current.clientWidth
      ojo = new ResizeObserver(([{ contentRect }]) => {
        if (!ancho && contentRect.width) { m.invalidateSize({ animate: false }); encuadrar() }
        ancho = contentRect.width
      })
      ojo.observe(caja.current)
    })
    return () => {
      fuera = true
      ojo?.disconnect()
      mapa.current?.remove()
      mapa.current = null
    }
  }, [puntos, encuadre, separa])

  const ir = (id: string) => {
    setElegido(id)
    const { en } = puntos.find((p) => p.id === id)!
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    mapa.current?.flyTo(en, Math.max(mapa.current.getZoom(), 11), { animate: !calma, duration: 1.4 })
  }

  return (
    <div className="story-map real-story-map mapa-ruta">
      <div className="mapa-marco">
        <div className="real-route-map" ref={caja} role="region" aria-label={`Mapa interactivo de la ruta: ${destino}`} />
        <div className="mapa-ficha" aria-live="polite">
          <div key={punto.id}>
            {punto.foto && <FotoViaje image={punto.foto} loading="lazy" sizes="(max-width: 900px) 92vw, 380px" />}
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
      <p className="mapa-nota">{nota}</p>
    </div>
  )
}
