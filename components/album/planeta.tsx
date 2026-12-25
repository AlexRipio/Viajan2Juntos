'use client'

import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { trips } from '@/data/site'
import { destinos } from '@/components/mundo/destinos'
import type { Mundo } from '@/components/mundo/mundo'
import { BotonRevista } from '@/components/revista/boton-revista'
import { colorDe } from './colores'
import { Dibujo } from './dibujos'
import { useIntro } from './intro'

const n = destinos.length
const vuelta = (v: number) => ((v % n) + n) % n
const viajes = destinos.map((d) => trips.find((t) => t.slug === d.slug)!)
const ESPERA = 11000 // da tiempo a ver qué hacen los animales

/* Un planeta de verdad: las costas son reales y cada destino vive en su sitio.
   Los textos y botones son HTML normal; el lienzo solo pone la imagen. */
export function Planeta({ children }: { children: ReactNode }) {
  const [actual, setActual] = useState(0)
  const [andando, setAndando] = useState(true)
  const [listo, setListo] = useState(false)
  const [plano, setPlano] = useState(false)
  const seccion = useRef<HTMLElement>(null)
  const escena = useRef<HTMLDivElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const mundo = useRef<Mundo | null>(null)
  const viaje = useRef<{ de: number; a: number; t0: number; dura: number } | null>(null)
  const meta = useRef(0)
  const quieto = useRef(false)
  const pide = useRef(() => {})
  const dedo = useRef<{ x: number; y: number; pos: number; v: number; ux: number; ut: number; movido: boolean } | null>(null)

  const irA = useCallback((a: number, dura?: number) => {
    const m = mundo.current
    meta.current = a
    setActual(vuelta(Math.round(a)))
    if (!m) return
    if (m.quieto) m.pos = a
    else viaje.current = { de: m.pos, a, t0: performance.now(), dura: dura ?? 2300 }
    pide.current()
  }, [])

  useEffect(() => {
    const seccionEl = seccion.current, escenaEl = escena.current, lienzoEl = lienzo.current
    if (!seccionEl || !escenaEl || !lienzoEl) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) setAndando(false)
    let vivo = true, visible = true, marco = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), lentos = 0, previo = 0, sitio = 0
    const mide = () => {
      const m = mundo.current; if (!m) return
      const s = seccionEl.getBoundingClientRect(), e = escenaEl.getBoundingClientRect()
      const estrecho = s.width < 700, figura = estrecho ? 1.12 : 1
      const escala = Math.min(estrecho ? s.width * .92 : s.width * .5, 660, (e.height - 40) / (estrecho ? .9 : .74))
      m.coloca({ ancho: s.width, alto: s.height, dpr, x: s.width / 2, y: e.top - s.top + escala * .42 * figura, escala, figura })
    }
    const pinta = (t: number) => {
      marco = 0
      const m = mundo.current; if (!m || !vivo) return
      const v = viaje.current
      if (v) {
        const k = Math.min(1, (t - v.t0) / v.dura), s = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2
        m.pos = v.de + (v.a - v.de) * Math.max(0, s)
        if (k >= 1) viaje.current = null
      }
      m.pinta(t)
      // Si el móvil no llega, menos resolución antes que tirones.
      const dt = t - previo; previo = t
      if (dt > 24 && dt < 200) lentos++; else if (lentos) lentos -= .5
      if (lentos > 40 && dpr > 1) { dpr = Math.max(1, dpr - .35); lentos = 0; mide(); m.pinta(t) /* cambiar de tamaño borra el lienzo */ }
      if (visible && !document.hidden && !m.quieto) marco = requestAnimationFrame(pinta)
    }
    pide.current = () => { if (!marco) marco = requestAnimationFrame(pinta) }

    const arranca = async () => {
      try {
        const { Mundo } = await import('@/components/mundo/mundo')
        if (!vivo) return
        const m = new Mundo(lienzoEl, () => pide.current())
        m.quieto = reduce.matches
        m.pos = sitio
        mundo.current = m
        mide(); pide.current()
        await m.carga('/album/planeta/tierra.bin')
        if (vivo) setListo(true)
      } catch { if (vivo) setPlano(true) /* Sin WebGL queda el planeta plano, con los mismos textos y botones. */ }
    }
    const ocio = window.requestIdleCallback ? window.requestIdleCallback(arranca, { timeout: 1200 }) : window.setTimeout(arranca, 200)
    const vigia = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pide.current() })
    vigia.observe(seccionEl)
    const talla = new ResizeObserver(() => { mide(); pide.current() })
    talla.observe(seccionEl); talla.observe(escenaEl)
    // Al cambiar de app, el móvil puede quitarnos la tarjeta gráfica: se guarda el sitio y se monta otra vez al volver.
    const pierde = (e: Event) => { e.preventDefault(); sitio = mundo.current?.pos ?? 0; mundo.current = null; viaje.current = null; cancelAnimationFrame(marco); marco = 0; if (vivo) setListo(false) }
    const recupera = () => { if (vivo) arranca() }
    lienzoEl.addEventListener('webglcontextlost', pierde); lienzoEl.addEventListener('webglcontextrestored', recupera)
    const vuelve = () => { if (!document.hidden) pide.current() }
    const cambia = () => { if (mundo.current) { mundo.current.quieto = reduce.matches; pide.current() } }
    document.addEventListener('visibilitychange', vuelve)
    reduce.addEventListener('change', cambia)
    return () => {
      vivo = false
      if (window.cancelIdleCallback) window.cancelIdleCallback(ocio); else window.clearTimeout(ocio)
      cancelAnimationFrame(marco); vigia.disconnect(); talla.disconnect()
      lienzoEl.removeEventListener('webglcontextlost', pierde); lienzoEl.removeEventListener('webglcontextrestored', recupera)
      document.removeEventListener('visibilitychange', vuelve); reduce.removeEventListener('change', cambia)
      mundo.current = null
    }
  }, [])

  useEffect(() => {
    if (!andando || !listo) return
    const reloj = window.setInterval(() => {
      const r = seccion.current?.getBoundingClientRect()
      if (!quieto.current && !dedo.current && !document.hidden && r && r.bottom > 200) irA(Math.round(meta.current) + 1)
    }, ESPERA)
    return () => window.clearInterval(reloj)
  }, [andando, listo, irA])

  // Al levantarse el telón, el planeta llega dando vueltas hasta el primer destino.
  useIntro(listo || plano, () => {
    if (!mundo.current || mundo.current.quieto) return
    mundo.current.pos = -2.6
    irA(0, 2900)
  })

  const mover = (d: number) => { setAndando(false); irA(Math.round(meta.current) + d) }

  const baja = (e: PointerEvent) => {
    if (!mundo.current || (e.target as HTMLElement).closest('a,button')) return
    dedo.current = { x: e.clientX, y: e.clientY, pos: mundo.current.pos, v: 0, ux: e.clientX, ut: e.timeStamp, movido: false }
  }
  const sigue = (e: PointerEvent) => {
    const d = dedo.current, m = mundo.current; if (!d || !m) return
    const dx = e.clientX - d.x
    if (!d.movido) {
      if (Math.abs(dx) < 7) return
      d.movido = true; d.x = e.clientX; viaje.current = null; d.pos = m.pos; setAndando(false)
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }
    d.v = d.v * .6 + .4 * (e.clientX - d.ux) / Math.max(1, e.timeStamp - d.ut); d.ux = e.clientX; d.ut = e.timeStamp
    if (!m.quieto) { m.pos = d.pos - dx / Math.min(520, window.innerWidth * .95); setActual(vuelta(Math.round(m.pos))); pide.current() }
  }
  const suelta = (e: PointerEvent) => {
    const d = dedo.current, m = mundo.current; dedo.current = null
    if (!d || !m) return
    if (!d.movido) { const r = lienzo.current!.getBoundingClientRect(); m.toca(e.clientX - r.left, e.clientY - r.top); return }
    const dx = e.clientX - d.x, empuje = Math.abs(d.v) > .25 ? -Math.sign(d.v) : Math.abs(dx) > 70 ? -Math.sign(dx) : 0
    const a = empuje > 0 ? Math.floor(d.pos + .001) + 1 : empuje < 0 ? Math.ceil(d.pos - .001) - 1 : Math.round(d.pos)
    irA(a, 500 + 1100 * Math.min(1, Math.abs(a - m.pos)))
  }

  const v = viajes[actual]
  return (
    <section className={`planeta-hero ${listo ? 'mundo-listo' : ''}`} ref={seccion} style={{ '--fondo': colorDe(v.slug) } as CSSProperties}>
      <canvas className="mundo" ref={lienzo} aria-hidden="true" />
      <div className="planeta-texto">{children}</div>
      <div
        className="planeta-escena"
        ref={escena}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') quieto.current = true }}
        onPointerLeave={() => { quieto.current = false }}
        onPointerDown={baja}
        onPointerMove={sigue}
        onPointerUp={suelta}
        onPointerCancel={() => { const m = mundo.current; if (dedo.current?.movido && m) irA(Math.round(m.pos), 700); dedo.current = null }}
        onFocus={(e) => { quieto.current = (e.target as HTMLElement).matches(':focus-visible') } /* con el dedo, el foco se queda en el botón y el planeta no volvería a girar */}
        onBlur={() => { quieto.current = false }}
      >
        <div className="mundo-base" aria-hidden="true">{plano && <Dibujo slug={v.slug} key={v.slug} />}</div>
        <div className="planeta-mandos">
          <button type="button" className="redondo" onClick={() => mover(-1)} aria-label="Destino anterior"><ArrowLeft /></button>
          <BotonRevista slug={v.slug} enlace={`/viajes/${v.slug}`} className="planeta-ficha" etiqueta={`${v.title} ${v.subtitle}. Abrir la revista`} key={v.slug}>
            <strong>{v.title}</strong>
            <span>{v.subtitle}</span>
          </BotonRevista>
          <button type="button" className="redondo" onClick={() => mover(1)} aria-label="Destino siguiente"><ArrowRight /></button>
        </div>
        <button type="button" className="redondo planeta-pausa" onClick={() => setAndando((x) => !x)} aria-label={andando ? 'Parar el planeta' : 'Hacer girar el planeta'}>
          {andando ? <Pause /> : <Play />}
        </button>
      </div>
    </section>
  )
}

/** El mismo avión del planeta, en imagen, para el resto de la portada. */
export function Avion() {
  return <img className="avion" src="/album/avion.webp" width={813} height={332} alt="" loading="lazy" draggable={false} />
}
