import { createHmac, timingSafeEqual } from 'crypto'

/**
 * La propuesta de la web nueva, vista desde la zona privada. Vive en una vista
 * previa protegida: quien tiene la cookie de paso la ve en las direcciones de
 * siempre y el permiso para leerla no sale nunca del servidor.
 */

const ORIGEN = process.env.WEB_NUEVA_URL ?? 'https://viajan2juntos-git-propues-21414f-alexripioalonso-9349s-projects.vercel.app'

export const paseCookie = 'v2j_web'
/** La página lo renueva mientras está abierta. */
export const PASE_SEGUNDOS = 60 * 60

function firma(caduca: number) {
  const secreto = process.env.AUTH_SECRET
  return secreto ? createHmac('sha256', secreto).update(`web-nueva:${caduca}`).digest('hex') : ''
}

export function nuevoPase() {
  const caduca = Math.floor(Date.now() / 1000) + PASE_SEGUNDOS
  return `${caduca}.${firma(caduca)}`
}

export function paseValido(valor = '') {
  const [caduca = '', recibida = ''] = valor.split('.')
  const segundos = Number(caduca)
  if (!Number.isInteger(segundos) || segundos * 1000 < Date.now()) return false
  const esperada = Buffer.from(firma(segundos))
  const dada = Buffer.from(recibida)
  return esperada.length > 0 && esperada.length === dada.length && timingSafeEqual(esperada, dada)
}

export const direccionWeb = (ruta: string) => new URL(ruta, ORIGEN)

/**
 * Cabeceras para leer la vista previa. Vercel da a cada función una credencial
 * que caduca sola; la clave de automatización solo se usa si el proyecto la tiene.
 */
export function cabecerasDePaso(peticion: Headers): Record<string, string> {
  const contexto = (globalThis as Record<symbol, { get?: () => { headers?: Record<string, string> } } | undefined>)[
    Symbol.for('@vercel/request-context')
  ]
  const credencial =
    contexto?.get?.()?.headers?.['x-vercel-oidc-token'] ?? peticion.get('x-vercel-oidc-token') ?? process.env.VERCEL_OIDC_TOKEN
  const clave = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  return {
    ...(credencial && { 'x-vercel-trusted-oidc-idp-token': credencial }),
    ...(clave && { 'x-vercel-protection-bypass': clave }),
  }
}
