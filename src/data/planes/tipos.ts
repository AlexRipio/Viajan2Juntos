/*
 * Lo que el planificador necesita saber de un destino (src/lib/planear.ts).
 * Las paradas y los hoteles son los de su guía: aquí solo se citan por su id y por su nombre.
 * Los importes son en euros y orientativos.
 */
export type Precio = 'barato' | 'medio' | 'especial'
export type Gusto = 'playa' | 'naturaleza' | 'cultura'

export type Tramo = {
  /** Id de la parada en la guía. */
  parada: string
  /** Nombre corto para la ruta. */
  nombre: string
  /** Dónde buscar cama. */
  zona: string
  noches: [min: number, max: number]
  /** Criterio nuestro: cuánto suma al viaje quedarse el mínimo de noches, una más, dos más… Cada noche suma menos que la anterior. */
  valor: number[]
  /** Noche de paso que no se puede quitar y que no está en la guía. */
  fija?: true
  /** De 0 a 1, cuánto tiene de cada cosa. */
  gustos: Partial<Record<Gusto, number>>
  /** Meses en los que no se propone, y por qué. */
  fuera?: { meses: number[]; porque: string }
  /** Meses en los que apetece menos: el valor se multiplica por `por`. */
  floja?: { meses: number[]; por: number }
  /** Qué hacer cada día y cuánto cuestan sus entradas por persona. El primero es el de llegada; si faltan días, se repite el último. */
  dias: [plan: string, entradas: number][]
  /** Hotel de la guía para cada bolsillo y precio de la doble por noche. Sin nombre, se busca la zona; `busca`, si cae fuera de ella. */
  camas: Record<Precio, { hotel?: string; precio: number; busca?: string }>
}

export type Salto = {
  horas: number
  texto: string
  /** Precio del coche con conductor, hasta cuatro personas. */
  coche: number
  /** Billete por persona cuando lo bueno es ir en tren también si llevas coche. */
  tren?: number
  /** En transporte público, por persona. */
  publico: { horas: number; texto: string; precio: number }
}

/** Algo que hacer en una ciudad. El día se parte en dos mitades, mañana y tarde. */
export type Visita = {
  id: string
  nombre: string
  plan: string
  /** Por persona. */
  entradas: number
  /** Criterio nuestro, de 0 a 10. */
  valor: number
  /** Barrio: dos visitas del mismo barrio quedan mejor el mismo día. Con «fuera», es una excursión y nunca va el día de llegada ni el de vuelta. */
  zona: string
  gustos: Partial<Record<Gusto, number>>
  /** Solo por la mañana o solo por la tarde. */
  cuando?: 'mañana' | 'tarde'
  /** Mitades de día que ocupa, si es más de una; empieza siempre por la mañana. */
  mitades?: number
  /** Qué se hace los días siguientes al primero, si dura varios. */
  siguen?: string[]
  /** Noches que se duerme fuera; ya van en `entradas`. */
  nochesFuera?: number
  /** Días de la semana en que cierra; el domingo es 0. */
  cierra?: number[]
  /** Días de la semana en que no se paga por la tarde. */
  gratis?: number[]
  fuera?: { meses: number[]; porque: string }
  floja?: { meses: number[]; por: number }
}

export type Plan = {
  aeropuerto: { iata: string; nombre: string }
  /** Aeropuerto de vuelta, si no es el de llegada. */
  vuelve?: { iata: string; nombre: string }
  /** Días que pasan entre salir de casa y aterrizar. */
  aterriza: number
  noches: [min: number, max: number]
  /** En el orden en que se recorren. En una ciudad hay una sola, sin `valor` ni `dias`, y mandan las `visitas`. */
  paradas: Tramo[]
  /** Trayectos posibles, «kandy>ella»; el aeropuerto es «avion». Lo que no está aquí no se propone. */
  saltos: Record<string, Salto>
  visitas?: Visita[]
  /** Cómo se mueve uno, si no es en autobús y tren o en coche con conductor. */
  medios?: { publico: string; coche: string }
  /** Destinos donde sin coche no se llega: todas las opciones van con él. */
  soloCoche?: true
  /** Lo que se gasta en moverse cada día: el coche, hasta cuatro personas; el transporte público, por persona. */
  porDia?: { publico: number; coche: number }
  /** Meses en que suben las camas, y cuánto: estimación nuestra. */
  alta?: { meses: number[]; por: number }
  /** Para ir sin avión. */
  sinAvion?: { titulo: string; texto: string; url: string }
  avisos: { meses: number[]; texto: string }[]
  /** Qué pasa los días de luna llena, si pasa algo. */
  lunaLlena?: string
  /** Comer, por persona y día. */
  comida: Record<Precio, number>
  papeles: { titulo: string; texto: string; enlace?: [texto: string, url: string] }[]
}
