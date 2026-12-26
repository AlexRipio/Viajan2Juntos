/*
 * Lo que el planificador necesita saber de un destino para repartir las noches (src/lib/planear.ts).
 * Las paradas y los hoteles son los de su guía: aquí solo se citan por su id y por su nombre.
 */
export type Tramo = {
  /** Id de la parada en la guía. */
  parada: string
  /** Nombre corto para la ruta. */
  nombre: string
  /** Dónde buscar cama. */
  zona: string
  /** Qué hacer cada día; el primero es el de llegada. Si hay más noches que días, se repite el último. */
  dias: string[]
}

export type Variante = {
  /** Meses del 1 al 12 en los que se usa. */
  meses: number[]
  aviso?: string
  /** En el orden en que se recorren. */
  tramos: Tramo[]
  /**
   * De lo imprescindible a lo que se añade si hay noches. Cada paso entra entero o no entra;
   * con `si`, solo cuando esa parada ya está en la ruta.
   */
  crece: { noches: Record<string, number>; si?: string }[]
}

export type Precio = 'barato' | 'medio' | 'especial'

export type Plan = {
  aeropuerto: { iata: string; nombre: string }
  /** Días que pasan entre salir de casa y aterrizar. */
  aterriza: number
  noches: [min: number, max: number]
  variantes: Variante[]
  /** Cómo se va de una parada a la siguiente: «kandy>ella». El aeropuerto es «avion». */
  traslados: Record<string, string>
  /** Hotel de la guía para cada bolsillo. Sin ninguno, se enseña la zona ordenada por precio. */
  camas: Record<string, Partial<Record<Precio, string>>>
  /** En euros. La cama, por habitación doble y noche (mínimo y, si se sabe, máximo); la comida, por persona y día; el coche, por traslado. */
  gastos: { cama: Record<Precio, number[]>; comida: [number, number]; coche: number; aparte: string }
  papeles: { titulo: string; texto: string; enlace?: [texto: string, url: string] }[]
}
