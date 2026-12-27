import type { Gusto } from '../../data/planes/tipos'
import { km, traslado, type Suelo, type Traslado } from './geo'
import type { Punto, Ritmo } from './tipos'

/** Un sitio donde dormir dentro de un país o una región. */
export type Base = {
  id: string
  nombre: string
  que: string
  en: Punto
  /** De 0 a 10. */
  valor: number
  gustos: Partial<Record<Gusto, number>>
  tierra?: number
  tren?: boolean
  tz?: string
}
export type Etapa = { base: Base; noches: number } & Traslado
export type Ruta = { etapas: Etapa[]; vuelta: Traslado; horas: number; comparadas: number; /** Por cuál de las salidas se vuelve. */ salida: number; fuera: { base: Base; porque: string }[] }

const ritmos: Record<Ritmo, { hora: number; maleta: number; minimo: number }> = {
  tranquilo: { hora: 0.55, maleta: 2.6, minimo: 2 },
  normal: { hora: 0.36, maleta: 1.9, minimo: 1 },
  intenso: { hora: 0.26, maleta: 0.6, minimo: 1 },
}
/** Bases entre las que se busca. Con 14 hay 16.383 combinaciones, y de cada una se mira el mejor orden. */
export const MAX_BASES = 14

/** Lo que suma pasar `n` noches en un sitio: cada una aporta menos que la anterior, y los grandes aguantan más. */
const sumaNoches = (valor: number, n: number) => 1.3 * valor * (1 - Math.exp(-n / (0.5 + valor / 5)))
/** Dos bases así de juntas (en km) se ven durmiendo en una sola: cambiar de cama no aporta. */
const JUNTAS = 45
const encaja = (b: Base, gustos: Gusto[]) => (gustos.length ? 0.5 + 0.9 * Math.max(...gustos.map((g) => b.gustos[g] ?? 0)) : 1)

/*
 * La mejor ruta de todas: qué bases, en qué orden y cuántas noches en cada una.
 * Para cada grupo posible de bases se calcula el recorrido más corto que sale del aeropuerto y vuelve a él (programación dinámica de
 * Held y Karp) y se reparten las noches de una en una donde más suman, que con valores decrecientes da el reparto óptimo.
 */
export function mejorRuta(todas: Base[], { llegada, noches, ritmo, gustos, salidas = [], sin = [], con = [] }: { llegada: Suelo; /** Otros sitios por los que se puede volver a casa. */ salidas?: Suelo[]; noches: number; ritmo: Ritmo; gustos: Gusto[]; sin?: string[]; con?: string[] }): Ruta | null {
  const pesos = ritmos[ritmo]
  // En un viaje largo, una hora de camino pesa menos.
  const hora = pesos.hora * Math.max(0.4, Math.min(1.15, 6.5 / (noches + 2.5)))
  // Se compara con lo mejor que hay allí: en un país pequeño también merece la pena moverse.
  const notas = todas.map((b) => b.valor).sort((a, b) => b - a)
  const tope = Math.max(1, (notas[0] + (notas[2] ?? notas[0])) / 2)
  const vale = (b: Base) => 10 * Math.min(1.1, b.valor / tope) ** 2.4 * encaja(b, gustos)
  const bases = todas.filter((b) => !sin.includes(b.id)).sort((a, b) => Number(con.includes(b.id)) - Number(con.includes(a.id)) || vale(b) - vale(a)).slice(0, MAX_BASES)
  const n = bases.length
  if (!n || noches < 1) return null
  const valor = bases.map(vale)
  const entre = bases.map((a) => bases.map((b) => traslado(a, b).horas))
  const pista = bases.map((b) => traslado(llegada, b).horas)
  // Volver por otro aeropuerto suele costar más: tiene que ahorrar camino de verdad.
  const puertas = [llegada, ...salidas]
  const salir = bases.map((b, i) => puertas.reduce((m, p, k) => { const h = k ? traslado(b, p).horas + 2 : pista[i]; return h < m.h ? { h, k } : m }, { h: Infinity, k: 0 }))
  const pegadas = bases.map((a) => bases.reduce((m, b, j) => (a !== b && km(a.en, b.en) < JUNTAS ? m | (1 << j) : m), 0))
  const grupos = 1 << n
  const obliga = bases.reduce((m, b, i) => (con.includes(b.id) ? m | (1 << i) : m), 0)
  const minimo = Math.min(pesos.minimo, Math.max(1, Math.floor(noches / Math.max(1, con.length))))
  const maxParadas = Math.max(1, Math.floor(noches / minimo))

  const horas = new Float32Array(grupos * n).fill(Infinity)
  const viene = new Int8Array(grupos * n).fill(-1)
  for (let i = 0; i < n; i++) horas[(1 << i) * n + i] = pista[i]
  let gana = { puntos: -Infinity, grupo: 0, ultima: 0, reparto: [] as number[] }
  let comparadas = 0

  for (let g = 1; g < grupos; g++) {
    const dentro: number[] = []
    for (let i = 0; i < n; i++) if (g & (1 << i)) dentro.push(i)
    if (dentro.length > maxParadas) continue
    let ciclo = Infinity, ultima = 0
    for (const i of dentro) {
      const h = horas[g * n + i]
      if (h + salir[i].h < ciclo) { ciclo = h + salir[i].h; ultima = i }
      if (dentro.length < maxParadas) for (let j = 0; j < n; j++) {
        if (g & (1 << j)) continue
        const k = (g | (1 << j)) * n + j
        if (h + entre[i][j] < horas[k]) { horas[k] = h + entre[i][j]; viene[k] = i }
      }
    }
    if ((g & obliga) !== obliga) continue
    if (dentro.some((i) => pegadas[i] & g & ~obliga)) continue
    const reparto = dentro.map(() => minimo)
    let puntos = dentro.reduce((s, i) => s + sumaNoches(valor[i], minimo), 0)
    for (let quedan = noches - minimo * dentro.length; quedan > 0; quedan--) {
      let mejor = 0, suma = -1
      dentro.forEach((i, k) => { const x = sumaNoches(valor[i], reparto[k] + 1) - sumaNoches(valor[i], reparto[k]); if (x > suma) { suma = x; mejor = k } })
      reparto[mejor]++
      puntos += suma
    }
    puntos -= hora * ciclo + pesos.maleta * (dentro.length - 1)
    comparadas++
    if (puntos > gana.puntos) gana = { puntos, grupo: g, ultima, reparto }
  }
  if (gana.puntos === -Infinity) return null

  const orden: number[] = []
  for (let g = gana.grupo, i = gana.ultima; i >= 0;) { orden.unshift(i); const p = viene[g * n + i]; g &= ~(1 << i); i = p }
  const dentro = bases.flatMap((_, i) => (gana.grupo & (1 << i) ? [i] : []))
  // El mismo círculo se puede hacer en los dos sentidos: se empieza por el lado más cercano al aeropuerto.
  const salida = salir[gana.ultima].k
  if (!salida && pista[orden[0]] > pista[orden.at(-1)!]) orden.reverse()
  let previo: Suelo = llegada, total = 0
  const etapas = orden.map((i): Etapa => {
    const t = traslado(previo, bases[i])
    previo = bases[i]; total += t.horas
    return { base: bases[i], noches: gana.reparto[dentro.indexOf(i)], ...t }
  })
  const vuelta = traslado(previo, puertas[salida])
  total += vuelta.horas
  return {
    etapas, vuelta, horas: total, comparadas, salida,
    fuera: todas.filter((b) => !etapas.some((e) => e.base === b)).map((b) => ({ base: b, porque: sin.includes(b.id) ? 'La has quitado tú.' : desvio(b, etapas, llegada, puertas[salida]) })),
  }
}

/** Por qué se queda fuera: lo que alargaría el camino. */
function desvio(b: Base, etapas: Etapa[], llegada: Suelo, salida: Suelo) {
  const puntos: Suelo[] = [llegada, ...etapas.map((e) => e.base), salida]
  const extra = Math.min(...puntos.slice(1).map((p, i) => traslado(puntos[i], b).horas + traslado(b, p).horas - traslado(puntos[i], p).horas))
  return extra > 2.5 ? `Suma unas ${Math.round(extra)} h de camino.` : 'Queda cerca de la ruta, pero le quita noches a otra parada.'
}
