import { createHash, createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

export const estudioCookie = 'v2j_estudio'
export const SESION_SEGUNDOS = 60 * 60 * 24 * 90

const huella = (valor: string) => createHash('sha256').update(valor).digest()
const iguales = (a: string, b: string) => timingSafeEqual(huella(a), huella(b))

// Huellas SHA-256 de dos llaves aleatorias de 256 bits: la del enlace privado y
// la de la automatización. Las llaves no están en el repositorio.
const HUELLA_ENLACE = 'dd38503a3adcc36a3504e951b87316e92c3c340cd30f4daee9140dad73fc7cd1'
const HUELLA_AUTOMATIZACION = '3ea5d0fc3ffdba77db11d3c9863f5a22e70a4f28ba169db187a7e95f3741088f'
const tieneHuella = (valor: string, esperada: string) => iguales(huella(valor).toString('hex'), esperada)

export const enlaceCorrecto = (valor: string) => tieneHuella(valor, HUELLA_ENLACE)

/** Clave propia si existe; si no, la misma que ya se usa en /actualizar. */
const clave = () => process.env.ESTUDIO_CLAVE || process.env.EDITOR_PASSWORD || ''

/** La firma incluye la clave: al cambiarla se cierran todas las sesiones abiertas. */
function firma(caduca: number) {
  const secreto = process.env.AUTH_SECRET
  if (!secreto || !clave()) return ''
  return createHmac('sha256', secreto)
    .update(`estudio:${caduca}:${huella(clave()).toString('hex')}`)
    .digest('hex')
}

export const accesoConfigurado = () => Boolean(firma(0))

/** Nombres (nunca valores) de lo que falta por configurar para poder entrar. */
export function configuracionPendiente() {
  const env = process.env
  const faltan: string[] = []
  if (!clave()) faltan.push('EDITOR_PASSWORD')
  if (!env.AUTH_SECRET) faltan.push('AUTH_SECRET')
  if (!env.UPSTASH_REDIS_REST_URL && !env.KV_REST_API_URL) faltan.push('KV_REST_API_URL')
  if (!env.UPSTASH_REDIS_REST_TOKEN && !env.KV_REST_API_TOKEN) faltan.push('KV_REST_API_TOKEN')
  return faltan
}

export function claveCorrecta(valor: string) {
  return Boolean(clave()) && iguales(valor, clave())
}

export function nuevaSesion() {
  const caduca = Math.floor(Date.now() / 1000) + SESION_SEGUNDOS
  return `${caduca}.${firma(caduca)}`
}

export async function haySesion() {
  const [caduca = '', recibida = ''] = ((await cookies()).get(estudioCookie)?.value ?? '').split('.')
  const segundos = Number(caduca)
  if (!Number.isInteger(segundos) || segundos * 1000 < Date.now()) return false
  const esperada = firma(segundos)
  return Boolean(esperada && recibida) && iguales(recibida, esperada)
}

/** Acceso de la automatización que sube piezas y recoge las decisiones. */
export function esAutomatizacion(request: Request) {
  const token = process.env.ESTUDIO_TOKEN ?? ''
  const recibido = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? ''
  if (token.length >= 32 && iguales(recibido, token)) return true
  return tieneHuella(recibido, HUELLA_AUTOMATIZACION)
}

/** Las peticiones que cambian algo tienen que salir de la propia web. */
export function mismoOrigen(request: Request) {
  const origen = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return Boolean(origen) && new URL(origen as string).host === host
  } catch {
    return false
  }
}
