import { useCallback, useEffect, useRef, useState } from 'react'

const ANCHO = 1000
const ALTO = 530
const MAX = 8
const PASO = 2
const EUROPA = { x: 515, y: 150 } // donde se juntan más guías: ahí apunta el primer toque

const limitar = (valor: number, min: number, max: number) => Math.max(min, Math.min(max, valor))

type Vista = { x: number; y: number; z: number } // centro, en unidades del mapa, y aumento

/* Zoom del mapa: botones, pellizco y arrastre (en ordenador, Ctrl y la rueda).
   Cambia el viewBox a mano, sin volver a pintar los países, para que vaya con el dedo.
   Sin acercar, un dedo sigue moviendo la página. */
export function useZoomMapa(abierto = true) {
  const mapa = useRef<SVGSVGElement>(null)
  const vista = useRef<Vista>({ x: ANCHO / 2, y: ALTO / 2, z: 1 })
  const cuadro = useRef(0)
  const [nivel, setNivel] = useState<'lejos' | 'medio' | 'cerca'>('lejos')

  const poner = useCallback((nueva: Vista) => {
    const z = limitar(nueva.z, 1, MAX)
    const medioX = ANCHO / z / 2
    const medioY = ALTO / z / 2
    const x = limitar(nueva.x, medioX, ANCHO - medioX)
    const y = limitar(nueva.y, medioY, ALTO - medioY)
    vista.current = { x, y, z }
    const svg = mapa.current
    if (!svg) return
    svg.setAttribute('viewBox', `${x - medioX} ${y - medioY} ${ANCHO / z} ${ALTO / z}`)
    svg.style.setProperty('--aumento', String(z ** -0.6))
    svg.style.touchAction = z > 1.01 ? 'none' : 'pan-y'
    setNivel(z <= 1.01 ? 'lejos' : z >= MAX - 0.01 ? 'cerca' : 'medio')
  }, [])

  const ir = useCallback((meta: Vista) => {
    cancelAnimationFrame(cuadro.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return poner(meta)
    const de = vista.current
    const inicio = performance.now()
    const avanzar = (ahora: number) => {
      const t = limitar((ahora - inicio) / 280, 0, 1)
      const k = 1 - (1 - t) ** 3
      poner({ x: de.x + (meta.x - de.x) * k, y: de.y + (meta.y - de.y) * k, z: de.z * (meta.z / de.z) ** k })
      if (t < 1) cuadro.current = requestAnimationFrame(avanzar)
    }
    cuadro.current = requestAnimationFrame(avanzar)
  }, [poner])

  const acercar = useCallback(() => {
    const { x, y, z } = vista.current
    ir(z <= 1.01 ? { ...EUROPA, z: PASO } : { x, y, z: Math.min(MAX, z * PASO) })
  }, [ir])
  const alejar = useCallback(() => {
    const { x, y, z } = vista.current
    ir({ x, y, z: Math.max(1, z / PASO) })
  }, [ir])

  useEffect(() => {
    const svg = mapa.current
    if (!abierto || !svg) return
    poner({ x: ANCHO / 2, y: ALTO / 2, z: 1 })
    const dedos = new Map<number, { x: number; y: number }>()
    let movido = false

    /** Punto de la pantalla, en unidades del mapa. */
    const enMapa = (x: number, y: number) => {
      const matriz = svg.getScreenCTM()
      return matriz ? new DOMPoint(x, y).matrixTransform(matriz.inverse()) : new DOMPoint(ANCHO / 2, ALTO / 2)
    }
    /** Deja bajo (x, y) el punto del mapa que se había cogido. */
    const llevar = (cogido: DOMPoint, x: number, y: number, z: number) => {
      const v = vista.current
      const ahora = enMapa(x, y)
      const k = v.z / limitar(z, 1, MAX)
      poner({ x: cogido.x - (ahora.x - v.x) * k, y: cogido.y - (ahora.y - v.y) * k, z })
    }
    const medida = () => {
      const [a, b = a] = [...dedos.values()]
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, largo: Math.hypot(a.x - b.x, a.y - b.y) }
    }

    const alPulsar = (evento: PointerEvent) => {
      if (evento.button) return
      cancelAnimationFrame(cuadro.current)
      if (!dedos.size) movido = false
      dedos.set(evento.pointerId, { x: evento.clientX, y: evento.clientY })
    }
    const alMover = (evento: PointerEvent) => {
      const dedo = dedos.get(evento.pointerId)
      if (!dedo) return
      if (!movido) {
        if (dedos.size < 2 && (vista.current.z <= 1.01 || Math.hypot(evento.clientX - dedo.x, evento.clientY - dedo.y) < 6)) return
        movido = true
      }
      if (!svg.hasPointerCapture(evento.pointerId)) svg.setPointerCapture(evento.pointerId)
      const antes = medida()
      const cogido = enMapa(antes.x, antes.y)
      dedos.set(evento.pointerId, { x: evento.clientX, y: evento.clientY })
      const ahora = medida()
      llevar(cogido, ahora.x, ahora.y, vista.current.z * (antes.largo ? ahora.largo / antes.largo : 1))
    }
    const alSoltar = (evento: PointerEvent) => { dedos.delete(evento.pointerId) }
    // Al terminar de arrastrar, el dedo no abre el país que quede debajo.
    const alPinchar = (evento: MouseEvent) => {
      if (!movido) return
      movido = false
      evento.stopPropagation()
    }
    const alRodar = (evento: WheelEvent) => {
      if (!evento.ctrlKey && !evento.metaKey) return
      evento.preventDefault()
      llevar(enMapa(evento.clientX, evento.clientY), evento.clientX, evento.clientY, vista.current.z * Math.exp(-evento.deltaY * 0.01))
    }

    svg.addEventListener('pointerdown', alPulsar)
    svg.addEventListener('pointermove', alMover)
    svg.addEventListener('pointerup', alSoltar)
    svg.addEventListener('pointercancel', alSoltar)
    svg.addEventListener('click', alPinchar, true)
    svg.addEventListener('wheel', alRodar, { passive: false })
    return () => {
      cancelAnimationFrame(cuadro.current)
      svg.removeEventListener('pointerdown', alPulsar)
      svg.removeEventListener('pointermove', alMover)
      svg.removeEventListener('pointerup', alSoltar)
      svg.removeEventListener('pointercancel', alSoltar)
      svg.removeEventListener('click', alPinchar, true)
      svg.removeEventListener('wheel', alRodar)
    }
  }, [abierto, poner])

  return { mapa, nivel, acercar, alejar }
}
