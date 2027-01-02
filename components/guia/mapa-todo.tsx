'use client'

import '@/app/leaflet-capa.css'
import type { LayerGroup, Map as Mapa, Marker } from 'leaflet'
import { ArrowRight, Clock3, Landmark, MapPin, Utensils, Wallet } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import type { TripImage } from '@/src/data/images'

export type PuntoTodo = { id: string; tipo: 'ver' | 'comer'; nombre: string; zona: string; en: [number, number]; texto: string; precio?: string; horario?: string; foto?: TripImage }

const filtros = [
  { id: 'todo', nombre: 'Todo', icono: MapPin },
  { id: 'ver', nombre: 'Qué ver', icono: Landmark },
  { id: 'comer', nombre: 'Restaurantes', icono: Utensils },
] as const

const dibujo = {
  ver: '<path d="M4 10 12 4l8 6M6 10v8M10 10v8M14 10v8M18 10v8M4 20h16"/>',
  comer: '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 1-3 4-3 7h3m0-7v18"/>',
}

/** Todos los sitios de la guía en un mapa, con filtro. Al tocar uno sale su resumen y el enlace a su ficha. `ruta` une las paradas cuando la guía es de un país y no de una ciudad. */
export function MapaTodo({ puntos, destino, ruta }: { puntos: PuntoTodo[]; destino: string; ruta?: [number, number][] }) {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<Mapa | null>(null)
  const capa = useRef<LayerGroup | null>(null)
  const marcas = useRef<Record<string, Marker>>({})
  const [filtro, setFiltro] = useState<(typeof filtros)[number]['id']>('todo')
  const [elegido, setElegido] = useState(puntos[0]?.id)
  const [listo, setListo] = useState(false)
  const punto = puntos.find(({ id }) => id === elegido)
  const conFiltro = new Set(puntos.map(({ tipo }) => tipo)).size > 1

  useEffect(() => {
    let fuera = false
    let medida: ResizeObserver | undefined
    const vigia = new IntersectionObserver((avisos) => {
      if (!avisos.some(({ isIntersecting }) => isIntersecting)) return
      vigia.disconnect()
      void import('leaflet').then((L) => {
        if (fuera || !caja.current || mapa.current) return
        const m = L.map(caja.current, { scrollWheelZoom: false })
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>', maxZoom: 19 }).addTo(m)
        capa.current = L.layerGroup().addTo(m)
        for (const p of puntos) {
          marcas.current[p.id] = L.marker(p.en, {
            keyboard: true, riseOnHover: true,
            icon: L.divIcon({ className: `pin-sitio pin-chico pin-${p.tipo}`, html: `<span><svg viewBox="0 0 24 24" aria-hidden="true">${dibujo[p.tipo]}</svg></span>`, iconSize: [32, 39], iconAnchor: [16, 38], tooltipAnchor: [0, -36] }),
          }).bindTooltip(p.nombre, { direction: 'top', className: 'pin-nombre' }).on('click', () => setElegido(p.id))
        }
        mapa.current = m
        // Lo que queda lejos de la ciudad no manda en el primer encuadre: se llega alejando.
        m.attributionControl.setPrefix(false)
        const cerca = puntos.filter(({ en }) => m.distance(en, puntos[0].en) < 6000).map(({ en }) => en)
        const todos = ruta ?? puntos.map(({ en }) => en)
        if (ruta) {
          L.polyline(ruta, { color: '#fff', weight: 8, opacity: 0.9 }).addTo(m)
          L.polyline(ruta, { className: 'mapa-todo-ruta', weight: 3, dashArray: '2 8', lineCap: 'round' }).addTo(m)
        }
        m.fitBounds(!ruta && cerca.length * 2 > puntos.length ? cerca : todos, { animate: false, paddingTopLeft: [24, 44], paddingBottomRight: [24, 24] })
        medida = new ResizeObserver(() => m.invalidateSize({ animate: false }))
        medida.observe(caja.current)
        setListo(true)
      })
    }, { rootMargin: '500px 0px' })
    if (caja.current) vigia.observe(caja.current)
    return () => { fuera = true; vigia.disconnect(); medida?.disconnect(); mapa.current?.remove(); mapa.current = null; marcas.current = {} }
  }, [puntos, ruta])

  useEffect(() => {
    if (!listo) return
    for (const p of puntos) {
      const marca = marcas.current[p.id]
      if (filtro === 'todo' || filtro === p.tipo) marca.addTo(capa.current!)
      else marca.remove()
      const pin = marca.getElement()
      pin?.setAttribute('aria-label', `${p.nombre}, ${p.tipo === 'ver' ? 'qué ver' : 'restaurante'}`)
      pin?.classList.toggle('es-activo', p.id === elegido)
      marca.setZIndexOffset(p.id === elegido ? 1000 : 0)
    }
  }, [listo, filtro, elegido, puntos])

  const filtrar = (id: typeof filtro) => {
    setFiltro(id)
    const primero = puntos.find((p) => id === 'todo' || p.tipo === id)
    if (punto && id !== 'todo' && punto.tipo !== id && primero) setElegido(primero.id)
  }

  return (
    <div className="mapa-todo">
      {conFiltro && <div className="sitios-zonas" role="group" aria-label="Qué enseñar en el mapa">
        {filtros.map(({ id, nombre, icono: Icono }) => (
          <button type="button" key={id} aria-pressed={filtro === id} onClick={() => filtrar(id)}>
            <Icono aria-hidden="true" /> {nombre} <small>{id === 'todo' ? puntos.length : puntos.filter(({ tipo }) => tipo === id).length}</small>
          </button>
        ))}
      </div>}
      <div className="mapa-todo-marco">
        <div className="sitios-plano" ref={caja} role="region" aria-label={`Mapa con todos los sitios de ${destino}`} />
        <div className="mapa-todo-ficha" aria-live="polite">
          {punto && (
            <article key={punto.id}>
              {punto.foto && <FotoViaje image={punto.foto} loading="lazy" sizes="(max-width: 900px) 92vw, 380px" />}
              <div>
                <h3>{punto.nombre}</h3>
                <small>{punto.zona}</small>
                <p>{punto.texto}</p>
                {punto.precio && <p className="mapa-todo-dato"><Wallet aria-hidden="true" /><span className="solo-lectores">Precio: </span>{punto.precio}</p>}
                {punto.horario && <p className="mapa-todo-dato"><Clock3 aria-hidden="true" /><span className="solo-lectores">Horario: </span>{punto.horario}</p>}
                <a href={`#${punto.id}`}>Ver su ficha <ArrowRight aria-hidden="true" /></a>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  )
}
