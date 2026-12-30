import { createHash, randomUUID } from 'crypto'
import { Redis } from '@upstash/redis'
import { novedadesDe, type Novedad } from '@/data/estudio-novedades'
import { crearLlaves, type Llaves, type Suscripcion } from '@/data/estudio-push'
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
  laminas: { alt: string; nombre?: string }[]
  subida: string
  /** Es un vídeo: la primera lámina es la portada de las listas y la segunda, la del propio vídeo. */
  video?: { segundos: number }
  /** Muestras entre las que elegir: cada lámina es una opción. No van al calendario ni se publican. */
  tipo?: 'estilo' | 'ejemplo'
  /** De qué estilo y opción es muestra este carrusel entero. Se elige en el estilo, no aquí. */
  ejemplo?: { de: string; opcion: number }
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
  /** En los estilos, la lámina elegida. */
  opcion?: number
}

/** La conversación sobre la web usa el mismo hilo que las piezas, con este id. */
export const WEB = 'web'

/** Ideas sueltas para contenidos nuevos. Todas comparten este hilo; lo que se dice de una lleva su id en `sobre`. */
export const IDEAS = 'ideas'
export const ESTADOS_IDEA = ['recibida', 'en-marcha', 'hecha', 'mas-adelante'] as const
export type EstadoIdea = (typeof ESTADOS_IDEA)[number]

/** Ideas de vídeos que se proponen para valorarlas. Lo que se dice de cada una va en el hilo de las ideas, con su id en `sobre`. */
export const VIDEOS = 'videos'
export const esVideo = (id: string | undefined) => Boolean(id?.startsWith('video-'))
export const VOTOS = ['me-gusta', 'no', 'cambios'] as const
export type Voto = (typeof VOTOS)[number]
export const APARTADAS = ['mas-adelante', 'descartada'] as const
export type DetalleDeVideo = {
  titulo: string
  intro: string
  /** `quien` dice esa línea o a quién se refiere. */
  bloques: { titulo: string; se_ve: string; lineas: { quien: string; texto: string }[] }[]
}
export type IdeaDeVideo = {
  id: string
  titulo: string
  gancho: string
  se_ve: string
  duracion: string
  edicion: string
  hace_falta: string
  /** Hay que grabarla a propósito: lleva los consejos de la guía. */
  grabar: boolean
  /** Llegó después de la primera lista. */
  nueva?: boolean
  /** Texto largo para leer dentro de la idea: un guion, una lista. */
  detalle?: DetalleDeVideo
  /** Apartada: sigue en la lista, al final. */
  estado?: (typeof APARTADAS)[number]
}
export type Videos = {
  titulo: string
  entrada: string
  pregunta: { id: string; titulo: string; texto: string; ayuda: string }
  ideas: IdeaDeVideo[]
  /** Consejos para grabar. No se votan. */
  guia: { titulo: string; puntos: string[] } | null
  subida: string
}

/** Los recordatorios del calendario se dan por vistos con este id. */
export const CALENDARIO = 'calendario'

/** Lo que no es una pieza: ninguna puede llamarse así. */
export const reservado = (id: string) => id === WEB || id === IDEAS || id === CALENDARIO || id === VIDEOS || esVideo(id)

/** Vídeos montados que se aprueban como un álbum. */
export const esClip = (id: string) => id.startsWith('clip-')

/** A qué sitio de la web se refiere un comentario. Solo lo llevan los que se hicieron señalando en la propuesta. */
export type Lugar = {
  ruta: string
  titulo: string
  /** Lo que hay en el punto señalado; vacío si se habla de la página entera. */
  trozo: string
  /** Posición del punto en la página, de 0 a 1. */
  x: number
  y: number
  /** Ancho en píxeles con el que se estaba mirando. */
  ancho: number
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
  lugar?: Lugar
  /** En las ideas, la idea de la que se habla. */
  sobre?: string
  /** En las ideas, cómo queda a partir de este mensaje. */
  estado?: EstadoIdea
  /** En las ideas de vídeos. Vale el último de cada persona, y no autoriza a producir ni a gastar nada. */
  voto?: Voto
}

/** Cuándo sale una pieza. Solo planifica: aquí no se publica nada en TikTok. */
export type Plan = {
  fecha: string
  hora: string
  /** El equipo ya la ha dejado programada en TikTok con esta fecha y hora. */
  programada: boolean
  autor?: Autor
}

/** Los cambios pedidos ya están en la pieza desde esa fecha. */
export type Hecho = { fecha: string }

export type EstiloCompleto = Pieza & { decision: Decision; hilo: Mensaje[] }
export type PiezaCompleta = EstiloCompleto & {
  plan: Plan | null
  hecho: Hecho | null
  /** Día en que salió en TikTok una versión anterior: esta es la corregida. */
  anterior: string | null
}

export const MAX_POR_DIA = 3

export const MAX_LAMINAS = 35
const MAX_MENSAJES = 200
const MAX_IDEAS = 2000
export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp']

export const prefijo = 'viajan2juntos:estudio:v1'
const claves = {
  piezas: `${prefijo}:piezas`,
  estilos: `${prefijo}:estilos`,
  hechos: `${prefijo}:hechos`,
  anteriores: `${prefijo}:anteriores`,
  vistos: `${prefijo}:vistos`,
  moviles: `${prefijo}:moviles`,
  enviados: `${prefijo}:avisos-enviados`,
  mostrados: `${prefijo}:avisos-mostrados`,
  avisados: `${prefijo}:avisados`,
  turno: `${prefijo}:turno-avisos`,
  llaves: `${prefijo}:llaves-avisos`,
  decisiones: `${prefijo}:decisiones`,
  plan: `${prefijo}:plan`,
  dias: `${prefijo}:dias`,
  videos: `${prefijo}:videos`,
  hashtags: `${prefijo}:hashtags`,
  laminas: (id: string, version: string) => `${prefijo}:laminas:${id}:${version}`,
  hilo: (id: string) => `${prefijo}:hilo:${id}`,
}

/** Las láminas subidas cuya pieza no llega a completarse caducan solas. */
const CADUCIDAD_BORRADOR = 24 * 60 * 60

export class SinAlmacen extends Error {}

export function redis() {
  const credenciales = credencialesRedis()
  if (!credenciales) throw new SinAlmacen('Redis no está configurado')
  return new Redis(credenciales)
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
  const [piezas, decisiones, planes, hechos, anteriores, hashtags] = await Promise.all([
    cliente.hgetall<Record<string, Pieza>>(claves.piezas),
    cliente.hgetall<Record<string, Decision>>(claves.decisiones),
    cliente.hgetall<Record<string, Plan>>(claves.plan),
    cliente.hgetall<Record<string, string>>(claves.hechos),
    cliente.hgetall<Record<string, string>>(claves.anteriores),
    cliente.get<Record<string, string>>(claves.hashtags),
  ])
  const completas = await Promise.all(
    Object.values(piezas ?? {}).map(async (pieza) => {
      const decision = decisionVigente(pieza, decisiones?.[pieza.id])
      const hilo = await leerHilo(pieza.id)
      return {
        ...pieza,
        etiquetas: hashtags?.[pieza.id] ?? pieza.etiquetas,
        decision,
        hilo,
        plan: planes?.[pieza.id] ?? null,
        hecho: hechoVigente(decision, hilo, hechos?.[pieza.id]),
        anterior: anteriores?.[pieza.id] ?? null,
      }
    }),
  )
  return completas.sort((a, b) => a.subida.localeCompare(b.subida))
}

/** El aviso vale hasta que se decide sobre la pieza o se pide otro cambio. */
function hechoVigente(decision: Decision, hilo: Mensaje[], fecha: string | undefined): Hecho | null {
  const ultimaNota = hilo.findLast(({ de }) => de === 'equipo')
  if (!fecha || decision.estado !== 'pendiente' || (ultimaNota && ultimaNota.fecha > fecha)) return null
  return { fecha }
}

/** Señala que ya salió otra versión en TikTok, o lo quita si no hay fecha. */
export async function marcarAnterior(id: string, fecha: string | null) {
  if (fecha) await redis().hset(claves.anteriores, { [id]: fecha })
  else await redis().hdel(claves.anteriores, id)
}

export async function marcarHecho(id: string) {
  await redis().hset(claves.hechos, { [id]: new Date().toISOString() })
}

export async function marcarVisto(id: string, autor: Autor) {
  await redis().hset(claves.vistos, { [`${autor}:${id}`]: new Date().toISOString() })
}

/** Todo lo que se revisa, con lo que cada persona tiene por ver. */
export async function leerTodo() {
  const [piezas, estilos, web, ideas, videos, vistos] = await Promise.all([
    listarPiezas(), listarEstilos(), leerHilo(WEB), leerHilo(IDEAS), leerVideos(), redis().hgetall<Record<string, string>>(claves.vistos),
  ])
  const novedades = Object.fromEntries(
    AUTORES.map((autor) => [autor, novedadesDe(autor, { piezas, estilos, web, ideas, videos, vistos: vistos ?? {} })]),
  ) as Record<Autor, Novedad[]>
  return { piezas, estilos, web, ideas, videos, novedades }
}

/* ---------- Avisos en el móvil ---------- */

/** El par de llaves firma los avisos. Nace aquí la primera vez y no sale de la base de datos. */
export async function llavesDeAvisos() {
  const cliente = redis()
  const guardadas = await cliente.get<Llaves>(claves.llaves)
  if (guardadas) return guardadas
  await cliente.set(claves.llaves, crearLlaves(), { nx: true }) // si dos llegan a la vez, vale la primera
  return (await cliente.get<Llaves>(claves.llaves)) as Llaves
}

const claveMovil = (endpoint: string) => createHash('sha256').update(endpoint).digest('hex')

export type Movil = { autor: Autor; suscripcion: Suscripcion }

export async function guardarMovil(movil: Movil) {
  await redis().hset(claves.moviles, { [claveMovil(movil.suscripcion.endpoint)]: movil })
}

export async function olvidarMovil(endpoint: string) {
  const [cliente, movil] = [redis(), claveMovil(endpoint)]
  await Promise.all([claves.moviles, claves.enviados, claves.mostrados].map((clave) => cliente.hdel(clave, movil)))
}

export async function listarMoviles() {
  return Object.values((await redis().hgetall<Record<string, Movil>>(claves.moviles)) ?? {})
}

const GUARDA_AVISOS = 90 * 24 * 60 * 60

/** Solo la hora del último: sirve para saber si los avisos llegan. */
async function apuntarAviso(clave: string, endpoint: string) {
  await redis().hset(clave, { [claveMovil(endpoint)]: new Date().toISOString() })
  await redis().expire(clave, GUARDA_AVISOS)
}
export const apuntarEnviado = (endpoint: string) => apuntarAviso(claves.enviados, endpoint)

/** Lo dice el propio móvil al enseñar el aviso. Solo cuenta si es uno de los apuntados. */
export async function apuntarMostrado(endpoint: string) {
  if (await redis().hexists(claves.moviles, claveMovil(endpoint))) await apuntarAviso(claves.mostrados, endpoint)
}

/** Cómo van los avisos de cada móvil, sin su dirección. */
export async function estadoDeAvisos() {
  const [moviles, enviados, mostrados] = await Promise.all([
    listarMoviles(), redis().hgetall<Record<string, string>>(claves.enviados), redis().hgetall<Record<string, string>>(claves.mostrados),
  ])
  return moviles.map(({ autor, suscripcion: { endpoint } }) => ({
    autor,
    servicio: new URL(endpoint).hostname,
    enviado: enviados?.[claveMovil(endpoint)] ?? null,
    mostrado: mostrados?.[claveMovil(endpoint)] ?? null,
  }))
}

/** De qué novedades se ha avisado ya a cada persona: solo se vuelve a avisar de lo posterior. */
export async function leerAvisados() {
  return (await redis().hgetall<Record<string, string>>(claves.avisados)) ?? {}
}

export async function marcarAvisado(autor: Autor, hasta = new Date().toISOString()) {
  await redis().hset(claves.avisados, { [autor]: hasta })
}

/** Quien coge el turno avisa por toda la tanda. Caduca solo por si el servidor se para a medias. */
export const tomarTurno = async (segundos: number) => (await redis().set(claves.turno, 1, { nx: true, ex: segundos })) === 'OK'
export const soltarTurno = () => redis().del(claves.turno)

/** Van en su propia lista para que nada que publique o planifique piezas pueda cogerlos. */
export async function listarEstilos(): Promise<EstiloCompleto[]> {
  const cliente = redis()
  const [estilos, decisiones] = await Promise.all([
    cliente.hgetall<Record<string, Pieza>>(claves.estilos),
    cliente.hgetall<Record<string, Decision>>(claves.decisiones),
  ])
  const completos = await Promise.all(
    Object.values(estilos ?? {}).map(async (estilo) => ({
      ...estilo,
      decision: decisionVigente(estilo, decisiones?.[estilo.id]),
      hilo: await leerHilo(estilo.id),
    })),
  )
  return completos.sort((a, b) => a.subtitulo.localeCompare(b.subtitulo))
}

/* ---------- Calendario ---------- */

export function fechaValida(valor: unknown): valor is string {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const fecha = new Date(`${valor}T12:00:00Z`)
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor)
}

/** Devuelve null si ese día ya tiene el máximo de publicaciones. */
export const horaValida = (hora: unknown): hora is string => typeof hora === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(hora)

export async function guardarPlan(id: string, plan: Plan) {
  const cliente = redis()
  const planes = (await cliente.hgetall<Record<string, Plan>>(claves.plan)) ?? {}
  const anterior = planes[id]
  const ocupan = Object.entries(planes).filter(([otra, { fecha }]) => otra !== id && fecha === plan.fecha)
  if (anterior?.fecha !== plan.fecha && ocupan.length >= MAX_POR_DIA) return null
  await cliente.hset(claves.plan, { [id]: plan })
  // Un día que cambia deja de estar listo: hay que volver a mirarlo.
  if (anterior?.fecha !== plan.fecha || anterior.hora !== plan.hora) {
    await cliente.hdel(claves.dias, plan.fecha, ...(anterior ? [anterior.fecha] : []))
  }
  return plan
}

export const leerPlan = (id: string) => redis().hget<Plan>(claves.plan, id)

export async function quitarPlan(id: string) {
  const cliente = redis()
  const anterior = await cliente.hget<Plan>(claves.plan, id)
  if (!anterior) return
  await cliente.hdel(claves.plan, id)
  await cliente.hdel(claves.dias, anterior.fecha)
}

/** Días que el equipo ha dado por listos, con quién lo hizo. */
export async function leerDias() {
  return (await redis().hgetall<Record<string, Autor | ''>>(claves.dias)) ?? {}
}

export async function marcarDia(fecha: string, listo: boolean, autor?: Autor) {
  if (listo) await redis().hset(claves.dias, { [fecha]: autor ?? '' })
  else await redis().hdel(claves.dias, fecha)
}

/* ---------- Piezas ---------- */

export function leerPieza(id: string) {
  return redis().hget<Pieza>(claves.piezas, id)
}

/** Una pieza o un estilo: lo que admite notas y decisiones. */
export async function leerFicha(id: string) {
  return (await leerPieza(id)) ?? redis().hget<Pieza>(claves.estilos, id)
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

export async function anadirMensaje(id: string, datos: Pick<Mensaje, 'de' | 'texto' | 'lamina' | 'autor' | 'lugar' | 'sobre' | 'estado' | 'voto'>) {
  const mensaje: Mensaje = { id: randomUUID(), ...datos, fecha: new Date().toISOString() }
  const cliente = redis()
  await cliente.rpush(claves.hilo(id), mensaje)
  await cliente.ltrim(claves.hilo(id), -(id === IDEAS ? MAX_IDEAS : MAX_MENSAJES), -1)
  return mensaje
}

export const leerVideos = () => redis().get<Videos>(claves.videos)

/** Corregir los textos no la convierte en nueva; añadir ideas, sí. */
export async function guardarVideos(videos: Omit<Videos, 'subida'>) {
  const anterior = await leerVideos()
  const conocidas = new Map(anterior?.ideas.map((idea) => [idea.id, idea]))
  const subida = anterior && videos.ideas.every(({ id }) => conocidas.has(id)) ? anterior.subida : new Date().toISOString()
  const ideas = videos.ideas.map((idea) => ({ ...idea, nueva: conocidas.has(idea.id) ? conocidas.get(idea.id)?.nueva : Boolean(anterior) }))
  await redis().set(claves.videos, { ...videos, ideas, subida })
}

export async function existeIdea(idea: string) {
  if (!esVideo(idea)) return (await leerHilo(IDEAS)).some(({ id, sobre }) => id === idea && !sobre)
  const videos = await leerVideos()
  return Boolean(videos && [videos.pregunta, ...videos.ideas].some(({ id }) => id === idea))
}

/** Al deshacer se retira la nota, salvo que ya se haya seguido hablando después. */
export async function retirarUltimoMensaje(id: string, mensaje: string) {
  const ultimo = (await redis().lrange<Mensaje>(claves.hilo(id), -1, -1))[0]
  if (mensaje && ultimo?.id === mensaje) await redis().lrem(claves.hilo(id), -1, ultimo)
}

/** Quita mensajes concretos. Si la decisión salió de uno de ellos, la pieza vuelve a estar por revisar. */
export async function retirarMensajes(id: string, mensajes: string[]) {
  const cliente = redis()
  const sobran = (await leerHilo(id)).filter((mensaje) => mensajes.includes(mensaje.id))
  for (const mensaje of sobran) await cliente.lrem(claves.hilo(id), 1, mensaje)
  const decision = await cliente.hget<Decision>(claves.decisiones, id)
  if (decision && sobran.some((mensaje) => mensaje.id === decision.mensaje)) await cliente.hdel(claves.decisiones, id)
  return sobran.length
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
  const publicada = await leerFicha(id)
  if (publicada?.version !== version) await cliente.expire(clave, CADUCIDAD_BORRADOR)
}

export function leerLamina(id: string, version: string, n: number) {
  return redis().hget<{ tipo: string; base64: string }>(claves.laminas(id, version), String(n))
}

/** Van aparte de la pieza: corregirlos no crea otra versión ni anula el visto bueno. Mandan sobre los de la pieza. */
export async function guardarHashtags(piezas: Record<string, string>) {
  await redis().set(claves.hashtags, piezas)
}

/** Devuelve false si todavía falta por subir alguna lámina. */
export async function guardarPieza(pieza: Pieza) {
  const cliente = redis()
  const clave = claves.laminas(pieza.id, pieza.version)
  const subidas = new Set((await cliente.hkeys(clave)).map(String))
  if (pieza.laminas.some((_, i) => !subidas.has(String(i + 1)))) return false

  const lista = pieza.tipo ? claves.estilos : claves.piezas
  const anterior = await cliente.hget<Pieza>(lista, pieza.id)
  await cliente.persist(clave)
  // Volver a subir lo mismo no la convierte en nueva.
  await cliente.hset(lista, { [pieza.id]: anterior?.version === pieza.version ? { ...pieza, subida: anterior.subida } : pieza })
  if (anterior && anterior.version !== pieza.version) {
    await cliente.del(claves.laminas(pieza.id, anterior.version))
  }
  return true
}

export async function borrarPieza(id: string) {
  const cliente = redis()
  const pieza = await leerFicha(id)
  await cliente.hdel(claves.piezas, id)
  await cliente.hdel(claves.estilos, id)
  await cliente.hdel(claves.hechos, id)
  await cliente.hdel(claves.anteriores, id)
  await cliente.hdel(claves.vistos, ...AUTORES.map((autor) => `${autor}:${id}`))
  await cliente.hdel(claves.decisiones, id)
  await quitarPlan(id)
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
