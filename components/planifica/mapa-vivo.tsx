'use client'

import { useEffect, useRef } from 'react'
import { rutaLamina } from '@/components/album/dibujos'
import type { Mapa, Punto } from './datos'

const ANCHO = 600
const ALTO = 640

/** Borde de la hoja cuando solo se enseña una zona: un papel cortado a mano. */
const HOJA = 'M26 40Q30 22 50 22L300 16 552 24Q576 24 578 46L586 320 576 594Q576 616 552 616L290 622 46 614Q24 614 24 592L16 330Z'

/** En las ciudades, un color para cada día. */
const DIAS = ['#c8432a', '#1c6a78', '#75409c', '#2e7238', '#a02a62', '#2a5aa6', '#8a4d12']

type Ruta = Mapa['rutas'][number]
type Nodo = { x: number; y: number; vx: number; vy: number; w: number; vw: number; noches: number }

const entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const suave = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const mezcla = (a: Punto, b: Punto, t: number): Punto => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Junta dos recorridos en uno que respeta el orden de ambos. Si se contradicen, `null`. */
function juntar(antes: string[], ahora: string[]): string[] | null {
  const comunes = antes.filter((id) => ahora.includes(id))
  if (comunes.join() !== ahora.filter((id) => antes.includes(id)).join()) return null
  const todas: string[] = []
  let i = 0
  let j = 0
  for (const comun of [...comunes, undefined]) {
    while (i < antes.length && antes[i] !== comun) todas.push(antes[i++])
    while (j < ahora.length && ahora[j] !== comun) todas.push(ahora[j++])
    if (comun) { todas.push(comun); i++; j++ }
  }
  return todas
}

/** Separa lo justo las chinchetas que se pisarían: es un mapa para entenderse, no para medir. */
function separar({ paradas, aeropuerto, vuelve, ciudad }: Mapa, minimo: number) {
  const sitios = new Map(Object.entries(paradas).map(([id, { en }]) => [id, [...en] as Punto]))
  const puntos = [...sitios.values()]
  // Los aeropuertos no se mueven, pero también piden sitio: ahí aparca el avión.
  const fijos = [aeropuerto, vuelve].filter((p) => p !== undefined)
  for (let vuelta = 0; vuelta < 40; vuelta++) {
    puntos.forEach((a) => fijos.forEach((f) => {
      let [dx, dy] = [a[0] - f[0], a[1] - f[1]]
      // En el borde del plano solo se puede apartar a lo largo.
      if (ciudad && Math.abs(dx) < minimo / 2) { dx = 0; dy ||= 1 }
      const lejos = Math.hypot(dx, dy) || 1
      const falta = Math.max(0, minimo - lejos)
      a[0] += (dx / lejos) * falta; a[1] += (dy / lejos) * falta
    }))
    puntos.forEach((a, i) => puntos.slice(i + 1).forEach((b) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
      const lejos = Math.hypot(dx, dy) || 1
      const falta = (minimo - lejos) / 2
      if (falta <= 0) return
      a[0] -= (dx / lejos) * falta; a[1] -= (dy / lejos) * falta
      b[0] += (dx / lejos) * falta; b[1] += (dy / lejos) * falta
    }))
    // En un plano, las chinchetas no se salen de la hoja.
    if (ciudad) for (const p of puntos) { p[0] = entre(p[0], 52, ANCHO - 52); p[1] = entre(p[1], 52, ALTO - 52) }
  }
  return sitios
}

/** Coloca cada nombre a un lado de su chincheta, donde no pise a otra chincheta, a otro nombre ni al hilo. */
function rotular(sitios: { id: string; en: Punto; largo: number }[], hilo: Punto[], casa: Punto, k: number, borde: number, apretado: boolean) {
  const alto = 24 * k
  const lejos = 24 * k
  const puestos: number[][] = []
  const pines = [...sitios.map(({ en }) => en), casa].map(([x, y]) => [x - 18 * k, y - 18 * k, x + 18 * k, y + 18 * k])
  const pisa = (a: number[], b: number[]) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
  const tramos = hilo.flatMap((p, i) => (hilo[i + 1] ? Array.from({ length: 24 }, (_, n) => mezcla(p, hilo[i + 1], n / 24)) : []))
  return new Map(sitios.map(({ id, en: [x, y], largo }, propio) => {
    const lados = ([
      [lejos, 0, 'start'], [-lejos, 0, 'end'], [0, 36 * k, 'middle'], [0, -36 * k, 'middle'],
      [lejos * 0.8, 21 * k, 'start'], [-lejos * 0.8, 21 * k, 'end'], [lejos * 0.8, -21 * k, 'start'], [-lejos * 0.8, -21 * k, 'end'],
    ] as [number, number, string][]).map(([dx, dy, ancla], orden) => {
      const x0 = x + dx - (ancla === 'end' ? largo : ancla === 'middle' ? largo / 2 : 0)
      const caja = [x0, y + dy - alto / 2, x0 + largo, y + dy + alto / 2]
      const fuera = Math.max(0, borde - caja[0]) + Math.max(0, caja[2] - ANCHO + borde) + Math.max(0, borde - caja[1]) + Math.max(0, caja[3] - ALTO + borde)
      const encima = pines.reduce((t, p, i) => t + (i === propio ? 0 : pisa(caja, p) * 3), 0) + puestos.reduce((t, p) => t + pisa(caja, p) * 4, 0)
      const coste = fuera * 90 + orden * 12 + encima
        + tramos.filter(([a, b]) => a > caja[0] - 3 && a < caja[2] + 3 && b > caja[1] && b < caja[3]).length * 26
      return { dx, dy, ancla, caja, coste, estorba: encima > 150 * k || fuera > 6 }
    })
    const mejor = lados.reduce((a, b) => (b.coste < a.coste ? b : a))
    if (!apretado || !mejor.estorba) puestos.push(mejor.caja)
    return [id, mejor] as const
  }))
}

/**
 * El país como un tablero de corcho: cada parada es una chincheta con sus noches y un hilo las une.
 * Al cambiar los días, el hilo se estira hasta la parada nueva; el avión repasa el viaje y vuelve al aeropuerto.
 */
export function MapaVivo({ mapa, ruta, alVolar }: { mapa: Mapa; ruta: Ruta; alVolar: (donde: { x: number; y: number } | null) => void }) {
  const hoja = !!mapa.ciudad || mapa.vecinos !== undefined
  const svg = useRef<SVGSVGElement>(null)
  const motor = useRef<{ poner: (ruta: Ruta) => void } | null>(null)
  const avisar = useRef(alVolar)
  avisar.current = alVolar
  const primera = useRef(ruta)

  useEffect(() => {
    const raiz = svg.current!
    const hilo = raiz.querySelector<SVGPathElement>('.pv-hilo')!
    const sombra = raiz.querySelector<SVGPathElement>('.pv-hilo-sombra')!
    const avion = raiz.querySelector<SVGGElement>('.pv-avion')!
    const pines = new Map([...raiz.querySelectorAll<SVGGElement>('.pv-pin')].map((g) => [g.dataset.id!, {
      g, cuerpo: g.querySelector<SVGGElement>('.pv-cuerpo')!, noches: g.querySelector<SVGTextElement>('.pv-noches')!,
      rotulo: g.querySelector<SVGGElement>('.pv-rotulo')!, nombre: g.querySelector<SVGTextElement>('.pv-nombre')!,
    }]))
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)')

    const nodos = new Map<string, Nodo>()
    let k = 1
    let sitios = separar(mapa, 0)
    let meta: Ruta = primera.current
    let orden: string[] = []
    let largoHilo = 0 // de 0, recogido, a 1, dando la vuelta entera
    let fase: 'espera' | 'recoge' | 'tiende' | 'listo' = 'espera'
    let vuelo = -1 // avance del avión; negativo si está en el aeropuerto
    let duracion = 2.6
    let rumbo = -38
    let visible = false
    let cuadro = 0
    let antes = 0
    let reloj = 0

    const casa: Punto = mapa.aeropuerto ?? mapa.paradas[meta[0][0]].en
    const fin: Punto = mapa.vuelve ?? casa
    const sitio = (id: string) => sitios.get(id)!
    const activa = (id: string) => meta.some(([m]) => m === id)

    /** Adónde tira el hilo en cada nodo: a su parada o, si se ha quitado, a la recta entre sus vecinas. */
    const destinos = () => {
      const fijos = [casa, ...orden.map((id) => (activa(id) ? sitio(id) : null)), fin]
      return orden.map((_, n) => {
        const i = n + 1
        if (fijos[i]) return fijos[i]!
        let a = i
        let b = i
        while (!fijos[a]) a--
        while (!fijos[b]) b++
        return mezcla(fijos[a]!, fijos[b]!, (i - a) / (b - a))
      })
    }

    const rotulos = () => {
      const puestas = meta.map(([id]) => ({ id, en: sitio(id), largo: pines.get(id)!.nombre.getComputedTextLength() * k }))
      for (const [id, { dx, dy, ancla, estorba }] of rotular(puestas, [casa, ...puestas.map(({ en }) => en), fin], casa, k, hoja ? 32 : 4, !!mapa.ciudad)) {
        const { rotulo, nombre } = pines.get(id)!
        // En una ciudad llena de visitas, mejor un nombre menos que dos encima.
        nombre.style.opacity = mapa.ciudad && estorba ? '0' : '1'
        rotulo.style.transform = `translate(${dx / k}px, ${dy / k}px)`
        nombre.setAttribute('text-anchor', ancla)
      }
    }

    const pintar = () => {
      const puntos: Punto[] = [casa, ...orden.map((id): Punto => { const n = nodos.get(id)!; return [n.x, n.y] }), fin]
      // Si se vuelve desde otra ciudad, el avión regresa solo: ese tramo no lleva hilo.
      const conHilo = puntos.length
      if (mapa.vuelve) puntos.push(casa)
      const pasos = puntos.map((p, i) => (i ? Math.hypot(p[0] - puntos[i - 1][0], p[1] - puntos[i - 1][1]) : 0))
      const total = pasos.reduce((a, b) => a + b, 0) || 1
      const d = `M${puntos.slice(0, conHilo).map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`
      for (const trazo of [hilo, sombra]) {
        trazo.setAttribute('d', d)
        trazo.style.strokeDasharray = largoHilo >= 1 ? 'none' : `${total * largoHilo} ${total}`
        trazo.style.visibility = largoHilo > 0.002 ? 'visible' : 'hidden'
      }

      const avance = vuelo < 0 ? 0 : suave(vuelo) * total
      let [x, y] = casa
      let giro = -38
      let recorrido = 0
      let cerca = 1e9
      for (let i = 1; i < puntos.length; i++) {
        if (vuelo >= 0 && avance <= recorrido + pasos[i] && avance >= recorrido && pasos[i]) {
          ;[x, y] = mezcla(puntos[i - 1], puntos[i], (avance - recorrido) / pasos[i])
          giro = (Math.atan2(puntos[i][1] - puntos[i - 1][1], puntos[i][0] - puntos[i - 1][0]) * 180) / Math.PI
        }
        recorrido += pasos[i]
        // Cada chincheta sale, o da un respingo, justo cuando pasa el avión.
        const id = orden[i - 1]
        if (id) {
          const nodo = nodos.get(id)!
          if (vuelo >= 0 && Math.abs(avance - recorrido) < 9) nodo.vw += 0.5
          if (fase === 'tiende' && avance >= recorrido - 4) salidas.add(id)
        }
        cerca = Math.min(cerca, Math.abs(avance - recorrido))
      }
      rumbo += ((((giro - rumbo) % 360) + 540) % 360 - 180) * 0.16
      const alza = vuelo < 0 ? 0 : Math.min(1, Math.min(vuelo, 1 - vuelo) * 12)
      avion.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - alza * 14 * k).toFixed(1)}) rotate(${rumbo.toFixed(1)}) scale(${(k * (1 + alza * 0.22)).toFixed(3)})`)
      if (vuelo >= 0) {
        const caja = raiz.getBoundingClientRect()
        avisar.current({ x: caja.left + (x / ANCHO) * caja.width, y: caja.top + (y / ALTO) * caja.height })
      }

      for (const [id, pin] of pines) {
        const nodo = nodos.get(id)
        const w = nodo ? Math.max(0, nodo.w) : 0
        pin.g.style.visibility = w > 0.01 ? 'visible' : 'hidden'
        const [px, py] = sitio(id)
        pin.g.setAttribute('transform', `translate(${px} ${py}) scale(${k})`)
        pin.cuerpo.setAttribute('transform', `scale(${w.toFixed(3)})`)
        pin.rotulo.style.opacity = String(entre(w * 1.6 - 0.6, 0, 1))
      }
    }

    const salidas = new Set<string>() // chinchetas que ya ha soltado el avión
    const estrenar = (ids: string[]) => {
      orden = ids
      nodos.forEach((_, id) => { if (!ids.includes(id)) nodos.delete(id) })
      for (const id of ids) {
        const [x, y] = sitio(id)
        nodos.set(id, { x, y, vx: 0, vy: 0, w: nodos.get(id)?.w ?? 0, vw: 0, noches: 0 })
      }
    }
    const numeros = () => {
      for (const [id, n] of meta) {
        const { noches, cuerpo } = pines.get(id)!
        noches.textContent = String(n)
        if (mapa.ciudad) cuerpo.style.setProperty('--dia', DIAS[(n - 1) % DIAS.length])
      }
    }
    const despega = () => { vuelo = 0; duracion = entre(1.4 + meta.length * 0.32, 1.8, 3.6) }

    const avanzar = (ahora: number) => {
      const dt = entre((ahora - antes) / 1000, 0.001, 0.034)
      antes = ahora
      let quieto = true

      if (fase === 'recoge') {
        largoHilo = Math.max(0, largoHilo - dt * 3.2)
        quieto = false
        if (!largoHilo) { estrenar(meta.map(([id]) => id)); numeros(); rotulos(); salidas.clear(); fase = 'tiende'; despega() }
      }
      if (vuelo >= 0) {
        vuelo += dt / duracion
        quieto = false
        if (fase === 'tiende') largoHilo = suave(entre(vuelo, 0, 1))
        if (vuelo >= 1) {
          vuelo = -1
          if (fase === 'tiende') { fase = 'listo'; largoHilo = 1 }
          avisar.current(null)
          citar(9000)
        }
      }
      if (Math.abs(rumbo + 38) > 0.5 && vuelo < 0) quieto = false

      const tiran = destinos()
      orden.forEach((id, i) => {
        const n = nodos.get(id)!
        const quiere = activa(id) && (fase === 'listo' || salidas.has(id)) ? 1 : 0
        for (let resto = dt; resto > 0; resto -= 0.008) {
          const h = Math.min(resto, 0.008)
          n.vx += ((tiran[i][0] - n.x) * 190 - n.vx * 15) * h; n.x += n.vx * h
          n.vy += ((tiran[i][1] - n.y) * 190 - n.vy * 15) * h; n.y += n.vy * h
          n.vw += ((quiere - n.w) * 260 - n.vw * 17) * h; n.w += n.vw * h
        }
        if (Math.abs(tiran[i][0] - n.x) + Math.abs(tiran[i][1] - n.y) + Math.abs(quiere - n.w) * 20 + (Math.abs(n.vx) + Math.abs(n.vy)) / 20 + Math.abs(n.vw) > 0.12) quieto = false
      })
      if (quieto && orden.some((id) => !activa(id))) estrenar(orden.filter(activa))
      pintar()
      cuadro = quieto || !visible ? 0 : requestAnimationFrame(avanzar)
    }
    const arrancar = () => {
      if (cuadro || !visible) return
      antes = performance.now()
      cuadro = requestAnimationFrame(avanzar)
    }
    /** Pasado un rato sin cambios, el avión vuelve a salir. */
    const citar = (ms: number) => {
      window.clearTimeout(reloj)
      reloj = window.setTimeout(() => { if (visible && fase === 'listo' && vuelo < 0) { despega(); arrancar() } }, ms)
    }
    const deGolpe = () => {
      fase = 'listo'; largoHilo = 1; vuelo = -1
      estrenar(meta.map(([id]) => id))
      nodos.forEach((n) => { n.w = 1 })
      numeros(); rotulos(); pintar()
    }

    const poner = (nueva: Ruta) => {
      if (nueva === meta) return
      const previa = meta
      meta = nueva
      if (calma.matches) return deGolpe()
      if (fase === 'espera' || fase === 'recoge') return
      if (vuelo >= 0) { vuelo = -1; avisar.current(null) }
      const ids = nueva.map(([id]) => id)
      const junto = fase === 'listo' ? juntar(orden, ids) : null
      if (!junto) { fase = 'recoge'; meta = nueva; for (const [id] of previa) salidas.delete(id); return arrancar() }
      // El nodo nuevo nace sobre el hilo, entre sus vecinas, y de ahí sale tirando.
      const actuales = new Map(nodos)
      const puntos = junto.map((id): Punto | null => { const n = actuales.get(id); return n ? [n.x, n.y] : null })
      const cadena = [casa, ...puntos, fin]
      junto.forEach((id, n) => {
        if (actuales.has(id)) return
        let a = n + 1
        let b = n + 1
        while (!cadena[a]) a--
        while (!cadena[b]) b++
        const [x, y] = mezcla(cadena[a]!, cadena[b]!, (n + 1 - a) / (b - a))
        nodos.set(id, { x, y, vx: 0, vy: 0, w: 0, vw: 0, noches: 0 })
      })
      orden = junto
      for (const [id, n] of nueva) if (previa.find(([p]) => p === id)?.[1] !== n && actuales.has(id)) nodos.get(id)!.vw += 5
      numeros(); rotulos(); arrancar(); citar(700)
    }

    const medir = () => {
      const nuevo = Math.max(1, 520 / (raiz.clientWidth || ANCHO))
      if (nuevo === k && raiz.style.getPropertyValue('--k')) return
      k = nuevo
      sitios = separar(mapa, 40 * k)
      raiz.querySelectorAll<SVGCircleElement>('.pv-pendiente').forEach((c) => { const [x, y] = sitio(c.dataset.id!); c.setAttribute('cx', String(x)); c.setAttribute('cy', String(y)) })
      raiz.style.setProperty('--k', String(k))
      if (fase !== 'espera') rotulos()
      pintar()
    }

    motor.current = { poner }
    const vigia = new ResizeObserver(medir)
    vigia.observe(raiz)
    medir()
    void document.fonts?.ready.then(() => { if (fase !== 'espera') { rotulos(); pintar() } })
    const mira = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (!visible) return window.clearTimeout(reloj)
      if (fase === 'espera') {
        if (e.intersectionRatio < 0.35) return
        if (calma.matches) return deGolpe()
        fase = 'recoge'
      } else citar(5000)
      arrancar()
    }, { threshold: [0, 0.35] })
    mira.observe(raiz)
    return () => {
      cancelAnimationFrame(cuadro)
      window.clearTimeout(reloj)
      vigia.disconnect()
      mira.disconnect()
      motor.current = null
    }
  }, [mapa, hoja])

  useEffect(() => { primera.current = ruta; motor.current?.poner(ruta) }, [ruta])

  const porDias = [...new Set(ruta.map(([, dia]) => dia))].map((dia) => `día ${dia}, ${ruta.filter(([, d]) => d === dia).map(([id]) => mapa.paradas[id].nombre).join(' y ')}`)
  const resumen = mapa.ciudad ? `Plano de ${mapa.nombre} con las visitas: ${porDias.join('; ')}.` : `Mapa de ${mapa.nombre} con la ruta: ${ruta.map(([id, n]) => `${mapa.paradas[id].nombre}, ${n} ${n === 1 ? 'noche' : 'noches'}`).join('; ')}.`
  return (
    <svg className="pv-mapa" ref={svg} viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={resumen}>
      {!hoja && <g className="pv-olas" aria-hidden="true">
        {[[70, 150], [470, 70], [40, 420], [30, 560], [560, 330]].map(([x, y]) => <path key={y} d={`M${x} ${y}q9-10 18 0t18 0t18 0`} />)}
      </g>}
      {hoja && (
        <>
          <clipPath id={`pv-hoja-${mapa.slug}`}><path d={HOJA} /></clipPath>
          <path className="pv-canto" d={HOJA} transform="translate(0 9)" />
          <path className={mapa.ciudad ? 'pv-suelo' : 'pv-mar'} d={HOJA} />
        </>
      )}
      <g clipPath={hoja ? `url(#pv-hoja-${mapa.slug})` : undefined}>
        {mapa.ciudad ? (
          <>
            <path className="pv-barrio" d={mapa.ciudad.barrio} />
            <path className="pv-verde" d={mapa.ciudad.verde} />
            <path className="pv-agua" d={mapa.ciudad.agua} />
          </>
        ) : (
          <>
            <path className="pv-orilla" d={(mapa.vecinos ?? '') + mapa.tierra} />
            {mapa.vecinos ? <path className="pv-vecinos" d={mapa.vecinos} /> : mapa.vecinos === undefined && <path className="pv-canto" d={mapa.tierra} transform="translate(0 9)" />}
            <path className="pv-tierra" d={mapa.tierra} />
          </>
        )}
      </g>
      {hoja && <path className="pv-marco" d={HOJA} />}
      {mapa.ciudad && <text className="pv-fuente" x="300" y="606" textAnchor="middle">© OpenStreetMap</text>}
      {mapa.vuelve && <circle className="pv-fin" cx={mapa.vuelve[0]} cy={mapa.vuelve[1]} />}
      <image className="pv-lamina" href={rutaLamina(mapa.slug, 720)} x={mapa.lamina[0]} y={mapa.lamina[1]} width="200" height="200" />
      {Object.entries(mapa.paradas).map(([id, { en: [x, y] }]) => <circle className="pv-pendiente" data-id={id} key={id} cx={x} cy={y} />)}
      <path className="pv-hilo-sombra" />
      <path className="pv-hilo" />
      {Object.entries(mapa.paradas).map(([id, { nombre, rumbo }]) => (
        <g className="pv-pin" data-id={id} key={id}>
          <g className="pv-cuerpo">{rumbo !== undefined && <path className="pv-flecha" d="M14-10 29 0 14 10Z" transform={`rotate(${rumbo})`} />}<circle r="17" /><text className="pv-noches" y="7" textAnchor="middle" /></g>
          <g className="pv-rotulo"><text className="pv-nombre" y="8">{nombre}</text></g>
        </g>
      ))}
      <g className="pv-avion"><path d="M-19-14 23 0-19 14-11 0Z" /><path d="M-11 0H22" /></g>
    </svg>
  )
}
