import { sumar } from '../planear'

export const hoy = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10) }
/** Un sábado de aquí a dos meses: algo sensato con lo que empezar. */
export function salidaInicial() {
  const d = sumar(hoy(), 60)
  return sumar(d, (6 - new Date(d).getUTCDay() + 7) % 7)
}
