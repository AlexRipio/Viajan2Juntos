import type { Gusto } from '../../data/planes/tipos'

/** [latitud, longitud] */
export type Punto = [number, number]
export type Ritmo = 'tranquilo' | 'normal' | 'intenso'

export type Lugar = {
  /** Lo que va en la dirección: el slug de la guía, «pais:PT» o país y número de Wikidata, «PT:597». */
  id: string
  nombre: string
  /** Lo que ayuda a distinguirlo: «Portugal», «ciudad de Italia». */
  que: string
  en: Punto
  tipo: 'guia' | 'pais' | 'zona' | 'ciudad'
  /** Código ISO de dos letras. */
  cc?: string
  /** Código ISO numérico, el del globo. */
  num?: number
  color?: string
}

export type Pedido = {
  lugar?: Lugar
  desde: string
  ida: string
  dias: number
  personas: number
  ritmo: Ritmo
  gustos: Gusto[]
  /** Entre todos y sin vuelos, tal como se escribe. */
  presupuesto: string
}
