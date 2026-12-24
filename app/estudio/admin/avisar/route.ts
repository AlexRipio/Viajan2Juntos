import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { resumen } from '@/data/estudio-novedades'
import { enviarAviso } from '@/data/estudio-push'
import { AUTORES, leerAvisados, leerTodo, listarMoviles, llavesDeAvisos, marcarAvisado, olvidarMovil } from '@/data/estudio-store'

const horaMadrid = () => Number(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: 'numeric', hourCycle: 'h23' }).format(new Date()))

/** Manda como mucho un aviso por persona, y solo si hay algo nuevo desde el anterior. */
export async function POST(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  // De noche no se molesta: lo que haya sale en la primera llamada de la mañana.
  if (horaMadrid() < 8) return json({ avisados: {}, motivo: 'De noche no se avisa' })
  return conAlmacen(async () => {
    const moviles = await listarMoviles()
    if (!moviles.length) return json({ avisados: {}, motivo: 'Nadie ha activado los avisos' })
    const [{ novedades }, avisados, llaves] = await Promise.all([leerTodo(), leerAvisados(), llavesDeAvisos()])
    const enviados: Record<string, number> = {}
    for (const autor of AUTORES) {
      const pendientes = novedades[autor]
      const suyos = moviles.filter((movil) => movil.autor === autor)
      if (!suyos.length || !pendientes.some(({ fecha }) => fecha > (avisados[autor] ?? ''))) continue
      const aviso = { ...resumen(pendientes, autor), total: pendientes.length }
      const resultados = await Promise.all(suyos.map(async ({ suscripcion }) => {
        const resultado = await enviarAviso(suscripcion, aviso, llaves)
        if (resultado === 'caducada') await olvidarMovil(suscripcion.endpoint)
        return resultado
      }))
      enviados[autor] = resultados.filter((resultado) => resultado === 'enviado').length
      if (enviados[autor]) await marcarAvisado(autor)
    }
    return json({ avisados: enviados })
  })
}
