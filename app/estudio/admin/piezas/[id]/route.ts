import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noEncontrado, texto } from '@/data/estudio-http'
import { borrarPieza, guardarPieza, idValido, MAX_LAMINAS, versionValida, type Pieza, WEB } from '@/data/estudio-store'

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
  if (!cuerpo || !idValido(id) || id === WEB || !versionValida(version) || !titulo || !laminas.length) {
    return json({ error: 'Pieza no válida' }, 400)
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
  }
  return conAlmacen(async () =>
    (await guardarPieza(pieza)) ? json({ pieza }) : json({ error: 'Faltan láminas por subir' }, 409),
  )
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
