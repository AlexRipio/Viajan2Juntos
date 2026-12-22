'use client'

import { useEffect, useRef } from 'react'

const PASO = 12 // un muelle de agua cada 12 px
const COLORES = { fondo: '#3bb3b0', medio: '#1f7f93', espuma: '#f6e9d2' }

/* El mar del pie es agua de verdad: una fila de muelles que se empujan unos a otros.
   La tortuga flota en ella, así que cualquier ola que levantes la mueve; y si tocas el agua, va hacia allí. */
export function MarVivo() {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const toque = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const c = lienzo.current, zona = toque.current, p = c?.getContext('2d')
    if (!c || !zona || !p) return
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)')
    const foto = (n: string) => { const i = new Image(); i.src = `/album/laminas/${n}.webp`; i.onload = () => pide(); return i }
    let partes: Record<'cuerpo' | 'aleta' | 'pata' | 'pez', HTMLImageElement> | null = null
    let W = 0, H = 0, nivel = 0, y = new Float32Array(0), v = new Float32Array(0), marco = 0, antes = 0, visible = false
    const tortuga = { x: 0, vx: -26, meta: null as number | null, mira: 1, giro: 0, brio: 1 }
    let peces: { x: number; t: number; dir: number }[] = []
    let gotas: { x: number; y: number; vx: number; vy: number; r: number }[] = []

    const mide = () => {
      const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width; H = r.height; nivel = H * .56
      c.width = Math.round(W * d); c.height = Math.round(H * d); p.setTransform(d, 0, 0, d, 0, 0)
      const n = Math.ceil(W / PASO) + 3
      if (n !== y.length) { y = new Float32Array(n); v = new Float32Array(n) }
      if (!tortuga.x) tortuga.x = W * .72
    }
    const calma = (x: number, t: number, capa: number) => Math.sin(x * .012 + t * (.9 - capa * .25) + capa * 2) * 6 + Math.sin(x * .027 - t * 1.3 + capa * 5) * 3
    const alto = (x: number, t: number, capa = 0) => {
      const k = Math.min(Math.max(x / PASO + 1, 0), y.length - 2), i = Math.floor(k), f = k - i
      return nivel + calma(x, t, capa) + (y[i] * (1 - f) + y[i + 1] * f) * (1 - capa * .35)
    }
    const golpe = (x: number, fuerza: number, ancho = 34) => {
      for (let i = 0; i < y.length; i++) { const d = (i - 1) * PASO - x; v[i] += fuerza * Math.exp(-(d * d) / (2 * ancho * ancho)) }
    }
    const salpica = (x: number, fy: number, n: number) => { for (let i = 0; i < n; i++) gotas.push({ x, y: fy, vx: (Math.random() - .5) * 190, vy: -130 - Math.random() * 190, r: 2 + Math.random() * 3.5 }) }

    const agua = (t: number, capa: number, color: string | CanvasGradient, baja: number, canto?: string) => {
      p.beginPath(); p.moveTo(-10, H + 4)
      for (let x = -10; x <= W + 10; x += 8) p.lineTo(x, alto(x, t, capa) + baja)
      p.lineTo(W + 10, H + 4); p.closePath(); p.fillStyle = color; p.fill()
      if (!canto) return
      p.beginPath(); for (let x = -10; x <= W + 10; x += 8) p.lineTo(x, alto(x, t, capa) + baja)
      p.strokeStyle = canto; p.lineWidth = 3; p.stroke()
    }
    const nada = (t: number) => {
      if (!partes?.cuerpo.complete || !partes.cuerpo.naturalWidth) return
      const an = Math.min(210, W * .36), al = an * partes.cuerpo.naturalHeight / partes.cuerpo.naturalWidth, x = tortuga.x
      const izq = alto(x - an * .3, t), der = alto(x + an * .3, t), g = Math.atan2(der - izq, an * .6)
      tortuga.giro += (g - tortuga.giro) * .12
      p.save(); p.translate(x, (izq + der) / 2 - al * .02); p.rotate(tortuga.giro); p.scale(tortuga.mira, 1)
      const pieza = (img: HTMLImageElement, ex: number, ey: number, a: number) => { p.save(); p.translate((ex - .5) * an, (ey - .5) * al); p.rotate(a); p.drawImage(img, -ex * an, -ey * al, an, al); p.restore() }
      const r = t * (2 + tortuga.brio * 2.2)
      pieza(partes.pata, .85, .68, .35 * Math.sin(r + 1.2)); pieza(partes.aleta, .19, .55, -.15 + .5 * Math.sin(r))
      p.drawImage(partes.cuerpo, -an / 2, -al / 2, an, al)
      p.restore()
    }
    const pinta = (ms: number) => {
      marco = 0
      const t = quieto.matches ? 2 : ms / 1000, dt = Math.min(.034, Math.max(.001, (ms - antes) / 1000)); antes = ms
      if (!quieto.matches) {
        for (let r = 0; r < 2; r++) {
          for (let i = 1; i < y.length - 1; i++) v[i] += ((y[i - 1] + y[i + 1] - 2 * y[i]) * 900 - y[i] * 14 - v[i] * 1.5) * dt / 2
          for (let i = 1; i < y.length - 1; i++) y[i] = Math.max(-46, Math.min(46, y[i] + v[i] * dt / 2))
          y[0] = y[1]; y[y.length - 1] = y[y.length - 2]
        }
        const q = tortuga
        if (q.meta !== null) { const d = q.meta - q.x; q.vx += (Math.sign(d) * 120 - q.vx) * dt * 2.4; q.brio += (1.6 - q.brio) * dt * 3; if (Math.abs(d) < 14) q.meta = null }
        else { q.brio += (.25 - q.brio) * dt; q.vx += (Math.sign(q.vx || -1) * 26 - q.vx) * dt }
        // Las olas también la arrastran.
        q.x += (q.vx + (alto(q.x - 40, t) - alto(q.x + 40, t)) * -.9) * dt
        const lado = Math.min(120, W * .2); if (q.x < lado) q.vx = Math.abs(q.vx); if (q.x > W - lado) q.vx = -Math.abs(q.vx)
        q.mira += ((q.vx < 0 ? 1 : -1) - q.mira) * Math.min(1, dt * 5)
        golpe(q.x + Math.sign(q.vx) * 50, Math.abs(q.vx) * dt * -1.1, 22)
        for (const z of peces) { const a = z.t; z.t += dt / .95; for (const m of [0, 1]) if (a <= m && z.t > m) { const x = z.x + z.dir * m * 130; golpe(x, 90, 18); salpica(x, alto(x, t), 6) } }
        peces = peces.filter((z) => z.t < 1.05)
        for (const g of gotas) { g.vy += 640 * dt; g.x += g.vx * dt; g.y += g.vy * dt }
        gotas = gotas.filter((g) => { if (g.vy < 0 || g.y < alto(g.x, t)) return true; golpe(g.x, 7, 8); return false })
      }
      p.clearRect(0, 0, W, H)
      agua(t, 1, COLORES.fondo, -20)
      agua(t, .5, COLORES.medio, -9)
      if (partes?.pez.complete && partes.pez.naturalWidth) for (const z of peces) {
        const k = Math.min(1, Math.max(0, z.t)), x = z.x + z.dir * k * 130, a = Math.atan2(-(1 - 2 * k) * 340, 130) * z.dir, w = 74, h = w * .305 * 927 / (.9 * 1100)
        p.save(); p.translate(x, nivel - 340 * k * (1 - k)); p.rotate(a); p.scale(-z.dir, 1)
        const i = partes.pez; p.drawImage(i, i.naturalWidth * .1, 0, i.naturalWidth * .9, i.naturalHeight * .305, -w / 2, -h / 2, w, h); p.restore()
      }
      nada(t)
      const hondo = p.createLinearGradient(0, nivel - 20, 0, H * .9)
      hondo.addColorStop(0, 'rgba(18, 63, 99, .5)'); hondo.addColorStop(1, '#123f63')
      agua(t, 0, hondo, 0, COLORES.espuma)
      p.fillStyle = COLORES.espuma; for (const g of gotas) { p.beginPath(); p.arc(g.x, g.y, g.r, 0, 7); p.fill() }
      if (visible && !quieto.matches && !document.hidden) pide()
    }
    const pide = () => { marco ||= requestAnimationFrame(pinta) }

    const toca = (e: MouseEvent) => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, yy = e.clientY - r.top
      if (quieto.matches) return
      if (Math.abs(x - tortuga.x) < 80 && Math.abs(yy - nivel) < 60) { golpe(tortuga.x, 420, 46); salpica(tortuga.x, nivel, 14); tortuga.brio = 2.4; return }
      golpe(x, 330); salpica(x, alto(x, antes / 1000), 10); tortuga.meta = Math.min(W - 60, Math.max(60, x))
      if (peces.length < 3) peces.push({ x: x + (Math.random() - .5) * 90, t: -.35, dir: Math.random() < .5 ? -1 : 1 })
    }
    let ux = 0
    const roza = (e: PointerEvent) => {
      if (!visible || e.pointerType === 'touch') return
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, yy = e.clientY - r.top, d = e.clientX - ux; ux = e.clientX
      if (Math.abs(yy - nivel) < 34) golpe(x, Math.min(60, Math.abs(d) * 3), 20)
    }
    const vigia = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (!visible) return
      partes ??= { cuerpo: foto('tortuga-cuerpo'), aleta: foto('tortuga-aleta'), pata: foto('tortuga-pata'), pez: foto('malaga-360') }
      pide()
    }, { rootMargin: '200px' })
    const talla = new ResizeObserver(() => { mide(); pide() })
    mide(); vigia.observe(c); talla.observe(c)
    zona.addEventListener('click', toca); window.addEventListener('pointermove', roza, { passive: true }); document.addEventListener('visibilitychange', pide)
    return () => { cancelAnimationFrame(marco); vigia.disconnect(); talla.disconnect(); zona.removeEventListener('click', toca); window.removeEventListener('pointermove', roza); document.removeEventListener('visibilitychange', pide) }
  }, [])

  return <><canvas className="mar-vivo" ref={lienzo} aria-hidden="true" /><div className="mar-toque" ref={toque} aria-hidden="true" /></>
}
