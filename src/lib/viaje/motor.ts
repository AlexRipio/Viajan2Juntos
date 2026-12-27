import { abierto } from './abierto'
import { deGuia, type DeGuia } from './de-guia'
import type { Pedido } from './tipos'
import { NoSale, type Cambios, type Vista } from './vista'

export type Encargo = { pedido: Pedido; cambios: Cambios; guia?: DeGuia }
export type Respuesta = { vista: Vista } | { fallo: string }

/** Monta el viaje: con el plan de nuestra guía si la hay, y si no, con los datos abiertos. */
export async function montar({ pedido, cambios, guia }: Encargo): Promise<Respuesta> {
  const lugar = pedido.lugar!
  try {
    return { vista: guia ? deGuia(lugar.id, lugar.nombre, pedido, cambios, guia) : await abierto(pedido, cambios) }
  } catch (error) {
    if (error instanceof NoSale) return { fallo: error.message }
    console.error(error)
    return { fallo: 'No he podido traer los datos de ese sitio. Mira tu conexión y prueba otra vez.' }
  }
}
