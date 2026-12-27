import type { Gusto } from '../../data/planes/tipos'
import { km, traslado } from './geo'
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
  foto?: string
  fichaFoto?: string
  url: string
}
export type Etapa = { base: Base; noches: number; horas: number; km: number; medio: 'avión' | 'carretera' }
export type Ruta = { etapas: Etapa[]; vuelta: { horas: number; km: number; medio: string }; horas: number; comparadas: number; fuera: { base: Base; porque: string }[] }

const ritmos: Record<Ritmo, { hora: number; maleta: number; minimo: number }> = {
  tranquilo: { hora: 0.55, maleta: 2.6, minimo: 2 },
  normal: { hora: 0.36, maleta: 1.5, minimo: 1 },
  intenso: { hora: 0.26, maleta: 0.6, minimo: 1 },
}
/** Bases entre las que se busca. Con 14 hay 16.383 combinaciones, y de cada una se mira el mejor orden. */
export const MAX_BASES = 14

/** Lo que suma pasar `n` noches en un sitio: cada una aporta menos que la anterior, y los grandes aguantan más. */
const sumaNoches = (valor: number, n: number) => valor * (1 - Math.exp(-n / (0.8 + valor / 10)))
/** Dos bases así de juntas (en km) se ven durmiendo en una sola: cambiar de cama no aporta. */
const JUNTAS = 45
const encaja = (b: Base, gustos: Gusto[]) => (gustos.length ? 0.5 + 0.9 * Math.max(...gustos.map((g) => b.gustos[g] ?? 0)) : 1)

/*
 * La mejor ruta de todas: qué bases, en qué orden y cuántas noches en cada una.
 * Para cada grupo posible de bases se calcula el recorrido más corto que sale del aeropuerto y vuelve a él (programación dinámica de
 * Held y Karp) y se reparten las noches de una en una donde más suman, que con valores decrecientes da el reparto óptimo.
 */
export function mejorRuta(todas: Base[], { llegada, noches, ritmo, gustos, sin = [], con = [] }: { llegada: Punto; noches: number; ritmo: Ritmo; gustos: Gusto[]; sin?: string[]; con?: string[] }): Ruta | null {
  const pesos = ritmos[ritmo]
  const vale = (b: Base) => b.valor * encaja(b, gustos)
  const bases = todas.filter((b) => !sin.includes(b.id)).sort((a, b) => Number(con.includes(b.id)) - Number(con.includes(a.id)) || vale(b) - vale(a)).slice(0, MAX_BASES)
  const n = bases.length
  if (!n || noches < 1) return null
  const valor = bases.map(vale)
  const entre = bases.map((a) => bases.map((b) => traslado(a.en, b.en).horas))
  const pista = bases.map((b) => traslado(llegada, b.en).horas)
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
      if (h + pista[i] < ciclo) { ciclo = h + pista[i]; ultima = i }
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
    puntos -= pesos.hora * ciclo + pesos.maleta * (dentro.length - 1)
    comparadas++
    if (puntos > gana.puntos) gana = { puntos, grupo: g, ultima, reparto }
  }
  if (gana.puntos === -Infinity) return null

  const orden: number[] = []
  for (let g = gana.grupo, i = gana.ultima; i >= 0;) { orden.unshift(i); const p = viene[g * n + i]; g &= ~(1 << i); i = p }
  const dentro = bases.flatMap((_, i) => (gana.grupo & (1 << i) ? [i] : []))
  // El mismo círculo se puede hacer en los dos sentidos: se empieza por el lado más cercano al aeropuerto.
  if (pista[orden[0]] > pista[orden.at(-1)!]) orden.reverse()
  let previo = llegada, total = 0
  const etapas = orden.map((i): Etapa => {
    const t = traslado(previo, bases[i].en)
    previo = bases[i].en; total += t.horas
    return { base: bases[i], noches: gana.reparto[dentro.indexOf(i)], ...t }
  })
  const vuelta = traslado(previo, llegada)
  total += vuelta.horas
  return {
    etapas, vuelta, horas: total, comparadas,
    fuera: todas.filter((b) => !etapas.some((e) => e.base === b)).map((b) => ({ base: b, porque: sin.includes(b.id) ? 'La has quitado tú.' : desvio(b, etapas, llegada) })),
  }
}

/** Por qué se queda fuera: lo que alargaría el camino. */
function desvio(b: Base, etapas: Etapa[], llegada: Punto) {
  const puntos = [llegada, ...etapas.map((e) => e.base.en), llegada]
  const extra = Math.min(...puntos.slice(1).map((p, i) => traslado(puntos[i], b.en).horas + traslado(b.en, p).horas - traslado(puntos[i], p).horas))
  return extra > 2.5 ? `Suma unas ${Math.round(extra)} h de camino.` : 'Queda cerca de la ruta, pero le quita noches a otra parada.'
}
