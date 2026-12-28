import { createHash, randomBytes } from 'crypto'
import { cookies } from 'next/headers'
import { IDEAS, leerTodo, prefijo, redis, WEB, type Autor } from '@/data/estudio-store'

/**
 * Registro de lo que hace Andrea en la zona privada, para Alex. Solo la hora, la
 * acción y la pieza: ni dirección IP, ni ubicación, ni datos del móvil. La página
 * de entrada lo dice, y cada apunte se borra a los 90 días.
 */

const DIAS = 90
const CADUCA = DIAS * 24 * 60 * 60
/** De quién se apunta la actividad. */
const APUNTADA: Autor = 'Andrea'

const claves = {
  actividad: `${prefijo}:actividad`,
  aparatos: `${prefijo}:actividad-aparatos`,
  primero: `${prefijo}:actividad-primero`,
  hueco: `${prefijo}:actividad-hueco`,
}

export const PRESENCIAS = ['entra', 'sale'] as const
export type Accion =
  | (typeof PRESENCIAS)[number]
  | 'nota' | 'idea' | 'voto' | 'web' | 'aprueba' | 'reabre' | 'elige'
  | 'fecha' | 'sin-fecha' | 'tiktok' | 'sin-tiktok' | 'dia' | 'sin-dia'

export type Suceso = {
  cuando: string
  que: Accion
  /** La pieza de la que se trata. */
  id?: string
  /** El día y la hora que ha puesto. */
  dato?: string
}

/** Nunca estropea lo que se estaba haciendo: si no se puede apuntar, se pierde el apunte. */
export async function apuntar(autor: Autor | undefined, que: Accion, detalle: Pick<Suceso, 'id' | 'dato'> = {}) {
  if (autor !== APUNTADA) return
  const ahora = Date.now()
  const suceso: Suceso = { cuando: new Date(ahora).toISOString(), que, ...detalle }
  try {
    await redis().pipeline()
      .zadd(claves.actividad, { score: ahora, member: suceso })
      .zremrangebyscore(claves.actividad, 0, ahora - CADUCA * 1000)
      .expire(claves.actividad, CADUCA)
      .exec()
  } catch (error) {
    console.error('actividad', error instanceof Error ? error.message : 'error desconocido')
  }
}

/** Lo apuntado y, de antes de que hubiera registro, lo que ya tenía fecha: notas y vistos buenos. */
export async function leerActividad(): Promise<Suceso[]> {
  const [guardados, todo] = await Promise.all([redis().zrange<Suceso[]>(claves.actividad, 0, -1), leerTodo()])
  const desde = new Date(Date.now() - CADUCA * 1000).toISOString()
  const primero = guardados[0]?.cuando ?? '9'
  const antiguos: Suceso[] = []
  const notas = (hilo: { autor?: Autor; fecha: string }[], que: Accion, id?: string) => {
    for (const { autor, fecha } of hilo) if (autor === APUNTADA) antiguos.push({ cuando: fecha, que, id })
  }
  for (const { id, tipo, hilo, decision } of [...todo.piezas, ...todo.estilos]) {
    notas(hilo, 'nota', id)
    if (decision.autor === APUNTADA && decision.estado === 'aprobada') antiguos.push({ cuando: decision.fecha, que: tipo === 'estilo' ? 'elige' : 'aprueba', id })
  }
  notas(todo.web, 'web', WEB)
  notas(todo.ideas, 'idea', IDEAS)
  return [...antiguos.filter(({ cuando }) => cuando < primero), ...guardados]
    .filter(({ cuando }) => cuando > desde)
    .sort((a, b) => a.cuando.localeCompare(b.cuando))
}

/* ---------- Quién puede verlo ---------- */

/*
 * «¿Quién eres?» se elige sin comprobar nada, así que no basta con decir que se es
 * Alex. El registro queda ligado al primer aparato que lo activa; los demás entran
 * solo si desde uno de los suyos se les abre un hueco durante unos minutos.
 */
const cookieAparato = 'v2j_actividad'
const HUECO_SEGUNDOS = 10 * 60
const huella = (valor: string) => createHash('sha256').update(valor).digest('hex')

export async function aparatoConocido() {
  const aparato = (await cookies()).get(cookieAparato)?.value
  return Boolean(aparato) && (await redis().hexists(claves.aparatos, huella(aparato as string))) === 1
}

export async function hayAparatos() {
  return (await redis().exists(claves.primero)) === 1
}

/** Liga este aparato. Devuelve false si ya hay uno y nadie ha abierto hueco para otro. */
export async function activarAparato() {
  const cliente = redis()
  const primero = (await cliente.set(claves.primero, 1, { nx: true })) === 'OK'
  if (!primero && (await cliente.del(claves.hueco)) !== 1) return false
  const aparato = randomBytes(32).toString('base64url')
  await cliente.hset(claves.aparatos, { [huella(aparato)]: new Date().toISOString() })
  ;(await cookies()).set(cookieAparato, aparato, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/estudio', maxAge: 400 * 24 * 60 * 60,
  })
  return true
}

export const abrirHueco = () => redis().set(claves.hueco, 1, { ex: HUECO_SEGUNDOS })

/** Por si Alex pierde sus aparatos: el siguiente que lo active vuelve a ser el primero. */
export const soltarAparatos = () => redis().del(claves.aparatos, claves.primero, claves.hueco)
