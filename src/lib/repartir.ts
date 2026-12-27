import type { Gusto, Visita } from '../data/planes/tipos'

/** Una visita colocada: en qué mitad de día empieza y lo que cuesta ese día. */
export type Colocada = { visita: Visita; hueco: number; entradas: number }

type Condiciones = {
  /** Día de llegada, AAAA-MM-DD. */
  llegada: string
  noches: number
  mes: number
  gustos: Gusto[]
  con: string[]
  /** Cuánto pesa cada euro de entrada. */
  euro: number
}

/** El viaje se parte en mitades de día: la tarde de llegada (0), las mañanas y tardes de los días enteros y la mañana de la vuelta. */
export const diaDe = (hueco: number) => Math.floor((hueco + 1) / 2)
export const esTarde = (hueco: number) => hueco % 2 === 0

/*
 * Reparte las visitas de una ciudad: cuáles, qué día y si por la mañana o por la tarde, sin caer en un día de cierre.
 * Puntúa lo que aporta cada una según la época y los gustos, menos lo que cuesta, y suma un poco si las dos del día están cerca.
 * Va guardando el mejor final para cada situación (programación dinámica), así que el resultado es el mejor de todos los repartos.
 */
export function repartir(visitas: Visita[], { llegada, noches, mes, gustos, con, euro }: Condiciones): { colocadas: Colocada[]; formas: number; /** Las que podrían ir algún día. */ caben: Set<string> } {
  const huecos = noches * 2
  const semana = (dia: number) => (new Date(llegada).getUTCDay() + dia) % 7
  const abiertas = visitas.filter((v) => !v.fuera?.meses.includes(mes))

  /** Lo que cuesta en ese hueco, o `null` si ahí no puede ir. */
  const precioEn = (v: Visita, hueco: number): number | null => {
    const mitades = v.mitades ?? 1
    const dia = diaDe(hueco)
    if (mitades > 1 && (esTarde(hueco) || hueco + mitades > huecos - 1)) return null
    if (mitades === 1 && v.cuando && (v.cuando === 'tarde') !== esTarde(hueco)) return null
    // Recién llegado o a punto de volar no se sale de excursión.
    if (v.zona === 'fuera' && (hueco === 0 || hueco === huecos - 1)) return null
    if (v.cierra?.includes(semana(dia))) return null
    return v.gratis?.includes(semana(dia)) && esTarde(hueco) ? 0 : v.entradas
  }
  const valorEn = (v: Visita, hueco: number, precio: number) => {
    const gusto = gustos.length ? 0.5 + 1.2 * Math.max(...gustos.map((g) => v.gustos[g] ?? 0)) : 1
    const epoca = v.floja?.meses.includes(mes) ? v.floja.por : 1
    // La tarde de llegada se aprovecha a medias y la mañana de la vuelta depende del vuelo: lo mejor va en los días enteros.
    const suelto = hueco === 0 ? 0.6 : hueco === huecos - 1 ? 0.25 : 1
    // A igualdad, antes lo que más vale; y lo que se ha pedido entra siempre que quepa.
    return v.valor * gusto * epoca * suelto * (1 - hueco * 0.004) - precio * euro + (con.includes(v.id) ? 1000 : 0)
  }

  // En cada hueco, las visitas que pueden ir, con lo que cuestan y lo que aportan.
  const opciones = Array.from({ length: huecos }, (_, hueco) => abiertas.flatMap((visita, i) => {
    const entradas = precioEn(visita, hueco)
    return entradas === null ? [] : [{ i, visita, entradas, valor: valorEn(visita, hueco, entradas), sigue: hueco + (visita.mitades ?? 1) }]
  }))

  const mejores = new Map<number, { puntos: number; toca: number }>()
  // De la visita anterior solo importa el barrio, y solo por la tarde.
  const vecina = (hueco: number, i: number) => (esTarde(hueco) ? i : -1)
  const clave = (hueco: number, previa: number, usadas: number) => (usadas * 32 + previa + 1) * 32 + hueco
  const mejor = (hueco: number, previa: number, usadas: number): { puntos: number; toca: number } => {
    if (hueco >= huecos) return { puntos: 0, toca: -1 }
    const k = clave(hueco, previa, usadas)
    const hecho = mejores.get(k)
    if (hecho) return hecho
    let gana = { puntos: -Infinity, toca: -1 }
    for (const { i, visita, valor, sigue } of opciones[hueco]) {
      if (usadas & (1 << i) || valor <= 0) continue
      const cerca = previa >= 0 && abiertas[previa].zona === visita.zona ? 1.2 : 0
      const puntos = valor + cerca + mejor(sigue, visita.mitades ? -1 : vecina(sigue, i), usadas | (1 << i)).puntos
      if (puntos > gana.puntos) gana = { puntos, toca: i }
    }
    // Rato libre, solo si no queda nada que merezca la pena.
    if (gana.toca < 0) gana = { puntos: mejor(hueco + 1, -1, usadas).puntos, toca: -1 }
    mejores.set(k, gana)
    return gana
  }

  const cuentas = new Map<number, number>()
  const formas = (hueco: number, usadas: number): number => {
    if (hueco >= huecos) return 1
    const k = clave(hueco, -1, usadas)
    const hecho = cuentas.get(k)
    if (hecho !== undefined) return hecho
    let total = 0
    for (const { i, sigue } of opciones[hueco]) if (!(usadas & (1 << i))) total += formas(sigue, usadas | (1 << i))
    total ||= formas(hueco + 1, usadas)
    cuentas.set(k, total)
    return total
  }

  const colocadas: Colocada[] = []
  for (let hueco = 0, previa = -1, usadas = 0; hueco < huecos;) {
    const { toca } = mejor(hueco, previa, usadas)
    if (toca < 0) { hueco++; previa = -1; continue }
    const visita = abiertas[toca]
    colocadas.push({ visita, hueco, entradas: precioEn(visita, hueco)! })
    hueco += visita.mitades ?? 1
    previa = visita.mitades ? -1 : vecina(hueco, toca)
    usadas |= 1 << toca
  }
  return { colocadas, formas: formas(0, 0), caben: new Set(opciones.flat().map(({ visita }) => visita.id)) }
}
