import { entre, suave } from './gl'

/* Lo que hace cada animal. Nada es al azar ni va en redondo: cada uno tiene su recorrido por la escena,
   con sitios donde se para a hacer lo suyo, y sigue por donde iba aunque el planeta gire y vuelva. */
export type Especie =
  | 'elefante' | 'elefantito' | 'camello' | 'burro' | 'caballo' | 'vaca' | 'bufalo' | 'lobo' | 'ciervo' | 'zorro' | 'cabra' | 'pavo' | 'cocodrilo' | 'rana'
  | 'delfin' | 'manta' | 'ballena' | 'pezrayas' | 'halcon' | 'gaviota'

/** Punto del recorrido: este, norte, qué hace al llegar y durante cuántos segundos.
    En tierra se para a hacerlo (y con `corre` sale luego al trote). En el mar, `salta` o `sopla` al pasar. */
export type Punto = [number, number, string?, number?, 'corre'?]

type Modos = { clips: Record<string, number>; /** Largos de cuerpo por segundo: medido en las patas, para que no patinen. */ paso: number; trote?: number; /** Lo que hace si lo tocas. */ saluda?: string }
export const ESPECIES: Record<Especie, Modos> = {
  elefante: { clips: { anda: 0, quieto: 1, come: 2, orejas: 3, ducha: 4 }, paso: .33, saluda: 'ducha' },
  elefantito: { clips: { anda: 0, quieto: 1, come: 2, orejas: 3, corre: 4 }, paso: .28, trote: .8, saluda: 'orejas' },
  camello: { clips: { anda: 0, quieto: 1, mira: 2, tumba: 3 }, paso: .5, saluda: 'mira' },
  burro: { clips: { anda: 0, quieto: 1, come: 2 }, paso: .5, saluda: 'come' },
  caballo: { clips: { anda: 0, quieto: 1, come: 2, corre: 3 }, paso: .45, trote: 1.5, saluda: 'come' },
  vaca: { clips: { anda: 0, quieto: 1, come: 2 }, paso: .3, saluda: 'come' },
  bufalo: { clips: { anda: 0, quieto: 1, come: 2 }, paso: .3, saluda: 'come' },
  lobo: { clips: { anda: 0, quieto: 1, olfatea: 2, corre: 3 }, paso: .42, trote: 1.45, saluda: 'olfatea' },
  ciervo: { clips: { anda: 0, quieto: 1, come: 2, corre: 3 }, paso: .47, trote: 1.8, saluda: 'come' },
  zorro: { clips: { anda: 0, quieto: 1, come: 2, corre: 3 }, paso: .42, trote: 1.45, saluda: 'come' },
  cabra: { clips: { anda: 0, quieto: 1, come: 2 }, paso: .25, saluda: 'come' },
  pavo: { clips: { anda: 0, quieto: 1, cola: 2 }, paso: .5, saluda: 'cola' },
  cocodrilo: { clips: { anda: 0, quieto: 1, bosteza: 1, nada: 2 }, paso: .11, saluda: 'bosteza' },
  rana: { clips: { anda: 0, quieto: 1 }, paso: 1 },
  delfin: { clips: { nada: 0 }, paso: 1.5 }, manta: { clips: { nada: 0 }, paso: .55 }, ballena: { clips: { nada: 0 }, paso: .26 },
  pezrayas: { clips: { nada: 0 }, paso: .8 },
  halcon: { clips: { anda: 0, planea: 1 }, paso: 1.5 }, gaviota: { clips: { anda: 0, planea: 1 }, paso: 1.7 },
}

type Tramo = { t0: number; s0: number; s1: number; dura: number; v: number; corre: boolean; hace: string; para: number }
export type Guion = { largo: number; puntos: Float32Array; tramos: Tramo[]; total: number; marcas: { s: number; hace: string }[] }

const N = 24, FRENA = .7

/** Pasa los puntos a una curva cerrada medida en distancia, y la reparte en andar y parar. */
export function traza(ruta: Punto[], especie: Especie, talla: number, anda: boolean, guia?: Guion): Guion {
  const m = ruta.length, crudos: number[][] = [], corte: number[] = []
  let s = 0
  for (let i = 0; i < m; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => ruta[(i + k + m) % m])
    for (let j = 0; j < N; j++) {
      const u = j / N, f = (k: 0 | 1) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)
      const p = [f(0), f(1)], q = crudos[crudos.length - 1]
      if (q) s += Math.hypot(p[0] - q[0], p[1] - q[1])
      if (!j) corte.push(s)
      crudos.push([...p, s])
    }
  }
  const largo = s + Math.hypot(crudos[0][0] - crudos[crudos.length - 1][0], crudos[0][1] - crudos[crudos.length - 1][1])
  // Remuestreo a pasos iguales: luego, buscar un punto es una cuenta y no una búsqueda.
  const T = m * N, puntos = new Float32Array(T * 2); crudos.push([...crudos[0].slice(0, 2), largo])
  for (let i = 0, k = 0; i < T; i++) {
    const x = i / T * largo; while (crudos[k + 1][2] < x) k++
    const u = (x - crudos[k][2]) / Math.max(1e-6, crudos[k + 1][2] - crudos[k][2])
    puntos[i * 2] = crudos[k][0] + (crudos[k + 1][0] - crudos[k][0]) * u; puntos[i * 2 + 1] = crudos[k][1] + (crudos[k + 1][1] - crudos[k][1]) * u
  }
  const E = ESPECIES[especie], marcas = ruta.map((p, i) => ({ s: corte[i], hace: p[2] ?? '' })).filter((x) => x.hace)
  const tramos: Tramo[] = []
  let total = 0
  if (anda) {
    // Cada tramo va de una parada a la siguiente; el recorrido empieza al salir de la primera.
    // Se para antes de darse la vuelta, no a medio giro: así se le ve de lado y no de espaldas.
    const perfil = (s: number) => { for (let q = s; q > s - largo * .16; q -= largo / T) { const a = Math.floor(((q / largo) % 1 + 1) % 1 * T) % T, b = (a + 1) % T, x = puntos[b * 2] - puntos[a * 2], y = puntos[b * 2 + 1] - puntos[a * 2 + 1]; if (Math.abs(x) > Math.abs(y) * 1.1) return q } return s }
    const paradas = ruta.map((p, i) => ({ p, s: perfil(corte[i]) })).filter((x) => x.p[3])
    paradas.forEach((x, i) => {
      const lleva = guia?.tramos[i]
      if (lleva) {
        // Las crías van al compás de la madre: mismas paradas a la vez, y si se quedan atrás, corren.
        const s1 = i + 1 < paradas.length ? paradas[i + 1].s : x.s + largo - (x.s - paradas[0].s), v = (s1 - x.s) / (lleva.dura - FRENA)
        tramos.push({ ...lleva, s0: x.s, s1, v, corre: Boolean(E.trote) && v > talla * E.paso * 1.8, hace: paradas[(i + 1) % paradas.length].p[2] ?? 'quieto' }); total = guia.total
        return
      }
      const y = paradas[(i + 1) % paradas.length], s1 = i + 1 < paradas.length ? y.s : y.s + largo, corre = x.p[4] === 'corre', v = talla * (corre ? E.trote ?? E.paso : E.paso)
      const dura = Math.max((s1 - x.s) / v + FRENA, FRENA * 2), para = y.p[3]!
      tramos.push({ t0: total, s0: x.s, s1, dura, v: (s1 - x.s) / (dura - FRENA), corre, hace: y.p[2] ?? 'quieto', para }); total += dura + para
    })
  } else total = largo / (talla * E.paso)
  return { largo, puntos, tramos, total, marcas }
}

export const sitio = (g: Guion, s: number): [number, number] => {
  const T = g.puntos.length / 2, x = ((s / g.largo) % 1 + 1) % 1 * T, i = Math.floor(x) % T, j = (i + 1) % T, u = x - Math.floor(x), p = g.puntos
  return [p[i * 2] + (p[j * 2] - p[i * 2]) * u, p[i * 2 + 1] + (p[j * 2 + 1] - p[i * 2 + 1]) * u]
}

/** En qué anda un animal de tierra en el segundo `t` de su guion. */
export function escribe(g: Guion, t: number) {
  const r = ((t % g.total) + g.total) % g.total, c = g.tramos.find((x) => r < x.t0 + x.dura + x.para) ?? g.tramos[0], u = r - c.t0
  if (u >= c.dura) return { s: c.s1, anda: 0, corre: c.corre, hace: c.hace, desde: u - c.dura, gesto: suave(.05, .6, u - c.dura) * suave(c.para, c.para - .5, u - c.dura) }
  // Arranca y frena poco a poco: la zancada sigue a la distancia recorrida.
  const d = u < FRENA ? u * u / (2 * FRENA) : u < c.dura - FRENA ? u - FRENA / 2 : c.dura - FRENA - (c.dura - u) ** 2 / (2 * FRENA)
  return { s: c.s0 + d * c.v, anda: entre(Math.min(u, c.dura - u) / FRENA), corre: c.corre, hace: '', desde: 0, gesto: 0 }
}

/** Altura de un animal marino a lo largo de su ruta: nada bajo el agua y sube en las marcas. En largos de cuerpo. */
export function altura(g: Guion, s: number, talla: number) {
  let h = -.34
  for (const m of g.marcas) {
    const salta = m.hace === 'salta', W = talla * (salta ? 1.45 : 1.9), d = ((s - m.s) % g.largo + g.largo * 1.5) % g.largo - g.largo / 2
    if (Math.abs(d) < W) h = Math.max(h, -.34 + (salta ? 1.0 : .47) * Math.cos(d / W * Math.PI / 2) ** 2)
  }
  return h * talla
}
