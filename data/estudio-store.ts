import { Redis } from '@upstash/redis'

/**
 * Almacén de la zona privada de revisión. Las piezas sin publicar viven solo en
 * Redis: nunca en el repositorio, que es público, ni en la carpeta public.
 */

export type EstadoPieza = 'pendiente' | 'cambios' | 'aprobada'

export type Pieza = {
  id: string
  version: string
  titulo: string
  subtitulo: string
  texto: string
  etiquetas: string
  datos: { valor: string; nota: string }[]
  laminas: { alt: string }[]
  subida: string
}

export type Decision = {
  estado: EstadoPieza
  version: string
  nota: string
  /** 0 cuando el comentario es sobre la pieza entera. */
  lamina: number
  fecha: string
}

export type PiezaConDecision = Pieza & { decision: Decision }

export const MAX_LAMINAS = 35
export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp']

const prefijo = 'viajan2juntos:estudio:v1'
const claves = {
  piezas: `${prefijo}:piezas`,
  decisiones: `${prefijo}:decisiones`,
  laminas: (id: string, version: string) => `${prefijo}:laminas:${id}:${version}`,
}

/** Las láminas subidas cuya pieza no llega a completarse caducan solas. */
const CADUCIDAD_BORRADOR = 24 * 60 * 60

export class SinAlmacen extends Error {}

function redis() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  if (!url || !token) throw new SinAlmacen('Redis no está configurado')
  return new Redis({ url, token })
}

export const idValido = (valor: string) => /^[a-z0-9][a-z0-9-]{0,59}$/.test(valor)
export const versionValida = (valor: string) => /^[a-f0-9]{8,64}$/.test(valor)

const sinDecidir = (version: string): Decision => ({
  estado: 'pendiente',
  version,
  nota: '',
  lamina: 0,
  fecha: '',
})

/** Una decisión solo vale para la versión que se vio al tomarla. */
function decisionVigente(pieza: Pieza, decision?: Decision | null) {
  return decision?.version === pieza.version ? decision : sinDecidir(pieza.version)
}

export async function listarPiezas(): Promise<PiezaConDecision[]> {
  const cliente = redis()
  const [piezas, decisiones] = await Promise.all([
    cliente.hgetall<Record<string, Pieza>>(claves.piezas),
    cliente.hgetall<Record<string, Decision>>(claves.decisiones),
  ])
  return Object.values(piezas ?? {})
    .map((pieza) => ({ ...pieza, decision: decisionVigente(pieza, decisiones?.[pieza.id]) }))
    .sort((a, b) => a.subida.localeCompare(b.subida))
}

export function leerPieza(id: string) {
  return redis().hget<Pieza>(claves.piezas, id)
}

export async function guardarDecision(id: string, decision: Decision) {
  await redis().hset(claves.decisiones, { [id]: decision })
}

export async function guardarLamina(
  id: string,
  version: string,
  n: number,
  tipo: string,
  contenido: Buffer,
) {
  const cliente = redis()
  const clave = claves.laminas(id, version)
  await cliente.hset(clave, { [n]: { tipo, base64: contenido.toString('base64') } })
  const publicada = await cliente.hget<Pieza>(claves.piezas, id)
  if (publicada?.version !== version) await cliente.expire(clave, CADUCIDAD_BORRADOR)
}

export function leerLamina(id: string, version: string, n: number) {
  return redis().hget<{ tipo: string; base64: string }>(claves.laminas(id, version), String(n))
}

/** Devuelve false si todavía falta por subir alguna lámina. */
export async function guardarPieza(pieza: Pieza) {
  const cliente = redis()
  const clave = claves.laminas(pieza.id, pieza.version)
  const subidas = new Set((await cliente.hkeys(clave)).map(String))
  if (pieza.laminas.some((_, i) => !subidas.has(String(i + 1)))) return false

  const anterior = await cliente.hget<Pieza>(claves.piezas, pieza.id)
  await cliente.persist(clave)
  await cliente.hset(claves.piezas, { [pieza.id]: pieza })
  if (anterior && anterior.version !== pieza.version) {
    await cliente.del(claves.laminas(pieza.id, anterior.version))
  }
  return true
}

export async function borrarPieza(id: string) {
  const cliente = redis()
  const pieza = await cliente.hget<Pieza>(claves.piezas, id)
  await cliente.hdel(claves.piezas, id)
  await cliente.hdel(claves.decisiones, id)
  if (pieza) await cliente.del(claves.laminas(id, pieza.version))
}

/** Cuenta un intento. Si el almacén falla, lanza: sin límite no se deja probar claves. */
export async function intentoPermitido(clave: string, limite: number, segundos: number) {
  const cliente = redis()
  const completa = `${prefijo}:intentos:${clave}`
  await cliente.set(completa, 0, { ex: segundos, nx: true })
  return (await cliente.incr(completa)) <= limite
}
