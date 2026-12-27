'use client'

import { geoInterpolate } from 'd3-geo'
import { useEffect, useRef } from 'react'

/** [latitud, longitud] */
export type Sitio = [number, number]
type Props = {
  desde: Sitio
  hasta?: Sitio
  /** Código numérico ISO del país que se enciende. */
  pais?: number
  /** Al tocar tierra: el país del punto más cercano. */
  alTocar?: (pais: number) => void
  /** Al llegar al destino se para, para dejarle el sitio a la nube. */
  quieto?: boolean
}

const RAD = Math.PI / 180
const vector = ([lat, lon]: Sitio) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)] as const
const corto = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180

/** El mundo, hecho de puntos de luz. Gira despacio, se arrastra y se toca; con destino, vuela hasta él y traza el vuelo. */
export function Globo({ desde, hasta, pais, alTocar, quieto = false }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const vivo = useRef({ desde, hasta, pais, alTocar, quieto, cambio: 0 })
  const pide = useRef(() => {})

  useEffect(() => {
    const v = vivo.current
    if (v.hasta?.join() !== hasta?.join() || v.desde.join() !== desde.join()) v.cambio = performance.now()
    Object.assign(v, { desde, hasta, pais, alTocar, quieto })
    pide.current()
  }, [desde, hasta, pais, alTocar, quieto])

  useEffect(() => {
    const el = lienzo.current!
    const c = el.getContext('2d')
    if (!c) return
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)')
    let puntos = new Float32Array(0), ids = new Uint16Array(0)
    let fuera = false, visible = true, marco = 0, ancho = 0, alto = 0, dpr = 1, previo = 0
    let lat = 24, lon = -10, metaLat = 24, metaLon: number | null = null
    let dedo: { x: number; y: number; lat: number; lon: number; movido: boolean } | null = null
    let luz = '#ffd9a8', fondo = '#2b120c'

    fetch('/planifica/globo.json').then((r) => r.json()).then((lista: number[]) => {
      const n = lista.length / 3
      puntos = new Float32Array(n * 3); ids = new Uint16Array(n)
      for (let i = 0; i < n; i++) { puntos.set(vector([lista[i * 3], lista[i * 3 + 1]]), i * 3); ids[i] = lista[i * 3 + 2] }
      pide.current()
    }).catch(() => {})

    const radio = () => Math.min(ancho, alto) / 2 * 0.94
    const giro = () => ({ sa: Math.sin(lat * RAD), ca: Math.cos(lat * RAD), so: Math.sin(lon * RAD), co: Math.cos(lon * RAD) })
    /** Pasa un vector del mundo a la pantalla; z > 0 mira hacia nosotros. */
    const poner = (x: number, y: number, z: number, g: ReturnType<typeof giro>, r: number) => {
      const x1 = x * g.co - z * g.so, z1 = x * g.so + z * g.co
      return [ancho / 2 + x1 * r, alto / 2 - (y * g.ca - z1 * g.sa) * r, y * g.sa + z1 * g.ca] as const
    }

    const parado = (t: number) => vivo.current.quieto && !!vivo.current.hasta && t - vivo.current.cambio > 2400
    const pinta = (t: number) => {
      marco = 0
      const dt = Math.min(60, t - previo); previo = t
      const { desde, hasta, pais, cambio } = vivo.current
      if (!dedo) {
        if (hasta) {
          const medio = geoInterpolate([desde[1], desde[0]], [hasta[1], hasta[0]])(ancho < 700 ? 0.86 : 0.62)
          metaLat = Math.max(-38, Math.min(48, medio[1])); metaLon = medio[0]
        } else { metaLat = 24; metaLon = null }
        const k = calma.matches ? 1 : 1 - Math.exp(-dt / 260)
        lat += (metaLat - lat) * k
        if (metaLon !== null) lon += corto(metaLon - lon) * k
        else if (!calma.matches) lon += dt * 0.0045
      }
      const r = radio(), g = giro()
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, ancho, alto)
      const halo = c.createRadialGradient(ancho / 2, alto / 2, r * 0.2, ancho / 2, alto / 2, r)
      halo.addColorStop(0, `color-mix(in oklab, ${fondo} 70%, transparent)`); halo.addColorStop(1, `color-mix(in oklab, ${luz} 16%, ${fondo})`)
      c.fillStyle = halo
      c.beginPath(); c.arc(ancho / 2, alto / 2, r, 0, 7); c.fill()
      c.strokeStyle = luz; c.globalAlpha = 0.6; c.lineWidth = 1.5; c.stroke()

      const lado = Math.max(1.5, r / 150)
      c.fillStyle = luz
      for (let i = 0; i < ids.length; i++) {
        const [x, y, z] = poner(puntos[i * 3], puntos[i * 3 + 1], puntos[i * 3 + 2], g, r)
        if (z <= 0.02) continue
        const suyo = pais !== undefined && ids[i] === pais
        c.globalAlpha = suyo ? 1 : 0.24 + z * 0.5
        const s = suyo ? lado * 1.9 : lado * (0.7 + z * 0.5)
        c.fillRect(x - s / 2, y - s / 2, s, s)
      }

      const marca = (s: Sitio, grande: boolean) => {
        const [x, y, z] = poner(...vector(s), g, r)
        if (z < 0) return
        c.globalAlpha = 1; c.fillStyle = '#fff'
        c.beginPath(); c.arc(x, y, grande ? 5.5 : 4, 0, 7); c.fill()
        if (!grande) return
        const onda = calma.matches || parado(t) ? 0.4 : (t / 1500) % 1
        c.globalAlpha = 1 - onda; c.strokeStyle = luz; c.lineWidth = 2
        c.beginPath(); c.arc(x, y, 7 + onda * 24, 0, 7); c.stroke()
      }
      if (hasta) {
        const paso = geoInterpolate([desde[1], desde[0]], [hasta[1], hasta[0]])
        const hecho = calma.matches ? 1 : Math.min(1, Math.max(0, (t - cambio - 250) / 1300))
        const hastaDonde = 1 - (1 - hecho) ** 3
        c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineCap = 'round'; c.globalAlpha = 0.95
        c.beginPath()
        let pluma = false, punta: readonly [number, number, number] | null = null
        for (let i = 0; i <= 64; i++) {
          const k = (i / 64) * hastaDonde
          const [lo, la] = paso(k)
          const [a, b, d] = vector([la, lo]), alza = 1 + Math.sin(Math.PI * k) * 0.12
          const p = poner(a * alza, b * alza, d * alza, g, r)
          if (p[2] > -0.05) { if (pluma) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); pluma = true; punta = p } else pluma = false
        }
        c.stroke()
        marca(desde, false)
        if (hecho < 1 && punta) { c.fillStyle = '#fff'; c.globalAlpha = 1; c.beginPath(); c.arc(punta[0], punta[1], 4.5, 0, 7); c.fill() } else marca(hasta, true)
      }
      c.globalAlpha = 1
      const llego = parado(t) && !dedo
      if (visible && !document.hidden && !calma.matches && !llego) marco = requestAnimationFrame(pinta)
    }
    pide.current = () => {
      const estilo = getComputedStyle(el)
      luz = estilo.getPropertyValue('color') || luz
      fondo = estilo.getPropertyValue('--hueco') || fondo
      if (!marco && !fuera) marco = requestAnimationFrame(pinta)
    }

    const talla = new ResizeObserver(([{ contentRect }]) => {
      ancho = contentRect.width; alto = contentRect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(ancho * dpr); el.height = Math.round(alto * dpr)
      pide.current()
    })
    talla.observe(el)
    const vigia = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pide.current() })
    vigia.observe(el)
    const vuelve = () => { if (!document.hidden) pide.current() }
    document.addEventListener('visibilitychange', vuelve)
    // El color cambia con el destino mediante una transición: al acabar se vuelve a leer.
    el.addEventListener('transitionend', pide.current)

    const baja = (e: PointerEvent) => { dedo = { x: e.clientX, y: e.clientY, lat, lon, movido: false }; el.setPointerCapture(e.pointerId) }
    const mueve = (e: PointerEvent) => {
      if (!dedo) return
      const [dx, dy] = [e.clientX - dedo.x, e.clientY - dedo.y]
      if (Math.hypot(dx, dy) > 6) dedo.movido = true
      if (!dedo.movido) return
      lon = dedo.lon - (dx / radio()) * 57; lat = Math.max(-70, Math.min(70, dedo.lat + (dy / radio()) * 57))
      pide.current()
    }
    const suelta = (e: PointerEvent) => {
      const d = dedo; dedo = null
      if (vivo.current.quieto) { vivo.current.cambio = performance.now() - 1600; pide.current() }
      if (!d || d.movido || !vivo.current.alTocar) return
      const caja = el.getBoundingClientRect(), g = giro(), r = radio()
      let cerca = 22, cual = 0
      for (let i = 0; i < ids.length; i++) {
        const [x, y, z] = poner(puntos[i * 3], puntos[i * 3 + 1], puntos[i * 3 + 2], g, r)
        if (z <= 0) continue
        const dist = Math.hypot(x - (e.clientX - caja.left), y - (e.clientY - caja.top))
        if (dist < cerca) { cerca = dist; cual = ids[i] }
      }
      if (cual) vivo.current.alTocar(cual)
    }
    const cancela = () => { dedo = null }
    el.addEventListener('pointerdown', baja); el.addEventListener('pointermove', mueve)
    el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', cancela)
    return () => {
      fuera = true
      cancelAnimationFrame(marco); talla.disconnect(); vigia.disconnect()
      document.removeEventListener('visibilitychange', vuelve)
      el.removeEventListener('transitionend', pide.current)
      el.removeEventListener('pointerdown', baja); el.removeEventListener('pointermove', mueve)
      el.removeEventListener('pointerup', suelta); el.removeEventListener('pointercancel', cancela)
    }
  }, [])

  return <canvas className="globo" ref={lienzo} aria-hidden="true" />
}
