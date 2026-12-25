import { AUTORES, type Autor, type EstiloCompleto, type Mensaje, type PiezaCompleta } from '@/data/estudio-store'

/** Lo que alguien tiene por ver. Cada pieza sale una sola vez, por lo más importante. */
export type Novedad = {
  id: string
  tipo: 'hecho' | 'respuesta' | 'pareja' | 'estilo' | 'nuevo'
  fecha: string
}

const ORDEN: Novedad['tipo'][] = ['hecho', 'respuesta', 'estilo', 'pareja', 'nuevo']

/** Antes de esta fecha no se guardaba quién había abierto cada pieza: se da por visto. */
const DESDE = '2026-12-24T00:30:00.000Z'

type Datos = {
  piezas: PiezaCompleta[]
  estilos: EstiloCompleto[]
  web: Mensaje[]
  ideas: Mensaje[]
  /** Cuándo abrió cada persona cada pieza, con la clave «autor:id». */
  vistos: Record<string, string>
}

export function novedadesDe(autor: Autor, { piezas, estilos, web, ideas, vistos }: Datos): Novedad[] {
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
  mirar('ideas', [['respuesta', ideas.findLast(({ de }) => de === 'claude')?.fecha], ['pareja', dePareja(ideas)]])
  return lista.sort((a, b) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo) || b.fecha.localeCompare(a.fecha))
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const FRASES: Record<Novedad['tipo'], (n: number) => string> = {
  hecho: (n) => plural(n, 'álbum con tus cambios hechos', 'álbumes con tus cambios hechos'),
  respuesta: (n) => plural(n, 'respuesta a tus notas', 'respuestas a tus notas'),
  estilo: (n) => plural(n, 'portada por elegir', 'portadas por elegir'),
  pareja: (n) => plural(n, 'cosa nueva', 'cosas nuevas'),
  nuevo: (n) => plural(n, 'álbum nuevo por ver', 'álbumes nuevos por ver'),
}

/** Un solo aviso para todo, sin nombrar los destinos: se lee con el móvil bloqueado. */
export function resumen(novedades: Novedad[], autor: Autor) {
  const otra = AUTORES.find((nombre) => nombre !== autor)
  const partes = ORDEN.map((tipo) => [tipo, novedades.filter((una) => una.tipo === tipo).length] as const)
    .filter(([, n]) => n).map(([tipo, n]) => FRASES[tipo](n) + (tipo === 'pareja' ? ` de ${otra}` : ''))
  return { titulo: partes[0], texto: partes.length > 1 ? `Y también: ${partes.slice(1).join(', ')}.` : 'Toca para verlo.' }
}
