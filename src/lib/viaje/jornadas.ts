import type { Gusto } from '../../data/planes/tipos'
import { moverse, type Tramo } from './geo'
import type { Punto, Ritmo } from './tipos'

/*
 * Reparte lo que hay que ver en una zona entre los días que se pasan allí.
 *
 * Cada sitio vale lo que interesa a la gente, ajustado a los gustos, a la hora a la que tocaría y a lo que ya se ha visto (la cuarta iglesia
 * cuenta menos que la primera). A eso se le resta el tiempo que se pierde yendo de uno a otro. Empieza metiendo cada sitio donde más suma
 * y después deshace y rehace trozos del viaje cientos de veces, quedándose con lo que mejora. Es determinista: el mismo encargo da
 * siempre el mismo viaje, y por eso un enlace compartido enseña lo mismo a los dos.
 */

export type Clase = 'museo' | 'templo' | 'monumento' | 'ruinas' | 'plaza' | 'mirador' | 'parque' | 'naturaleza' | 'playa' | 'mercado' | 'ocio' | 'barrio' | 'puente' | 'pueblo'

export type Interes = {
  id: string
  nombre: string
  /** Qué es, en pocas palabras. */
  que: string
  en: Punto
  clase: Clase
  /** De 0 a 10. */
  valor: number
  /** Puesto entre lo más conocido de la zona, empezando por el 1. */
  puesto: number
  /** Lo nombra la guía libre de la zona. */
  citado: boolean
}

/** Lo que se tarda en ver cada cosa, sin prisa pero sin pausa, y con qué gusto encaja. Criterio nuestro. */
export const clases: Record<Clase, { min: number; gustos: Partial<Record<Gusto, number>>; dentro?: true }> = {
  museo: { min: 120, gustos: { cultura: 1 }, dentro: true },
  templo: { min: 45, gustos: { cultura: 1 }, dentro: true },
  monumento: { min: 60, gustos: { cultura: 1 } },
  ruinas: { min: 90, gustos: { cultura: 1, naturaleza: 0.2 } },
  plaza: { min: 30, gustos: { cultura: 0.7 } },
  mirador: { min: 45, gustos: { naturaleza: 0.7, cultura: 0.5 } },
  parque: { min: 60, gustos: { naturaleza: 0.8 } },
  naturaleza: { min: 150, gustos: { naturaleza: 1 } },
  playa: { min: 150, gustos: { playa: 1, naturaleza: 0.5 } },
  mercado: { min: 45, gustos: { cultura: 0.6 }, dentro: true },
  ocio: { min: 120, gustos: { cultura: 0.4 } },
  barrio: { min: 75, gustos: { cultura: 0.7 } },
  puente: { min: 25, gustos: { cultura: 0.5 } },
  pueblo: { min: 210, gustos: { cultura: 0.8, naturaleza: 0.4 } },
}

export const ritmos: Record<Ritmo, { abre: number; cierra: number; tope: number; pausa: number; estira: number }> = {
  tranquilo: { abre: 10 * 60, cierra: 18.5 * 60, tope: 4, pausa: 100, estira: 1.25 },
  normal: { abre: 9.5 * 60, cierra: 20 * 60, tope: 6, pausa: 75, estira: 1 },
  intenso: { abre: 8.5 * 60, cierra: 21.5 * 60, tope: 8, pausa: 50, estira: 0.85 },
}

export type Hueco = { fecha: string; /** Minutos desde medianoche. */ desde: number; hasta: number; pone?: number }
export type Parada = { sitio: Interes; llega: number; sale: number; tramo: Tramo }
export type Jornada = { hueco: Hueco; paradas: Parada[]; /** A qué hora se para a comer. */ come?: number; vuelve: number }
export type Reparto = { jornadas: Jornada[]; fuera: Interes[]; probadas: number }

type Condiciones = { centro: Punto; huecos: Hueco[]; ritmo: Ritmo; gustos: Gusto[]; calor: boolean; enCoche: boolean; con?: string[]; vueltas?: number }

export const encaje = (clase: Clase, gustos: Gusto[]) => (gustos.length ? 0.45 + 0.9 * Math.max(...gustos.map((g) => clases[clase].gustos[g] ?? 0)) : 1)

/** Lo que cambia el valor de un sitio según la hora a la que se llega. */
function aEsaHora(clase: Clase, llega: number, sale: number, { pone = 1170 }: Hueco, calor: boolean) {
  if (clase === 'mirador') return sale >= pone - 45 && llega <= pone + 10 ? 1.5 : llega > pone + 60 ? 0.6 : 0.9
  if (clase === 'museo' || clase === 'ruinas') return sale > 18.5 * 60 ? 0.25 : sale > 17.5 * 60 ? 0.75 : 1
  if (clase === 'templo') return sale > 19 * 60 ? 0.4 : 1
  if (clase === 'mercado') return llega < 13 * 60 ? 1.15 : 0.55
  if (clase === 'parque' || clase === 'naturaleza' || clase === 'playa' || clase === 'pueblo') {
    if (sale > pone + 15) return 0.25
    return calor && clase !== 'playa' && llega < 17 * 60 && sale > 13 * 60 ? 0.75 : 1
  }
  return 1
}

/** Lo que suma que un día tenga algo: mejor repartir que dejar uno vacío y otro lleno. */
const alegra = [0, 2.6, 4, 4.6]

/** Azar con semilla, para que salga siempre lo mismo. */
function dado(semilla: number) {
  let s = semilla >>> 0
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function repartirDias(sitios: Interes[], { centro, huecos, ritmo, gustos, calor, enCoche, con = [], vueltas = 900 }: Condiciones): Reparto {
  const { tope, pausa, estira } = ritmos[ritmo]
  const n = sitios.length
  const dura = sitios.map((s) => Math.round((clases[s.clase].min * estira) / 5) * 5)
  const base = sitios.map((s) => s.valor * encaje(s.clase, gustos) + (con.includes(s.id) ? 100 : 0))
  // La última fila y columna son el centro, de donde se sale y adonde se vuelve.
  const punto = [...sitios.map((s) => s.en), centro]
  const minutos = punto.map((a) => punto.map((b) => moverse(a, b, enCoche).min))
  let probadas = 0

  /** Puntos de un día con ese orden, o `null` si no cabe. */
  const puntuar = (orden: number[], h: Hueco): number | null => {
    probadas++
    if (!orden.length) return 0
    let t = h.desde, previa = n, puntos = alegra[Math.min(orden.length, 3)], andado = 0, comido = h.desde >= 15 * 60
    const vistas: Partial<Record<Clase, number>> = {}
    for (const i of orden) {
      const va = minutos[previa][i]
      t += va; andado += va
      if (!comido && t + dura[i] / 2 >= 13.75 * 60) { t += pausa; comido = true }
      const { clase } = sitios[i]
      // Lo repetido cansa: el segundo museo del día vale menos.
      const veces = (vistas[clase] = (vistas[clase] ?? 0) + 1) - 1
      puntos += base[i] * aEsaHora(clase, t, t + dura[i], h, calor) * (clases[clase].dentro || clase === 'monumento' ? 0.8 ** veces : 0.7 ** veces)
      t += dura[i]
      if (t > h.hasta) return null
      previa = i
    }
    const vuelve = minutos[previa][n]
    if (t + vuelve > h.hasta + 45) return null
    return puntos - (andado + vuelve) * (enCoche ? 0.024 : 0.035)
  }

  type Plan = { dias: number[][]; puntos: number[] }
  const total = (p: Plan) => p.puntos.reduce((a, b) => a + b, 0)
  const topeDe = (h: Hueco) => Math.max(1, Math.ceil((tope * (h.hasta - h.desde)) / (ritmos[ritmo].cierra - ritmos[ritmo].abre)))
  const topes = huecos.map(topeDe)

  /** Mete cada sitio suelto donde más suma, hasta que ninguno sume. */
  const rellenar = (p: Plan, azar?: () => number) => {
    const usados = new Set(p.dias.flat())
    const libres = sitios.map((_, i) => i).filter((i) => !usados.has(i))
    // Mejor hueco de cada sitio en cada día; al tocar un día solo se rehace su columna.
    const mejorEn = (i: number, d: number): [number, number] => {
      if (p.dias[d].length >= topes[d]) return [-Infinity, 0]
      let gana: [number, number] = [-Infinity, 0]
      for (let k = 0; k <= p.dias[d].length; k++) {
        const orden = [...p.dias[d].slice(0, k), i, ...p.dias[d].slice(k)]
        const pts = puntuar(orden, huecos[d])
        if (pts !== null && pts - p.puntos[d] > gana[0]) gana = [pts - p.puntos[d], k]
      }
      return gana
    }
    const tabla = libres.map((i) => huecos.map((_, d) => mejorEn(i, d)))
    for (;;) {
      let cual = -1, dia = -1, suma = 0.15
      tabla.forEach((fila, a) => fila?.forEach(([g], d) => { const x = g * (azar ? 0.85 + azar() * 0.3 : 1); if (x > suma) { suma = x; cual = a; dia = d } }))
      if (cual < 0) return
      const [g, k] = tabla[cual][dia]
      p.dias[dia] = [...p.dias[dia].slice(0, k), libres[cual], ...p.dias[dia].slice(k)]
      p.puntos[dia] += g
      tabla[cual] = []
      tabla.forEach((fila, a) => { if (fila.length) fila[dia] = mejorEn(libres[a], dia) })
    }
  }

  let mejor: Plan = { dias: huecos.map(() => []), puntos: huecos.map(() => 0) }
  rellenar(mejor)
  const azar = dado(n * 7919 + huecos.length * 104729 + Math.round(centro[0] * 1000))
  let actual = mejor
  for (let v = 0; v < vueltas && n > 1; v++) {
    const nuevo: Plan = { dias: actual.dias.map((d) => [...d]), puntos: [...actual.puntos] }
    const puestos = nuevo.dias.flat()
    if (!puestos.length) break
    // Se quita un puñado de sitios, unas veces vecinos y otras al azar, y se vuelve a llenar.
    const quita = new Set<number>()
    const semilla = puestos[Math.floor(azar() * puestos.length)]
    const cuantos = 1 + Math.floor(azar() * Math.min(6, puestos.length))
    if (azar() < 0.5) [...puestos].sort((a, b) => minutos[semilla][a] - minutos[semilla][b]).slice(0, cuantos).forEach((i) => quita.add(i))
    else while (quita.size < cuantos) quita.add(puestos[Math.floor(azar() * puestos.length)])
    nuevo.dias.forEach((d, i) => { if (d.some((x) => quita.has(x))) { nuevo.dias[i] = d.filter((x) => !quita.has(x)); nuevo.puntos[i] = puntuar(nuevo.dias[i], huecos[i]) ?? -Infinity } })
    if (nuevo.puntos.includes(-Infinity)) continue
    rellenar(nuevo, azar)
    // Al principio se admite empeorar un poco, para no quedarse atascado.
    const margen = 2.2 * (1 - v / vueltas)
    if (total(nuevo) > total(actual) - margen * azar()) actual = nuevo
    if (total(nuevo) > total(mejor) + 1e-9) mejor = nuevo
  }

  const usados = new Set(mejor.dias.flat())
  return {
    probadas,
    fuera: sitios.filter((_, i) => !usados.has(i)),
    jornadas: mejor.dias.map((orden, d): Jornada => {
      const hueco = huecos[d]
      let t = hueco.desde, previo = centro, comido = hueco.desde >= 15 * 60, come: number | undefined
      const paradas = orden.map((i): Parada => {
        const sitio = sitios[i]
        const tramo = moverse(previo, sitio.en, enCoche)
        t += tramo.min
        if (!comido && t + dura[i] / 2 >= 13.75 * 60) { come = t; t += pausa; comido = true }
        const llega = t
        t += dura[i]
        previo = sitio.en
        return { sitio, llega, sale: t, tramo }
      })
      return { hueco, paradas, come, vuelve: t + (orden.length ? moverse(previo, centro, enCoche).min : 0) }
    }),
  }
}
