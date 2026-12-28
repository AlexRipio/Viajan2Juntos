import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noEncontrado } from '@/data/estudio-http'
import { guardarHashtags, idValido } from '@/data/estudio-store'

const MAX_PIEZAS = 300
const MAX_POR_PIEZA = 5
const HASHTAG = /^#[\p{L}\p{N}_]{1,60}$/u

/** Los hashtags que se publican con cada pieza. Sustituye la lista entera; no toca versiones, decisiones ni fechas, y no avisa a nadie. */
export async function PUT(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const piezas = (await cuerpoJson(request))?.piezas
  if (!piezas || typeof piezas !== 'object' || Array.isArray(piezas)) return json({ error: 'Falta la lista' }, 400)
  const lista = Object.entries(piezas).map(([id, valor]) => [id, typeof valor === 'string' ? valor.trim().split(/\s+/) : []] as const)
  const malas = lista.filter(([id, suyos]) => !idValido(id) || suyos.length > MAX_POR_PIEZA || new Set(suyos).size !== suyos.length || !suyos.length || !suyos.every((uno) => HASHTAG.test(uno)))
  if (!lista.length || lista.length > MAX_PIEZAS || malas.length) return json({ error: `Lista no válida: ${malas.map(([id]) => id).join(', ').slice(0, 300)}` }, 400)
  return conAlmacen(async () => {
    await guardarHashtags(Object.fromEntries(lista.map(([id, suyos]) => [id, suyos.join(' ')])))
    return json({ piezas: lista.length })
  })
}
