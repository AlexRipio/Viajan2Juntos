import { createHash, pbkdf2Sync, randomBytes, timingSafeEqual } from 'crypto'
import { issueSignedToken, presignUrl } from '@vercel/blob'
import { Redis } from '@upstash/redis'
import { hayEnvios, pronto, type Envio } from '@/data/estudio-envios'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { prefijo, SinAlmacen } from '@/data/estudio-store'
import { credencialesRedis } from '@/data/redis-env'

/**
 * Solo para la mudanza a Dinahosting: da la base, los vídeos y los datos de la zona familiar al servidor nuevo.
 * Solo lee. La llave se creó en ese servidor y no ha salido de él; aquí está su huella. Quitar al terminar.
 */
const HUELLA = 'adb67c32985289ff0a67e24c277017ec838a597fa15a8bd58ec23b1909ea51ae'
const CADUCA = Date.parse('2027-01-31T00:00:00Z')

function permitido(request: Request) {
  const recibida = createHash('sha256').update(request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '').digest()
  return /^[0-9a-f]{64}$/.test(HUELLA) && Date.now() < CADUCA && timingSafeEqual(recibida, Buffer.from(HUELLA, 'hex'))
}

const esLaminas = (clave: string) => clave.startsWith(`${prefijo}:laminas:`)

async function bajada(ruta: string, bytes: number) {
  const validUntil = Date.now() + 3_600_000
  const permiso = await issueSignedToken({ pathname: ruta, operations: ['get'], validUntil, abortSignal: pronto() })
  const { presignedUrl } = await presignUrl(permiso, { operation: 'get', pathname: ruta, access: 'private', validUntil })
  return { ruta, bytes, url: presignedUrl }
}

function familia() {
  const { EDITOR_PASSWORD: clave, FAMILY_ACCESS_TOKEN: llave, FAMILY_STRASBOURG_PLAN: plan, FAMILY_STRASBOURG_TIMELINE: horario } = process.env
  const sal = randomBytes(16).toString('hex')
  return {
    llave: llave || null,
    // La clave del panel no viaja: solo lo necesario para reconocerla.
    editor: clave ? { sal, huella: pbkdf2Sync(clave, sal, 210_000, 32, 'sha256').toString('hex') } : null,
    estrasburgo: plan ? { plan: JSON.parse(plan), timeline: JSON.parse(horario || '[]') } : null,
  }
}

export async function GET(request: Request) {
  if (!permitido(request)) return noEncontrado()
  return conAlmacen(async () => {
    const credenciales = credencialesRedis()
    if (!credenciales) throw new SinAlmacen('Redis no está configurado')
    const redis = new Redis({ ...credenciales, automaticDeserialization: false })
    const { searchParams } = new URL(request.url)
    const clave = searchParams.get('clave')
    const campo = searchParams.get('campo')
    if (clave && campo) return json({ valor: await redis.hget(clave, campo) })
    if (clave) {
      const tipo = await redis.type(clave)
      if (tipo === 'string') return json({ valor: await redis.get(clave) })
      // `eval_ro` no cambia nada y devuelve la tabla en plano, tal como está guardada.
      if (tipo === 'hash') return json({ valor: await redis.evalRo("return redis.call('HGETALL', KEYS[1])", [clave], []) })
      if (tipo === 'list') return json({ valor: await redis.lrange(clave, 0, -1) })
      if (tipo === 'set') return json({ valor: await redis.smembers(clave) })
      if (tipo === 'zset') return json({ valor: await redis.zrange(clave, 0, -1, { withScores: true }) })
      return noEncontrado()
    }
    const todas = new Set<string>()
    let cursor = '0'
    do {
      const [siguiente, tanda] = await redis.scan(cursor, { count: 500 })
      tanda.forEach((una) => todas.add(una))
      cursor = String(siguiente)
    } while (cursor !== '0')
    const nombres = [...todas].sort()
    const lote = redis.pipeline()
    for (const una of nombres) {
      lote.type(una)
      lote.pttl(una)
      if (esLaminas(una)) lote.hkeys(una)
    }
    const respuestas = nombres.length ? await lote.exec() : []
    const claves = nombres.map((una) => {
      const [tipo, caduca] = [respuestas.shift(), respuestas.shift()]
      return { clave: una, tipo, caduca, ...(esLaminas(una) && { campos: respuestas.shift() }) }
    }).filter(({ tipo }) => tipo !== 'none')
    const datos = new Redis(credenciales)
    const [clips, envios] = await Promise.all([
      datos.hgetall<Record<string, { ruta: string; bytes: number }>>(`${prefijo}:clips`), datos.hgetall<Record<string, Envio>>(`${prefijo}:envios`),
    ])
    const pendientes = [...Object.values(clips ?? {}), ...Object.values(envios ?? {}).filter(({ estado }) => estado === 'recibido')]
    const archivos = hayEnvios() ? await Promise.all(pendientes.map(({ ruta, bytes }) => bajada(ruta, bytes))) : []
    return json({ claves, archivos, familia: familia() })
  })
}
