import { randomUUID } from 'crypto'
import { Redis } from '@upstash/redis'
import { credencialesRedis } from '@/data/redis-env'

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

/** Quién firma. Es una etiqueta que se elige al entrar, no una identidad comprobada. */
export const AUTORES = ['Alex', 'Andrea'] as const
export type Autor = (typeof AUTORES)[number]
export const leerAutor = (valor: unknown) => AUTORES.find((autor) => autor === valor)

export type Decision = {
  estado: EstadoPieza
  version: string
  fecha: string
  /** Mensaje que se creó al pedir cambios; vacío en el resto de casos. */
  mensaje: string
  autor?: Autor
}

export type Mensaje = {
  id: string
  de: 'equipo' | 'claude'
  texto: string
  /** 0 cuando habla de la pieza entera. */
  lamina: number
  fecha: string
  /** Falta en las respuestas de Claude y en las notas anteriores a las firmas. */
  autor?: Autor
}

export type PiezaCompleta = Pieza & { decision: Decision; hilo: Mensaje[] }

export const MAX_LAMINAS = 35
const MAX_MENSAJES = 200
export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp']

const prefijo = 'viajan2juntos:estudio:v1'
const claves = {
  piezas: `${prefijo}:piezas`,
  decisiones: `${prefijo}:decisiones`,
  laminas: (id: string, version: string) => `${prefijo}:laminas:${id}:${version}`,
  hilo: (id: string) => `${prefijo}:hilo:${id}`,
}

/** Las láminas subidas cuya pieza no llega a completarse caducan solas. */
const CADUCIDAD_BORRADOR = 24 * 60 * 60

export class SinAlmacen extends Error {}

function redis() {
  const credenciales = credencialesRedis()
  if (!credenciales) throw new SinAlmacen('Redis no está configurado')
  return new Redis(credenciales)
}

/** Traduce un fallo de Redis a un código que se puede enseñar. El detalle queda en el registro. */
export function causaDelFallo(error: unknown) {
  const { message = '', cause } = error as Error & { cause?: { code?: string } }
  console.error('Zona privada: fallo del almacén', message, cause?.code ?? '')
  if (cause?.code === 'ENOTFOUND') return 'base-borrada'
  if (/NOPERM|read.?only/i.test(message)) return 'base-lectura'
  if (/WRONGPASS|unauthorized/i.test(message)) return 'base-llave'
  if (/max (daily )?requests? limit|quota/i.test(message)) return 'base-limite'
  return 'cerrado'
}

export const idValido = (valor: string) => /^[a-z0-9][a-z0-9-]{0,59}$/.test(valor)
export const versionValida = (valor: string) => /^[a-f0-9]{8,64}$/.test(valor)

const sinDecidir = (version: string): Decision => ({
  estado: 'pendiente',
  version,
  fecha: '',
  mensaje: '',
})

/** Una decisión solo vale para la versión que se vio al tomarla. */
function decisionVigente(pieza: Pieza, decision?: Decision | null) {
  return decision?.version === pieza.version ? decision : sinDecidir(pieza.version)
}

export async function listarPiezas(): Promise<PiezaCompleta[]> {
  const cliente = redis()
  const [piezas, decisiones] = await Promise.all([
    cliente.hgetall<Record<string, Pieza>>(claves.piezas),
    cliente.hgetall<Record<string, Decision>>(claves.decisiones),
  ])
  const completas = await Promise.all(
    Object.values(piezas ?? {}).map(async (pieza) => ({
      ...pieza,
      decision: decisionVigente(pieza, decisiones?.[pieza.id]),
      hilo: await leerHilo(pieza.id),
    })),
  )
  return completas.sort((a, b) => a.subida.localeCompare(b.subida))
}

export function leerPieza(id: string) {
  return redis().hget<Pieza>(claves.piezas, id)
}

export async function leerDecision(pieza: Pieza) {
  return decisionVigente(pieza, await redis().hget<Decision>(claves.decisiones, pieza.id))
}

export async function guardarDecision(id: string, decision: Decision) {
  await redis().hset(claves.decisiones, { [id]: decision })
}

/** El hilo sobrevive a las versiones: es la conversación sobre la pieza. */
export function leerHilo(id: string) {
  return redis().lrange<Mensaje>(claves.hilo(id), 0, -1)
}

export async function anadirMensaje(id: string, datos: Pick<Mensaje, 'de' | 'texto' | 'lamina' | 'autor'>) {
  const mensaje: Mensaje = { id: randomUUID(), ...datos, fecha: new Date().toISOString() }
  const cliente = redis()
  await cliente.rpush(claves.hilo(id), mensaje)
  await cliente.ltrim(claves.hilo(id), -MAX_MENSAJES, -1)
  return mensaje
}

/** Al deshacer se retira la nota, salvo que ya se haya seguido hablando después. */
export async function retirarUltimoMensaje(id: string, mensaje: string) {
  const ultimo = (await redis().lrange<Mensaje>(claves.hilo(id), -1, -1))[0]
  if (mensaje && ultimo?.id === mensaje) await redis().lrem(claves.hilo(id), -1, ultimo)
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
  await cliente.del(claves.hilo(id))
  if (pieza) await cliente.del(claves.laminas(id, pieza.version))
}

/** Cuenta un intento. Si el almacén falla, lanza: sin límite no se deja probar claves. */
export async function intentoPermitido(clave: string, limite: number, segundos: number) {
  const cliente = redis()
  const completa = `${prefijo}:intentos:${clave}`
  await cliente.set(completa, 0, { ex: segundos, nx: true })
  return (await cliente.incr(completa)) <= limite
}
