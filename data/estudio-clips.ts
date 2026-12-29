import { BlobNotFoundError, del, head, issueSignedToken, presignUrl } from '@vercel/blob'
import { hayEnvios, pronto, SinSitio } from '@/data/estudio-envios'
import { prefijo, redis } from '@/data/estudio-store'

/**
 * Vídeos montados que esperan el visto bueno. Se guarda una copia ligera en el almacén privado de los envíos,
 * con su propio cupo: sumado al de fotos y vídeos sigue sin llegar a lo que incluye el plan gratuito.
 */

const MB = 1_000_000
const MAX_CLIP = 15 * MB
const OCUPADO = 75 * MB
/** Lo que se puede ver en 30 días. Los envíos se reservan 7,5 de los 10 GB. */
const VISTO_AL_MES = 1500 * MB
const DIA = 86_400_000
/** Da tiempo a verlo varias veces sin pedir otra dirección. */
const VALE = 3_600_000

type Clip = { id: string; version: string; bytes: number; ruta: string }
const CLIPS = `${prefijo}:clips`
const VISTAS = `${prefijo}:clips-vistas`
const campo = (id: string, version: string) => `${id}:${version}`
const rutaDe = (id: string, version: string) => `clips/${id}-${version}.mp4`

const leer = async () => Object.values((await redis().hgetall<Record<string, Clip>>(CLIPS)) ?? {})

/** Da permiso para subir esa versión, sin contar la que va a sustituir. Lo usa solo la automatización, de uno en uno. */
export async function subirClip(id: string, version: string, bytes: number) {
  if (!hayEnvios()) throw new SinSitio('No hay almacén')
  if (bytes > MAX_CLIP) throw new SinSitio(`El vídeo pasa de ${MAX_CLIP / MB} MB`)
  const otros = (await leer()).filter((clip) => campo(clip.id, clip.version) !== campo(id, version))
  if (otros.reduce((total, clip) => total + clip.bytes, 0) + bytes > OCUPADO) throw new SinSitio('No caben más vídeos: borra alguno que ya haya salido')
  const ruta = rutaDe(id, version)
  await redis().hset(CLIPS, { [campo(id, version)]: { id, version, bytes, ruta } })
  const limites = { allowedContentTypes: ['video/mp4'], maximumSizeInBytes: bytes, validUntil: Date.now() + VALE }
  const permiso = await issueSignedToken({ pathname: ruta, operations: ['put'], ...limites, abortSignal: pronto() })
  const { presignedUrl } = await presignUrl(permiso, { operation: 'put', pathname: ruta, access: 'private', addRandomSuffix: false, allowOverwrite: true, ...limites })
  return presignedUrl
}

/** Está entero en el almacén. */
export async function clipSubido(id: string, version: string) {
  const clip = await redis().hget<Clip>(CLIPS, campo(id, version))
  if (!clip) return false
  try {
    return (await head(clip.ruta, { abortSignal: pronto() })).size === clip.bytes
  } catch (error) {
    if (error instanceof BlobNotFoundError) return false
    throw error
  }
}

/** Borra los de esa pieza, menos la versión que se queda. */
export async function limpiarClips(id: string, menos = '') {
  for (const clip of await leer()) {
    if (clip.id !== id || clip.version === menos) continue
    await del(clip.ruta, { abortSignal: pronto() })
    await redis().hdel(CLIPS, campo(clip.id, clip.version))
  }
}

/** Una dirección de un rato para verlo. Cada una cuenta como verlo entero. */
export async function verClip(id: string, version: string) {
  const cliente = redis()
  const clip = hayEnvios() && await cliente.hget<Clip>(CLIPS, campo(id, version))
  if (!clip) return null
  const hoy = Math.floor(Date.now() / DIA)
  const vistas = Object.entries((await cliente.hgetall<Record<string, number>>(VISTAS)) ?? {})
  const caducadas = vistas.filter(([dia]) => Number(dia) < hoy - 30).map(([dia]) => dia)
  if (caducadas.length) await cliente.hdel(VISTAS, ...caducadas)
  const visto = vistas.reduce((total, [dia, bytes]) => (caducadas.includes(dia) ? total : total + Number(bytes)), 0)
  if (visto + clip.bytes > VISTO_AL_MES) throw new SinSitio('Se ha visto demasiado este mes')
  await cliente.hincrby(VISTAS, String(hoy), clip.bytes)
  const validUntil = Date.now() + VALE
  const permiso = await issueSignedToken({ pathname: clip.ruta, operations: ['get'], validUntil, abortSignal: pronto() })
  return (await presignUrl(permiso, { operation: 'get', pathname: clip.ruta, access: 'private', validUntil })).presignedUrl
}
