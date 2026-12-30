import { randomUUID } from 'crypto'
import { BlobNotFoundError, del, head, issueSignedToken, presignUrl } from '@vercel/blob'
import { prefijo, redis, type Autor } from '@/data/estudio-store'

/**
 * Fotos y vídeos que manda el equipo. Van del móvil al almacén privado de Vercel Blob
 * sin pasar por la función, se copian fuera cada hora y se borran de aquí.
 *
 * El plan gratuito cierra el almacén 30 días si se pasa de lo incluido: 1 GB ocupado de
 * media, 10 GB de descargas, 10.000 operaciones simples y 2.000 avanzadas al mes
 * (vercel.com/docs/vercel-blob/usage-and-pricing, consultado el 29/12/2026).
 * Por eso cada archivo reserva su sitio antes de recibir permiso, y todos los topes
 * quedan por debajo de esos aunque el almacén se vacíe tarde.
 */

const MB = 1_000_000
const HORA = 3_600_000
const DIA = 24 * HORA

export const CLASES = {
  foto: { archivo: 15 * MB, aLaVez: 150 * MB, alMes: 600 * MB },
  video: { archivo: 150 * MB, aLaVez: 750 * MB, alMes: 3000 * MB },
} as const
export type Clase = keyof typeof CLASES
const NOMBRES = Object.keys(CLASES) as Clase[]

/** Permisos en 30 días, lleguen o no: cada uno gasta un par de operaciones avanzadas. */
const PERMISOS_AL_MES = 300
/** Lo que se puede bajar en 30 días, contando los reintentos. */
const BAJADAS_AL_MES = 7500 * MB
const MES = 30 * DIA
/** Lo que vale un permiso, y lo que se espera después por si la subida empezó justo al final. */
const PERMISO = HORA
const MARGEN = HORA

/** El tipo sale de la extensión: el navegador no siempre lo dice, y Blob también se guía por ella. */
const TIPOS: Record<string, [Clase, string]> = {
  jpg: ['foto', 'image/jpeg'], jpeg: ['foto', 'image/jpeg'], png: ['foto', 'image/png'], webp: ['foto', 'image/webp'],
  heic: ['foto', 'image/heic'], heif: ['foto', 'image/heif'],
  mp4: ['video', 'video/mp4'], m4v: ['video', 'video/x-m4v'], mov: ['video', 'video/quicktime'], webm: ['video', 'video/webm'], '3gp': ['video', 'video/3gpp'],
}

export type Envio = {
  id: string
  autor: Autor
  clase: Clase
  nombre: string
  ruta: string
  tipo: string
  bytes: number
  nota: string
  /** Momento del permiso, en milisegundos. */
  pedido: number
  /** Un `reservado` ocupa sitio igual que un `recibido`: puede estar subiendo. */
  estado: 'reservado' | 'recibido' | 'recogido' | 'perdido'
  /** Bytes descargados para recogerlo, contando reintentos. */
  bajado: number
  /** No sale en la lista de la app. Sigue contando en los topes. */
  oculto?: boolean
}

/** Si el almacén no contesta, se dice enseguida en vez de dejar la pantalla esperando. */
export const pronto = () => AbortSignal.timeout(12_000)

const CLAVE = `${prefijo}:envios`
const CANDADO = `${prefijo}:envios-candado`

export const hayEnvios = () => Boolean(process.env.BLOB_STORE_ID)

export class SinSitio extends Error {}

const ocupa = ({ estado }: Envio) => estado === 'reservado' || estado === 'recibido'
const suma = (envios: Envio[]) => envios.reduce((total, { bytes }) => total + bytes, 0)

async function leer(): Promise<Envio[]> {
  return Object.values((await redis().hgetall<Record<string, Envio>>(CLAVE)) ?? {})
}
const guardar = (envio: Envio) => redis().hset(CLAVE, { [envio.id]: envio })

/** Dos permisos a la vez no pueden contar con el mismo hueco: se dan de uno en uno. */
async function deUnoEnUno<T>(accion: () => Promise<T>): Promise<T> {
  const cliente = redis()
  const mio = randomUUID()
  for (let intento = 0; (await cliente.set(CANDADO, mio, { nx: true, ex: 30 })) !== 'OK'; intento += 1) {
    if (intento > 40) throw new Error('El contador de envíos está ocupado')
    await new Promise((listo) => setTimeout(listo, 100 + Math.random() * 100))
  }
  try {
    return await accion()
  } finally {
    if ((await cliente.get(CANDADO)) === mio) await cliente.del(CANDADO)
  }
}

/** La siguiente recogida: una por hora, al minuto 13, de 8 a 23 en Madrid. Se deja un cuarto de hora para copiar. */
function proximaRecogida(ahora: number) {
  const hora = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: 'numeric', hourCycle: 'h23' })
  let cuando = Math.floor(ahora / HORA) * HORA + 13 * 60_000
  while (cuando <= ahora || Number(hora.format(cuando)) < 8) cuando += HORA
  return cuando + 17 * 60_000
}

/** Cuántos archivos caben seguro, aunque todos pesen lo máximo. */
function cuentas(envios: Envio[], ahora = Date.now()) {
  const delMes = envios.filter(({ pedido }) => pedido > ahora - MES)
  const permisos = PERMISOS_AL_MES - delMes.length
  const bajable = BAJADAS_AL_MES - delMes.reduce((total, { bajado }) => total + bajado, 0) - suma(envios.filter(ocupa))
  const clase = (nombre: Clase) => {
    const { archivo, aLaVez, alMes } = CLASES[nombre]
    const suyos = (lista: Envio[]) => lista.filter((envio) => envio.clase === nombre)
    const sitio = aLaVez - suma(suyos(envios).filter(ocupa))
    const mes = Math.min(alMes - suma(suyos(delMes).filter(({ estado }) => estado !== 'perdido')), bajable)
    const caben = (libre: number) => Math.max(0, Math.floor(libre / archivo))
    return { sitio, mes, permisos, quedan: Math.min(caben(sitio), caben(mes), Math.max(0, permisos)), porMes: caben(mes) < 1 || permisos < 1 }
  }
  return { foto: clase('foto'), video: clase('video'), delMes }
}

/** Cuándo vuelve a caber uno: tras la próxima recogida o, si se ha gastado el mes, cuando caduque lo más antiguo. */
function vuelve(nombre: Clase, envios: Envio[], ahora = Date.now()) {
  const { delMes, ...clases } = cuentas(envios, ahora)
  if (!clases[nombre].porMes) return proximaRecogida(ahora)
  const caducan = delMes.map(({ pedido }) => pedido + MES).sort((a, b) => a - b)
  return caducan.find((cuando) => cuentas(envios, cuando + 1)[nombre].porMes === false) ?? ahora + MES
}

function resumir(envios: Envio[]) {
  const estado = cuentas(envios)
  return Object.fromEntries(NOMBRES.map((nombre) => {
    const { archivo, aLaVez } = CLASES[nombre]
    const { quedan } = estado[nombre]
    return [nombre, { quedan, tope: Math.floor(aLaVez / archivo), archivo, ...(quedan < 1 && { vuelve: new Date(vuelve(nombre, envios)).toISOString() }) }]
  }))
}

export async function verEnvios() {
  const envios = await leer()
  const mandados = envios.filter(({ estado, oculto }) => !oculto && (estado === 'recibido' || estado === 'recogido')).sort((a, b) => b.pedido - a.pedido).slice(0, 30)
  return {
    cupo: resumir(envios),
    mandados: mandados.map(({ id, autor, nombre, clase, nota, pedido, estado }) => ({ id, autor, nombre, clase, nota, estado, fecha: new Date(pedido).toISOString() })),
  }
}

export function clasificar(nombre: string) {
  const extension = nombre.split('.').pop()?.toLowerCase() ?? ''
  const encontrado = nombre.includes('.') ? TIPOS[extension] : undefined
  return encontrado && { clase: encontrado[0], tipo: encontrado[1], extension }
}

/** Aparta el sitio y da un permiso que solo vale para ese archivo, con ese tamaño como máximo. */
export async function pedirPermiso({ autor, nombre, bytes, nota }: { autor: Autor; nombre: string; bytes: number; nota: string }) {
  const { clase, tipo, extension } = clasificar(nombre)!
  const ahora = Date.now()
  const id = randomUUID()
  const envio: Envio = { id, autor, clase, nombre, tipo, bytes, nota, ruta: `material/${id}.${extension}`, pedido: ahora, estado: 'reservado', bajado: 0 }
  await deUnoEnUno(async () => {
    const envios = await leer()
    const { quedan } = cuentas(envios, ahora)[clase]
    if (quedan < 1) throw new SinSitio('No queda sitio')
    await guardar(envio)
    const viejos = envios.filter((uno) => !ocupa(uno) && uno.pedido < ahora - MES).map((uno) => uno.id)
    if (viejos.length) await redis().hdel(CLAVE, ...viejos)
  })
  const limites = { allowedContentTypes: [clase === 'foto' ? 'image/*' : 'video/*'], maximumSizeInBytes: bytes, validUntil: ahora + PERMISO }
  try {
    const permiso = await issueSignedToken({ pathname: envio.ruta, operations: ['put'], ...limites, abortSignal: pronto() })
    const { presignedUrl } = await presignUrl(permiso, { operation: 'put', pathname: envio.ruta, access: 'private', addRandomSuffix: false, allowOverwrite: false, ...limites })
    return { id, tipo, url: presignedUrl }
  } catch (error) {
    // Nadie tiene el permiso, así que el sitio se puede soltar ya.
    await redis().hdel(CLAVE, id)
    throw error
  }
}

const buscar = (id: string) => redis().hget<Envio>(CLAVE, id)

async function mirar(ruta: string) {
  try {
    return await head(ruta, { abortSignal: pronto() })
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null
    throw error
  }
}

/** Comprueba en el almacén que ha llegado entero. */
export async function confirmar(id: string) {
  const envio = await buscar(id)
  if (!envio || envio.estado === 'perdido') return false
  if (envio.estado !== 'reservado') return true
  const archivo = await mirar(envio.ruta)
  if (archivo?.size !== envio.bytes) return false
  await guardar({ ...envio, estado: 'recibido' })
  return true
}

/** Lo que espera a que lo recojan. De paso resuelve los que se quedaron a medias. */
export async function porRecoger() {
  const ahora = Date.now()
  const envios = await leer()
  for (const envio of envios) {
    if (envio.estado !== 'reservado' || envio.pedido > ahora - PERMISO - MARGEN) continue
    const archivo = await mirar(envio.ruta)
    envio.estado = archivo ? 'recibido' : 'perdido'
    if (archivo) envio.bytes = archivo.size
    await guardar(envio)
  }
  return { envios: envios.filter(({ estado }) => estado === 'recibido').sort((a, b) => a.pedido - b.pedido) }
}

/** Una dirección de un rato para copiar el archivo fuera. Cada petición cuenta como una descarga entera. */
export async function direccionDeBajada(id: string) {
  const envio = await buscar(id)
  if (envio?.estado !== 'recibido') return null
  await deUnoEnUno(async () => {
    const delMes = (await leer()).filter(({ pedido }) => pedido > Date.now() - MES)
    if (delMes.reduce((total, { bajado }) => total + bajado, 0) + envio.bytes > BAJADAS_AL_MES) throw new SinSitio('Tope de descargas del mes')
    await guardar({ ...envio, bajado: envio.bajado + envio.bytes })
  })
  const validUntil = Date.now() + PERMISO
  const permiso = await issueSignedToken({ pathname: envio.ruta, operations: ['get'], validUntil, abortSignal: pronto() })
  const { presignedUrl } = await presignUrl(permiso, { operation: 'get', pathname: envio.ruta, access: 'private', validUntil })
  return { url: presignedUrl, bytes: envio.bytes }
}

/** Quita de la lista algo ya recogido, por ejemplo una prueba. */
export async function ocultar(id: string) {
  const envio = await buscar(id)
  if (envio?.estado !== 'recogido') return false
  await guardar({ ...envio, oculto: true })
  return true
}

/** Borra el archivo del almacén. Hay que decir cuánto mide la copia: si no coincide, no se toca. */
export async function darPorRecogido(id: string, bytes: unknown) {
  const envio = await buscar(id)
  if (envio?.estado !== 'recibido' || bytes !== envio.bytes) return false
  await del(envio.ruta, { abortSignal: pronto() })
  await guardar({ ...envio, estado: 'recogido' })
  return true
}
