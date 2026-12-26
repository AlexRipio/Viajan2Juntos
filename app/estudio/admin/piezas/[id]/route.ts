import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noEncontrado, texto } from '@/data/estudio-http'
import { avisarPronto } from '@/data/estudio-reparto'
import { borrarPieza, fechaValida, guardarPieza, guardarPlan, horaValida, idValido, leerPieza, marcarAnterior, MAX_LAMINAS, quitarPlan, versionValida, reservado, type Pieza } from '@/data/estudio-store'

/** El aviso espera a que acabe la tanda de subidas. */
export const maxDuration = 120

type Contexto = { params: Promise<{ id: string }> }
type Registro = Record<string, unknown>

const lista = (valor: unknown, max: number): Registro[] =>
  Array.isArray(valor)
    ? valor.slice(0, max).filter((x): x is Registro => Boolean(x) && typeof x === 'object')
    : []

export async function PUT(request: Request, { params }: Contexto) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  const version = texto(cuerpo?.version, 64)
  const titulo = texto(cuerpo?.titulo, 40)
  const laminas = lista(cuerpo?.laminas, MAX_LAMINAS).map((x) => ({ alt: texto(x.alt, 300), ...(x.nombre ? { nombre: texto(x.nombre, 40) } : {}) }))
  if (!cuerpo || !idValido(id) || reservado(id) || !versionValida(version) || !titulo || !laminas.length) {
    return json({ error: 'Pieza no válida' }, 400)
  }

  const ejemplo = cuerpo.ejemplo as Registro | undefined
  const de = texto(ejemplo?.de, 60)
  const opcion = Number(ejemplo?.opcion)
  if (cuerpo.tipo === 'ejemplo' && !(idValido(de) && Number.isInteger(opcion) && opcion > 0 && opcion <= MAX_LAMINAS)) {
    return json({ error: 'Falta de qué estilo y opción es el ejemplo' }, 400)
  }

  const pieza: Pieza = {
    id,
    version,
    titulo,
    subtitulo: texto(cuerpo.subtitulo, 80),
    texto: texto(cuerpo.texto, 4000),
    etiquetas: texto(cuerpo.etiquetas, 500),
    datos: lista(cuerpo.datos, 3).map((x) => ({ valor: texto(x.valor, 12), nota: texto(x.nota, 30) })),
    laminas,
    subida: new Date().toISOString(),
    ...(cuerpo.tipo === 'estilo' ? { tipo: 'estilo' as const } : {}),
    ...(cuerpo.tipo === 'ejemplo' ? { tipo: 'ejemplo' as const, ejemplo: { de, opcion } } : {}),
  }
  return conAlmacen(async () => {
    if (!(await guardarPieza(pieza))) return json({ error: 'Faltan láminas por subir' }, 409)
    avisarPronto()
    return json({ pieza })
  })
}

/** Cambia lo que acompaña a la pieza sin tocar su versión: la decisión se conserva. */
export async function PATCH(request: Request, { params }: Contexto) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  if (!idValido(id)) return noEncontrado()
  const { anterior, plan } = cuerpo ?? {}
  const cambiaAnterior = anterior === null || fechaValida(anterior)
  const { fecha, hora } = (plan ?? {}) as Registro
  const nuevo = fechaValida(fecha) && horaValida(hora) ? { fecha, hora, programada: false } : null
  if (!cambiaAnterior && plan !== null && !nuevo) return json({ error: 'Nada que cambiar' }, 400)
  return conAlmacen(async () => {
    if (!(await leerPieza(id))) return noEncontrado()
    if (cambiaAnterior) await marcarAnterior(id, anterior)
    if (plan === null) await quitarPlan(id)
    if (nuevo && !(await guardarPlan(id, nuevo))) return json({ error: 'Ese día está completo' }, 409)
    return json({ id })
  })
}

export async function DELETE(request: Request, { params }: Contexto) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id } = await params
  if (!idValido(id)) return noEncontrado()
  return conAlmacen(async () => {
    await borrarPieza(id)
    return json({ borrada: id })
  })
}
