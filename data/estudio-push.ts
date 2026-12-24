import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign } from 'crypto'

/**
 * Avisos en el móvil con el estándar Web Push (RFC 8030, 8291 y 8292), sin
 * servicios de terceros ni nada propio del servidor donde se aloje la web.
 */

export type Suscripcion = { endpoint: string; p256dh: string; auth: string }
export type Llaves = { publica: string; privada: string }

const b64 = (datos: Buffer) => datos.toString('base64url')
const de64 = (texto: string) => Buffer.from(texto, 'base64url')
const derivar = (clave: Buffer, sal: Buffer, info: Buffer | string, largo: number) =>
  Buffer.from(hkdfSync('sha256', clave, sal, info, largo))

/** El servidor llama a esta dirección: solo se admiten los servicios de los navegadores. */
const SERVICIOS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/

export function leerSuscripcion(valor: unknown): Suscripcion | null {
  const { endpoint, keys } = (valor ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }
  if (typeof endpoint !== 'string' || endpoint.length > 1000 || typeof keys?.p256dh !== 'string' || typeof keys.auth !== 'string') return null
  try {
    const { protocol, hostname, port } = new URL(endpoint)
    if (protocol !== 'https:' || port || !SERVICIOS.test(hostname)) return null
  } catch {
    return null
  }
  if (de64(keys.p256dh).length !== 65 || de64(keys.auth).length !== 16) return null
  return { endpoint, p256dh: keys.p256dh, auth: keys.auth }
}

export function crearLlaves(): Llaves {
  const par = createECDH('prime256v1')
  return { publica: b64(par.generateKeys()), privada: b64(par.getPrivateKey()) }
}

/** Solo el móvil suscrito puede leer el contenido. */
export function cifrar(texto: string, { p256dh, auth }: Suscripcion) {
  const suya = de64(p256dh)
  const par = createECDH('prime256v1')
  const nuestra = par.generateKeys()
  const secreto = derivar(par.computeSecret(suya), de64(auth), Buffer.concat([Buffer.from('WebPush: info\0'), suya, nuestra]), 32)
  const sal = randomBytes(16)
  const cifrador = createCipheriv('aes-128-gcm', derivar(secreto, sal, 'Content-Encoding: aes128gcm\0', 16), derivar(secreto, sal, 'Content-Encoding: nonce\0', 12))
  const cabecera = Buffer.concat([sal, Buffer.from([0, 0, 16, 0, nuestra.length]), nuestra])
  return Buffer.concat([cabecera, cifrador.update(texto), cifrador.update(Buffer.from([2])), cifrador.final(), cifrador.getAuthTag()])
}

function credencial(endpoint: string, { publica, privada }: Llaves, contacto: string) {
  const punto = de64(publica)
  const clave = createPrivateKey({
    format: 'jwk',
    key: { kty: 'EC', crv: 'P-256', x: b64(punto.subarray(1, 33)), y: b64(punto.subarray(33)), d: privada },
  })
  const parte = (datos: object) => b64(Buffer.from(JSON.stringify(datos)))
  const cuerpo = `${parte({ typ: 'JWT', alg: 'ES256' })}.${parte({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contacto })}`
  return `vapid t=${cuerpo}.${b64(sign('sha256', Buffer.from(cuerpo), { key: clave, dsaEncoding: 'ieee-p1363' }))}, k=${publica}`
}

/** Devuelve «caducada» cuando ese móvil ya no quiere avisos y hay que olvidarlo. */
export async function enviarAviso(suscripcion: Suscripcion, aviso: object, llaves: Llaves): Promise<'enviado' | 'caducada' | 'fallo'> {
  try {
    const respuesta = await fetch(suscripcion.endpoint, {
      method: 'POST',
      headers: {
        Authorization: credencial(suscripcion.endpoint, llaves, 'https://viajan2juntos.es'),
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: '43200',
        Urgency: 'normal',
      },
      body: new Uint8Array(cifrar(JSON.stringify(aviso), suscripcion)),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    })
    if (respuesta.ok) return 'enviado'
    console.error('estudio aviso', respuesta.status)
    return [404, 410].includes(respuesta.status) ? 'caducada' : 'fallo'
  } catch {
    return 'fallo'
  }
}
