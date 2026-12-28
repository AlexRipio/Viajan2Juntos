import { AUTORES, esVideo, VIDEOS, type Autor, type EstiloCompleto, type Mensaje, type PiezaCompleta, type Videos } from '@/data/estudio-store'

/** Lo que alguien tiene por ver. Cada pieza sale una sola vez, por lo más importante. */
export type Novedad = {
  id: string
  tipo: 'hecho' | 'respuesta' | 'pareja' | 'estilo' | 'nuevo' | 'video' | 'calendario'
  fecha: string
  /** Solo en los recordatorios del calendario: qué falta. */
  falta?: string
}

const ORDEN: Novedad['tipo'][] = ['calendario', 'hecho', 'respuesta', 'estilo', 'video', 'pareja', 'nuevo']

/** Antes de esta fecha no se guardaba quién había abierto cada pieza: se da por visto. */
const DESDE = '2026-12-24T00:30:00.000Z'

type Datos = {
  piezas: PiezaCompleta[]
  estilos: EstiloCompleto[]
  web: Mensaje[]
  ideas: Mensaje[]
  videos: Videos | null
  /** Cuándo abrió cada persona cada pieza, con la clave «autor:id». */
  vistos: Record<string, string>
}

const EN_MADRID = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'medium' })
const HORA = 60 * 60 * 1000

/**
 * Lo que se ha quedado sin programar. Se mira dos veces al día: a las 10:00 el día en
 * curso y a las 18:00 el siguiente. Verlo lo apaga hasta la próxima vez.
 */
function recordatorio(piezas: PiezaCompleta[], ahora: Date): { fecha: string; falta: string } | null {
  const [hoy, reloj] = EN_MADRID.format(ahora).split(' ')
  const [hora, minuto, segundo] = reloj.split(':').map(Number)
  if (hora < 10) return null
  const tarde = hora >= 18
  const desde = new Date(ahora.getTime() - (hora - (tarde ? 18 : 10)) * HORA - (minuto * 60 + segundo) * 1000)
  desde.setMilliseconds(0)
  const dia = tarde ? new Date(Date.parse(`${hoy}T12:00:00Z`) + 24 * HORA).toISOString().slice(0, 10) : hoy
  const suyas = piezas.filter(({ plan }) => plan?.fecha === dia)
  const sinDia = piezas.filter(({ plan, anterior, decision }) => decision.estado === 'aprobada' && !plan && !anterior).length
  const cuando = tarde ? 'Mañana' : 'Hoy'
  const falta = !suyas.length ? `${cuando} no hay nada programado`
    : suyas.some(({ decision }) => decision.estado !== 'aprobada') ? `${cuando} sale un álbum sin visto bueno`
      : tarde && sinDia ? (sinDia === 1 ? 'Un álbum aprobado no tiene día' : `${sinDia} álbumes aprobados no tienen día`) : ''
  return falta ? { fecha: desde.toISOString(), falta } : null
}

export function novedadesDe(autor: Autor, { piezas, estilos, web, ideas, videos, vistos }: Datos, ahora = new Date()): Novedad[] {
  const lista: Novedad[] = []
  const mirar = (id: string, posibles: [Novedad['tipo'], string | false | undefined][]) => {
    const visto = vistos[`${autor}:${id}`] ?? DESDE
    const nueva = posibles.find(([, fecha]) => fecha && fecha > visto)
    if (nueva) lista.push({ id, tipo: nueva[0], fecha: nueva[1] as string })
  }
  const respuesta = (hilo: Mensaje[]) => hilo.at(-1)?.de === 'claude' && hilo.at(-1)?.fecha
  const dePareja = (hilo: Mensaje[]) => hilo.findLast(({ de, autor: suyo }) => de === 'equipo' && suyo && suyo !== autor)?.fecha

  for (const { id, subida, hilo, hecho, decision } of piezas) {
    const pendiente = decision.estado === 'pendiente'
    mirar(id, [
      ['hecho', hecho?.fecha],
      ['respuesta', respuesta(hilo)],
      ['pareja', decision.estado === 'aprobada' && decision.autor && decision.autor !== autor && decision.fecha],
      ['pareja', dePareja(hilo)],
      ['nuevo', pendiente && subida],
    ])
  }
  // Con el estilo ya elegido, sus carruseles de prueba dejan de ser algo por ver.
  const elegidos = new Set(estilos.filter(({ decision }) => decision.estado === 'aprobada').map(({ id }) => id))
  for (const { id, tipo, ejemplo, subida, hilo, decision } of estilos) {
    const porElegir = decision.estado === 'pendiente' && !elegidos.has(ejemplo?.de ?? '')
    mirar(id, [
      ['respuesta', respuesta(hilo)],
      [tipo === 'ejemplo' ? 'nuevo' : 'estilo', porElegir && subida],
      ['pareja', decision.autor !== autor && decision.fecha],
      ['pareja', dePareja(hilo)],
    ])
  }
  mirar('web', [['respuesta', respuesta(web)], ['pareja', dePareja(web)]])
  // Cada idea lleva su conversación: cuenta cualquier respuesta, no solo la última.
  const contestado = (hilo: Mensaje[]) => hilo.findLast(({ de, texto, estado }) => de === 'claude' && (texto || estado))?.fecha
  const sueltas = ideas.filter(({ sobre }) => !esVideo(sobre))
  const deVideos = ideas.filter(({ sobre }) => esVideo(sobre))
  mirar('ideas', [['respuesta', contestado(sueltas)], ['pareja', dePareja(sueltas)]])
  // Las valora Andrea; Alex se entera cuando ella dice algo.
  mirar(VIDEOS, [['respuesta', contestado(deVideos)], ['video', autor === 'Andrea' && videos?.subida], ['pareja', dePareja(deVideos)]])
  const pendiente = recordatorio(piezas, ahora)
  if (pendiente && pendiente.fecha > (vistos[`${autor}:calendario`] ?? '')) lista.push({ id: 'calendario', tipo: 'calendario', ...pendiente })
  return lista.sort((a, b) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo) || b.fecha.localeCompare(a.fecha))
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const FRASES: Record<Exclude<Novedad['tipo'], 'calendario'>, (n: number) => string> = {
  hecho: (n) => plural(n, 'álbum con tus cambios hechos', 'álbumes con tus cambios hechos'),
  respuesta: (n) => plural(n, 'respuesta a tus notas', 'respuestas a tus notas'),
  estilo: (n) => plural(n, 'portada por elegir', 'portadas por elegir'),
  pareja: (n) => plural(n, 'cosa nueva', 'cosas nuevas'),
  video: () => 'Ideas de vídeos por valorar',
  nuevo: (n) => plural(n, 'álbum nuevo por ver', 'álbumes nuevos por ver'),
}

/** Un solo aviso para todo, sin nombrar los destinos: se lee con el móvil bloqueado. */
export function resumen(novedades: Novedad[], autor: Autor) {
  const otra = AUTORES.find((nombre) => nombre !== autor)
  const partes = ORDEN.flatMap((tipo) => {
    const suyas = novedades.filter((una) => una.tipo === tipo)
    if (!suyas.length) return []
    return tipo === 'calendario' ? [suyas[0].falta ?? ''] : [FRASES[tipo](suyas.length) + (tipo === 'pareja' ? ` de ${otra}` : '')]
  })
  return { titulo: partes[0], texto: partes.length > 1 ? `Y también: ${partes.slice(1).join(', ')}.` : 'Toca para verlo.' }
}
