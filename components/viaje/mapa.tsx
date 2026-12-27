'use client'

import '@/app/leaflet-capa.css'
import type { LayerGroup, Map as MapaL, Marker } from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import type { Punto } from '@/src/lib/viaje/tipos'
import type { Vista } from '@/src/lib/viaje/vista'

type Props = { vista: Vista; /** `null`: la ruta entera. */ dia: number | null; marcado?: string; alMarcar: (id: string, x: number, y: number) => void }

/** El mapa del viaje, a oscuras: la ruta entera con sus noches o el recorrido de un día. */
export function Mapa({ vista, dia, marcado, alMarcar }: Props) {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<MapaL | null>(null)
  const capa = useRef<LayerGroup | null>(null)
  const marcas = useRef(new Map<string, Marker>())
  const avisa = useRef(alMarcar)
  const [L, setL] = useState<typeof import('leaflet')>()
  useEffect(() => { avisa.current = alMarcar }, [alMarcar])

  useEffect(() => {
    let fuera = false
    const ojo = new ResizeObserver(() => mapa.current?.invalidateSize({ animate: false }))
    void import('leaflet').then((l) => {
      if (fuera || !caja.current) return
      const m = l.map(caja.current, { scrollWheelZoom: false, zoomControl: false, center: vista.etapas[0].en, zoom: 6 })
      l.control.zoom({ position: 'bottomright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(m)
      l.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18 }).addTo(m)
      capa.current = l.layerGroup().addTo(m)
      mapa.current = m
      ojo.observe(caja.current)
      setL(l)
    })
    return () => { fuera = true; ojo.disconnect(); mapa.current?.remove(); mapa.current = null }
    // El mapa se crea una vez; lo que enseña cambia abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const m = mapa.current, g = capa.current
    if (!L || !m || !g) return
    g.clearLayers()
    marcas.current.clear()
    const jornada = dia === null ? undefined : vista.dias[dia]
    const base = jornada && vista.etapas[jornada.etapa]
    const poner = (id: string, en: Punto, nombre: string, dentro: string | number, clase: string) => {
      const marca = L.marker(en, { title: nombre, alt: nombre, icon: L.divIcon({ className: `vj-marca ${clase}`, html: `<span>${dentro}</span>`, iconSize: [40, 40], iconAnchor: [20, 20] }) }).addTo(g)
      marca.on('click', () => { const r = marca.getElement()?.getBoundingClientRect(); avisa.current(id, r ? r.x + 20 : 0, r ? r.y + 20 : 0) })
      marcas.current.set(id, marca)
    }
    const hilo = (puntos: Punto[], clase: string) => { if (puntos.length > 1) L.polyline(puntos, { className: `vj-hilo ${clase}`, weight: 4, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(g) }
    let ver: Punto[]
    const conSitio = jornada?.bloques.filter((b) => b.en) ?? []
    if (jornada && base) {
      const puntos = conSitio.map((b) => b.en!)
      ver = puntos.length ? puntos : [base.en]
      hilo([base.en, ...puntos], '')
      if (!puntos.some((p) => p.join() === base.en.join())) poner('base', base.en, `Duermes en ${base.nombre}`, '', 'vj-marca-cama')
      conSitio.forEach((b, i) => poner(b.id, b.en!, b.nombre, i + 1, ''))
    } else {
      const paradas = vista.etapas.map((e) => e.en)
      const pista = vista.pista?.en
      ver = [...(pista ? [pista] : []), ...paradas]
      if (pista) hilo([pista, paradas[0]], 'vj-hilo-aire')
      hilo(paradas, '')
      if (pista) poner('pista', pista, `Aeropuerto de ${vista.pista!.nombre}`, '✈', 'vj-marca-pista')
      vista.etapas.forEach((e, i) => poner(e.id, e.en, `${i + 1}. ${e.nombre}`, i + 1, ''))
    }
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const [ancho, alto] = [m.getSize().x, m.getSize().y]
    const opciones = { paddingTopLeft: [Math.min(70, ancho * 0.12), Math.min(100, alto * 0.24)] as [number, number], paddingBottomRight: [Math.min(70, ancho * 0.12), Math.min(70, alto * 0.16)] as [number, number], maxZoom: jornada ? 15 : 11 }
    if (calma) m.fitBounds(L.latLngBounds(ver), { ...opciones, animate: false })
    else m.flyToBounds(L.latLngBounds(ver), { ...opciones, duration: 1.1 })
  }, [L, vista, dia])

  useEffect(() => { for (const [id, m] of marcas.current) { m.getElement()?.classList.toggle('es-esta', id === marcado); m.setZIndexOffset(id === marcado ? 1000 : 0) } }, [marcado, L, vista, dia])

  return <div className="vj-mapa" ref={caja} role="region" aria-label={`Mapa del viaje: ${vista.titulo}`} />
}
