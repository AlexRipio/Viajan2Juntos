import { after } from 'next/server'
import { resumen } from '@/data/estudio-novedades'
import { enviarAviso } from '@/data/estudio-push'
import { apuntarEnviado, AUTORES, leerAvisados, leerTodo, listarMoviles, llavesDeAvisos, marcarAvisado, olvidarMovil, soltarTurno, tomarTurno } from '@/data/estudio-store'

const horaMadrid = () => Number(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: 'numeric', hourCycle: 'h23' }).format(new Date()))

/** Manda como mucho un aviso por persona, y solo si hay algo nuevo desde el anterior. */
export async function repartirAvisos() {
  const moviles = await listarMoviles()
  const activados = Object.fromEntries(AUTORES.map((autor) => [autor, moviles.filter((movil) => movil.autor === autor).length]))
  // De noche no se molesta: lo que haya sale en la primera llamada de la mañana.
  if (horaMadrid() < 8) return { avisados: {}, activados, motivo: 'De noche no se avisa' }
  if (!moviles.length) return { avisados: {}, activados, motivo: 'Nadie ha activado los avisos' }
  const mirado = new Date().toISOString() // lo que llegue mientras se envía cuenta para el siguiente
  const [{ novedades }, avisados, llaves] = await Promise.all([leerTodo(), leerAvisados(), llavesDeAvisos()])
  const enviados: Record<string, number> = {}
  for (const autor of AUTORES) {
    const pendientes = novedades[autor]
    const suyos = moviles.filter((movil) => movil.autor === autor)
    if (!suyos.length || !pendientes.some(({ fecha }) => fecha > (avisados[autor] ?? ''))) continue
    const aviso = { ...resumen(pendientes, autor), total: pendientes.length }
    const resultados = await Promise.all(suyos.map(async ({ suscripcion }) => {
      const resultado = await enviarAviso(suscripcion, aviso, llaves)
      if (resultado === 'enviado') await apuntarEnviado(suscripcion.endpoint)
      if (resultado === 'caducada') await olvidarMovil(suscripcion.endpoint)
      return resultado
    }))
    enviados[autor] = resultados.filter((resultado) => resultado === 'enviado').length
    if (enviados[autor]) await marcarAvisado(autor, mirado)
  }
  return { avisados: enviados, activados }
}

/** Lo que se espera a que termine la tanda: varias subidas seguidas dan un solo aviso. */
const TANDA = 60

/** Avisa al terminar la tanda, sin hacer esperar a quien sube. Si falla, queda el repaso de cada hora. */
export function avisarPronto() {
  after(async () => {
    try {
      if (!(await tomarTurno(TANDA * 2))) return
      await new Promise((listo) => setTimeout(listo, TANDA * 1000))
      await soltarTurno()
      await repartirAvisos()
    } catch (error) {
      console.error('estudio avisos', error instanceof Error ? error.message : 'error desconocido')
    }
  })
}
