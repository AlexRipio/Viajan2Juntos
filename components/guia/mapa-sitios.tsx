'use client'

import '@/app/leaflet-capa.css'
import type { Map as Mapa, Marker } from 'leaflet'
import { Maximize2, Minimize2, Scan } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

/** Un sitio con su punto. `id` es el de su ficha en la página. */
export type PuntoSitio = { id: string; nombre: string; numero: number; en: [number, number]; grupo?: string }

type Props = {
  puntos: PuntoSitio[]
  etiqueta: string
  /** Las fichas: cada una lleva el `id` de su punto y el mismo número. */
  children: ReactNode
  clase?: string
}

/** Los de su mismo pueblo o barrio, para acercarse lo que pide esa zona y no el país entero. */
const vecinos = (punto: PuntoSitio, puntos: PuntoSitio[]) => (punto.grupo ? puntos.filter(({ grupo }) => grupo === punto.grupo) : puntos)

/** En un barrio se acerca hasta la calle; en una comarca se queda donde se reconoce la costa o el valle. */
const acercar = (puntos: PuntoSitio[]) => {
  const lados = [0, 1].map((i) => Math.max(...puntos.map(({ en }) => en[i])) - Math.min(...puntos.map(({ en }) => en[i])))
  const grados = Math.max(...lados)
  return grados < 0.06 ? 15 : grados < 0.3 ? 13 : 11
}

const calma = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const esMovil = () => window.matchMedia('(max-width: 760px)').matches

/**
 * Fichas y mapa que van juntos: al leer una ficha, el mapa viaja a su punto; al tocar un punto, la página va a su ficha.
 * El mapa no se pide hasta que está cerca de verse, y las fichas están en el HTML aunque el mapa no cargue.
 */
export function MapaSitios({ puntos, etiqueta, children, clase = '' }: Props) {
  const raiz = useRef<HTMLDivElement>(null)
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<Mapa | null>(null)
  const marcas = useRef<Record<string, Marker>>({})
  const [activo, setActivo] = useState('')
  const [grande, setGrande] = useState(false)
  const [listo, setListo] = useState(false)
  /** Hasta cuándo manda quien ha tocado algo, y no la lectura. */
  const tocado = useRef(0)
  const grupos = [...new Set(puntos.flatMap(({ grupo }) => grupo ?? []))]

  const encuadrar = useCallback((cuales: PuntoSitio[], anima = true) => {
    const m = mapa.current
    if (!m || !cuales.length) return
    m.fitBounds(cuales.map(({ en }) => en), { animate: anima && !calma(), paddingTopLeft: [30, 54], paddingBottomRight: [30, 30], maxZoom: cuales.length > 1 ? 16 : 14 })
  }, [])

  const volar = useCallback((id: string) => {
    const punto = puntos.find((p) => p.id === id)
    const m = mapa.current
    if (!punto || !m) return
    const zoom = Math.max(m.getZoom(), acercar(vecinos(punto, puntos)))
    if (calma()) m.setView(punto.en, zoom, { animate: false })
    else m.flyTo(punto.en, zoom, { duration: 0.9 })
  }, [puntos])

  const irAFicha = useCallback((id: string) => {
    const ficha = document.getElementById(id)
    if (!ficha) return
    tocado.current = Date.now() + 1200
    setActivo(id)
    const margen = parseFloat(getComputedStyle(ficha).scrollMarginTop) || 0
    window.scrollTo({ top: window.scrollY + ficha.getBoundingClientRect().top - margen, behavior: calma() ? 'instant' : 'smooth' })
    ficha.focus({ preventScroll: true })
  }, [])

  // El mapa, cuando falta poco para verlo. En una pantalla cerrada del móvil no llega a pedirse.
  useEffect(() => {
    let fuera = false
    let medida: ResizeObserver | undefined
    const vigia = new IntersectionObserver((avisos) => {
      if (!avisos.some(({ isIntersecting }) => isIntersecting)) return
      vigia.disconnect()
      void import('leaflet').then((L) => {
        if (fuera || !caja.current || mapa.current) return
        const m = L.map(caja.current, { scrollWheelZoom: false, zoomControl: false })
        L.control.zoom({ zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(m)
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>', maxZoom: 19 }).addTo(m)
        // Primero el encuadre: sin él, Leaflet aún no ha creado los puntos y no se les puede poner nombre.
        mapa.current = m
        encuadrar(puntos, false)
        puntos.forEach((p) => {
          marcas.current[p.id] = L.marker(p.en, {
            keyboard: true,
            riseOnHover: true,
            icon: L.divIcon({ className: 'pin-sitio', html: `<span><b>${p.numero}</b></span>`, iconSize: [38, 46], iconAnchor: [19, 45], tooltipAnchor: [0, -42] }),
          }).bindTooltip(p.nombre, { direction: 'top', className: 'pin-nombre' }).on('click', () => irAFicha(p.id)).addTo(m)
          marcas.current[p.id].getElement()?.setAttribute('aria-label', `${p.numero}. ${p.nombre}: ir a su ficha`)
        })
        m.attributionControl.setPrefix(false)
        medida = new ResizeObserver(() => m.invalidateSize({ animate: false }))
        medida.observe(caja.current)
        setListo(true)
      })
    }, { rootMargin: '500px 0px' })
    if (caja.current) vigia.observe(caja.current)
    return () => {
      fuera = true
      vigia.disconnect()
      medida?.disconnect()
      mapa.current?.remove()
      mapa.current = null
      marcas.current = {}
    }
  }, [puntos, encuadrar, irAFicha])

  // Qué ficha se está leyendo.
  useEffect(() => {
    let marco = 0
    let espera = 0
    let ultima = ''
    const mirar = () => {
      marco = 0
      if (!raiz.current || Date.now() < tocado.current) return
      const caja = raiz.current.getBoundingClientRect()
      if (!caja.height || caja.bottom < 0 || caja.top > window.innerHeight) return
      const fijo = raiz.current.querySelector('.sitios-mapa')?.getBoundingClientRect()
      if (!fijo) return
      const linea = esMovil() ? fijo.bottom + 110 : window.innerHeight * 0.4
      const leida = puntos.findLast(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= linea)
      if (!leida || leida.id === ultima) return
      // Al llegar a la sección se ve el plano entero: solo se vuela al pasar a otra ficha.
      const primera = !ultima && leida === puntos[0]
      ultima = leida.id
      setActivo(leida.id)
      window.clearTimeout(espera)
      if (!primera) espera = window.setTimeout(() => volar(leida.id), 160)
    }
    const alMoverse = () => { marco ||= requestAnimationFrame(mirar) }
    window.addEventListener('scroll', alMoverse, { passive: true })
    return () => { cancelAnimationFrame(marco); window.clearTimeout(espera); window.removeEventListener('scroll', alMoverse) }
  }, [puntos, volar])

  useEffect(() => {
    for (const { id } of puntos) {
      const es = id === activo
      document.getElementById(id)?.toggleAttribute('data-activa', es)
      marcas.current[id]?.getElement()?.classList.toggle('es-activo', es)
      marcas.current[id]?.setZIndexOffset(es ? 1000 : 0)
    }
  }, [activo, listo, puntos])

  // Si se entra directo a una ficha, el mapa llega después: se abre ya en su punto.
  const alAbrir = useRef('')
  alAbrir.current = activo
  useEffect(() => {
    const punto = listo && alAbrir.current !== puntos[0]?.id && puntos.find(({ id }) => id === alAbrir.current)
    if (punto) mapa.current?.setView(punto.en, acercar(vecinos(punto, puntos)), { animate: false })
  }, [listo, puntos])

  // Los botones «Verlo en el mapa» de las fichas.
  const alTocar = (evento: React.MouseEvent) => {
    const boton = (evento.target as Element).closest<HTMLElement>('[data-centrar]')
    if (!boton) return
    tocado.current = Date.now() + 1200
    setActivo(boton.dataset.centrar!)
    volar(boton.dataset.centrar!)
  }

  return (
    <div className={`sitios ${clase}`} ref={raiz} onClick={alTocar}>
      {puntos.length > 0 && <div className="sitios-mapa" data-grande={grande || undefined}>
        {grupos.length > 1 && (
          <div className="sitios-zonas" role="group" aria-label="Encuadrar una zona en el mapa">
            {grupos.map((g) => (
              <button type="button" key={g} onClick={() => {
                const suyos = puntos.filter(({ grupo }) => grupo === g)
                irAFicha(suyos[0].id)
                encuadrar(suyos)
              }} aria-pressed={puntos.find(({ id }) => id === activo)?.grupo === g}>{g}</button>
            ))}
          </div>
        )}
        <div className="sitios-lienzo">
          <div className="sitios-plano" ref={caja} role="region" aria-label={etiqueta} />
          <div className="sitios-mandos">
            <button type="button" onClick={() => encuadrar(puntos)}><Scan aria-hidden="true" /> <span>Ver todos</span></button>
            <button type="button" className="sitios-ampliar" onClick={() => setGrande(!grande)}>{grande ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />} <span>{grande ? 'Reducir mapa' : 'Ampliar mapa'}</span></button>
          </div>
        </div>
      </div>}
      <div className="sitios-fichas">{children}</div>
    </div>
  )
}
