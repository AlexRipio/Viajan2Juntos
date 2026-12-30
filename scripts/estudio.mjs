#!/usr/bin/env node
// Automatización de la zona privada de revisión.
//
//   node scripts/estudio.mjs subir <carpeta>   sube o actualiza una pieza
//   node scripts/estudio.mjs estado            muestra decisiones, comentarios y fechas en JSON
//   node scripts/estudio.mjs pendientes        solo las notas del equipo que nadie ha contestado
//   node scripts/estudio.mjs responder <id> <texto>   contesta en la conversación de una pieza
//   node scripts/estudio.mjs hecho <id> [texto]       avisa al entrar de que todos sus cambios ya están puestos
//   node scripts/estudio.mjs avisar            manda un aviso al móvil a quien tenga algo nuevo por ver
//                                              (subir, responder y hecho ya avisan solos un minuto después, agrupados y nunca de noche;
//                                              «avisar» recoge lo que quede y los recordatorios del calendario, y dice cuántos móviles hay)
//   node scripts/estudio.mjs avisos            dice, por móvil, cuándo salió y cuándo se enseñó el último aviso; no manda nada
//   node scripts/estudio.mjs retirar <id> <mensaje...>  quita esos mensajes de la conversación
//   node scripts/estudio.mjs idea <idea-…> <recibida|en-marcha|hecha|mas-adelante> [texto]  dice cómo va una idea
//                                              (las ideas salen en «pendientes»; se contestan con «responder <idea-…> <texto>»)
//                                              (el id «web» es la conversación sobre la web)
//   node scripts/estudio.mjs videos <ideas.json>  sube la lista de ideas de vídeos para valorar (el archivo, fuera del repositorio)
//                                              (los votos y comentarios salen en «pendientes» con ids «video-…»; se contestan con «responder»)
//   node scripts/estudio.mjs hashtags <hashtags.json>  cambia los hashtags que enseña la app, sin tocar versiones, vistos buenos ni fechas. Sustituye la lista entera
//   node scripts/estudio.mjs leido <video-…>   da por leído lo último de esa idea, sin contestar ni avisar a nadie
//   node scripts/estudio.mjs sin-fecha <id>    la saca del calendario y conserva la decisión
//   node scripts/estudio.mjs fecha <id> <AAAA-MM-DD> <HH:MM>  la pone en el calendario o la mueve; no cambia la decisión
//   node scripts/estudio.mjs anterior <id> <AAAA-MM-DD|no>  avisa de que otra versión ya salió en TikTok ese día
//   node scripts/estudio.mjs borrar <id>       borra una pieza
//   node scripts/estudio.mjs recoger <carpeta>  copia ahí las fotos y los vídeos que han mandado, comprueba cada copia y solo entonces los borra del almacén
//                                              (detrás de un proxy, con NODE_USE_ENV_PROXY=1)
//   node scripts/estudio.mjs ocultar-envio <id>  quita de la lista de la app algo ya recogido
//   node scripts/estudio.mjs soltar-actividad  desliga los aparatos que ven el registro de actividad (solo si Alex lo pide)
//
// Con "tipo": "estilo" en pieza.json, cada imagen es una opción entre las que elegir.
// Con "tipo": "ejemplo" y "ejemplo": { "de": <id del estilo>, "opcion": <n> }, es el carrusel entero de esa opción.
// Con "video": { "archivo": "x.mp4", "segundos": 30 } y un id «clip-…», es un vídeo para aprobar: copia ligera en MP4 (H.264 y AAC, 15 MB máximo),
// la primera imagen es la portada de las listas (4:5) y la última, la del propio vídeo (9:16). Detrás de un proxy, con NODE_USE_ENV_PROXY=1.
// La carpeta lleva un pieza.json y las imágenes (JPG, PNG o WebP, 3 MB máximo).
// Se envían en WebP a 1080 px, que pesa menos de la mitad: hace falta `npm install` (sharp).
// No guardes esas carpetas en este repositorio: es público.
// Variables: ESTUDIO_TOKEN (obligatoria) y ESTUDIO_URL (opcional).
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { access, appendFile, mkdir, readFile, rename, rm, stat } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const base = process.env.ESTUDIO_URL ?? 'https://viajan2juntos.es'
const token = process.env.ESTUDIO_TOKEN
const formatos = ['.jpg', '.jpeg', '.png', '.webp']

async function pedir(ruta, opciones) {
  return llamar(`piezas${ruta}`, opciones)
}

async function llamar(ruta, { method = 'GET', body, tipo } = {}) {
  const respuesta = await fetch(`${base}/estudio/admin/${ruta}`, {
    method,
    body,
    headers: { Authorization: `Bearer ${token}`, ...(tipo && { 'Content-Type': tipo }) },
  })
  const datos = await respuesta.json().catch(() => null)
  // El alojamiento contesta a veces con una página de espera (202): sin JSON no se ha hecho nada.
  if (respuesta.ok && (!datos || respuesta.status === 202)) throw new Error(`El servidor no ha contestado bien en ${method} ${ruta}: no se ha guardado nada, prueba en un rato`)
  if (!respuesta.ok) throw new Error(`${respuesta.status} ${datos?.error ?? 'Error'} en ${method} ${ruta}`)
  return datos
}

async function subir(carpeta) {
  const { default: sharp } = await import('sharp')
  const ficha = JSON.parse(await readFile(join(carpeta, 'pieza.json'), 'utf8'))
  const imagenes = await Promise.all(
    ficha.laminas.map(async ({ archivo }) => {
      if (!formatos.includes(extname(archivo).toLowerCase())) throw new Error(`Formato no admitido: ${archivo}`)
      return { contenido: await readFile(join(carpeta, archivo)) }
    }),
  )
  // La versión sale del contenido: si no cambia nada, la decisión se conserva.
  const resumen = createHash('sha256').update(JSON.stringify(ficha))
  imagenes.forEach(({ contenido }) => resumen.update(contenido))
  const video = ficha.video && await readFile(join(carpeta, ficha.video.archivo))
  if (video) resumen.update(video)
  const version = resumen.digest('hex').slice(0, 16)

  for (const [i, { contenido }] of imagenes.entries()) {
    const ligera = await sharp(contenido)
      .rotate()
      .resize({ width: 1080, withoutEnlargement: true })
      .webp({ quality: 84, smartSubsample: true })
      .toBuffer()
    await pedir(`/${ficha.id}/laminas/${i + 1}?version=${version}`, { method: 'PUT', body: ligera, tipo: 'image/webp' })
  }
  if (video) {
    const { url, trozo = video.length } = await pedir(`/${ficha.id}/video`, { method: 'POST', body: JSON.stringify({ version, bytes: video.length }), tipo: 'application/json' })
    for (let desde = 0; desde < video.length; desde += trozo) {
      const respuesta = await fetch(trozo < video.length ? `${url}&desde=${desde}` : url, { method: 'PUT', body: video.subarray(desde, desde + trozo), headers: { 'Content-Type': 'video/mp4' } })
      if (respuesta.status !== 200) throw new Error(`No se ha subido el vídeo: ${respuesta.status}`)
    }
  }
  await pedir(`/${ficha.id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...ficha, version }),
    tipo: 'application/json',
  })
  console.log(`Subida: ${ficha.id} (${imagenes.length} imágenes, versión ${version})`)
}

async function estado() {
  const { piezas, estilos = [], web = [], ideas = [] } = await pedir('')
  const fichas = [...piezas, ...estilos].map(({ id, titulo, decision, hilo, plan, hecho, anterior }) => ({ id, titulo, ...decision, plan, hecho, anterior, hilo }))
  console.log(JSON.stringify([...fichas, { id: 'web', titulo: 'WEB NUEVA', hilo: web }, { id: 'ideas', titulo: 'IDEAS', hilo: ideas }], null, 2))
}

async function pendientes() {
  const { piezas, estilos = [], web = [], ideas = [], videos } = await pedir('')
  for (const { id, titulo, decision, hilo } of [...piezas, ...estilos, { id: 'web', titulo: 'WEB NUEVA', hilo: web }]) {
    const nuevas = hilo.slice(hilo.findLastIndex(({ de }) => de === 'claude') + 1)
    if (nuevas.length) console.log(JSON.stringify({ id, titulo, estado: decision?.estado, notas: nuevas }, null, 2))
  }
  for (const { id, titulo, texto } of videos ? [videos.pregunta, ...videos.ideas] : []) {
    const hilo = ideas.filter(({ sobre }) => sobre === id)
    const nuevas = hilo.slice(hilo.findLastIndex(({ de }) => de === 'claude') + 1)
    if (nuevas.length) {
      console.log(JSON.stringify({
        id, titulo: texto ? 'IDEAS DE VÍDEOS: PREGUNTA ABIERTA' : `IDEA DE VÍDEO: ${titulo}`,
        que_es: `Voto o comentario sobre una idea de vídeo; no habla de ningún carrusel. Va al hilo que ${id.startsWith('video-codigo-') ? 'promociona los códigos de descuento' : 'prepara los vídeos'}. Vale el último voto de cada persona. Se contesta con «responder», o se cierra sin avisar con «leido», y este id. Un «me-gusta» no autoriza a producir ni a gastar: eso lo decide Alex.`,
        ...(texto && { pregunta: texto }), notas: nuevas,
      }, null, 2))
    }
  }
  for (const idea of ideas.filter(({ sobre }) => !sobre)) {
    const hilo = [idea, ...ideas.filter(({ sobre }) => sobre === idea.id)]
    const nuevas = hilo.slice(hilo.findLastIndex(({ de }) => de === 'claude') + 1)
    if (nuevas.length) {
      console.log(JSON.stringify({
        id: `idea-${idea.id}`, titulo: `IDEA DE ${(idea.autor ?? 'EQUIPO').toUpperCase()}`,
        que_es: 'Propuesta libre de contenido nuevo; no habla de ningún carrusel que ya exista. Se contesta con «responder» y este id. Publicar o gastar lo decide Alex.',
        ...(nuevas[0] !== idea && { idea: idea.texto }), notas: nuevas,
      }, null, 2))
    }
  }
}

/** Contesta a una idea o cambia cómo va. */
const sobreIdea = (id, estado, palabras, leido) => pedir('/ideas/mensajes', {
  method: 'POST', body: JSON.stringify({ sobre: id.replace(/^idea-/, ''), estado, leido, texto: palabras.join(' ') }), tipo: 'application/json',
})

const huellaDe = async (archivo) => {
  const huella = createHash('sha256')
  for await (const trozo of createReadStream(archivo)) huella.update(trozo)
  return huella.digest('hex')
}

/** Copia lo mandado. Si algo falla, el archivo sigue en el almacén para la próxima vez. */
async function recoger(carpeta) {
  const { envios } = await llamar('envios')
  await mkdir(carpeta, { recursive: true })
  const recogidos = []
  const fallos = []
  for (const { id, autor, nombre, nota, clase, pedido } of envios) {
    try {
      const fecha = new Date(pedido).toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).replace(' ', '_').replaceAll(':', '-')
      const limpio = nombre.normalize('NFD').replace(/[^\w.-]+/g, '-').replace(/^[.-]+/, '')
      const archivo = `${fecha}_${autor}_${id.slice(0, 8)}_${limpio}`
      const destino = join(carpeta, archivo)
      const { url, bytes } = await llamar(`envios/${id}`, { method: 'POST' })
      const respuesta = await fetch(url)
      if (!respuesta.ok) throw new Error(`Descarga: ${respuesta.status}`)
      const huella = createHash('sha256')
      const contar = new Transform({ transform(trozo, _, sigue) { huella.update(trozo); sigue(null, trozo) } })
      await pipeline(Readable.fromWeb(respuesta.body), contar, createWriteStream(`${destino}.parte`))
      const esperada = huella.digest('hex')
      // La carpeta es de red: se vuelve a leer del disco antes de dar la copia por buena.
      await new Promise((listo) => setTimeout(listo, Number(process.env.ESPERA_COPIA ?? 10_000)))
      const { size } = await stat(`${destino}.parte`)
      if (size !== bytes || (await huellaDe(`${destino}.parte`)) !== esperada) {
        await rm(`${destino}.parte`, { force: true })
        throw new Error('La copia no está completa')
      }
      await rename(`${destino}.parte`, destino)
      await access(destino)
      await llamar(`envios/${id}`, { method: 'DELETE', body: JSON.stringify({ bytes: size }), tipo: 'application/json' })
      const ficha = { id, archivo, autor, clase, nota, nombre, mandado: new Date(pedido).toISOString(), bytes, sha256: esperada }
      await appendFile(join(carpeta, 'recogidos.jsonl'), `${JSON.stringify(ficha)}\n`)
      recogidos.push(ficha)
    } catch (error) {
      fallos.push({ id, nombre, error: error.cause?.message ?? error.message })
    }
  }
  console.log(JSON.stringify({ recogidos, fallos }, null, 2))
  if (fallos.length) process.exitCode = 1
}

const [accion, valor, ...resto] = process.argv.slice(2)
if (!token) throw new Error('Falta ESTUDIO_TOKEN')
if (accion === 'subir' && valor) await subir(valor)
else if (accion === 'recoger' && valor) await recoger(valor)
else if (accion === 'ocultar-envio' && valor) await llamar(`envios/${valor}`, { method: 'PATCH' })
else if (accion === 'estado') await estado()
else if (accion === 'pendientes') await pendientes()
else if (accion === 'avisar') console.log(JSON.stringify(await llamar('avisar', { method: 'POST' })))
else if (accion === 'avisos') console.log(JSON.stringify(await llamar('avisar'), null, 2))
else if (accion === 'soltar-actividad') await llamar('actividad', { method: 'DELETE' })
else if (accion === 'videos' && valor) {
  const { ideas } = await llamar('videos', { method: 'PUT', body: await readFile(valor, 'utf8'), tipo: 'application/json' })
  console.log(`Subidas: ${ideas} ideas de vídeos`)
} else if (accion === 'hashtags' && valor) {
  const { piezas } = await llamar('hashtags', { method: 'PUT', body: await readFile(valor, 'utf8'), tipo: 'application/json' })
  console.log(`Hashtags de ${piezas} piezas`)
} else if (valor?.startsWith('video-') && accion === 'leido') await sobreIdea(valor, undefined, [], true)
else if (/^(idea|video)-/.test(valor) && accion === 'responder' && resto.length) await sobreIdea(valor, undefined, resto)
else if (valor?.startsWith('idea-') && accion === 'idea' && ['recibida', 'en-marcha', 'hecha', 'mas-adelante'].includes(resto[0])) await sobreIdea(valor, resto[0], resto.slice(1))
else if (valor && (accion === 'hecho' || (accion === 'responder' && resto.length))) {
  await pedir(`/${valor}/mensajes`, {
    method: 'POST',
    body: JSON.stringify({ texto: resto.join(' '), hecho: accion === 'hecho' }),
    tipo: 'application/json',
  })
} else if (accion === 'retirar' && valor && resto.length) {
  const { retirados } = await pedir(`/${valor}/mensajes`, {
    method: 'DELETE',
    body: JSON.stringify({ mensajes: resto }),
    tipo: 'application/json',
  })
  console.log(`Mensajes retirados: ${retirados}`)
} else if (valor && (accion === 'sin-fecha' || (accion === 'anterior' && resto[0]) || (accion === 'fecha' && resto[1]))) {
  const cambio = accion === 'sin-fecha' ? { plan: null } : accion === 'fecha' ? { plan: { fecha: resto[0], hora: resto[1] } } : { anterior: resto[0] === 'no' ? null : resto[0] }
  await pedir(`/${valor}`, { method: 'PATCH', body: JSON.stringify(cambio), tipo: 'application/json' })
} else if (accion === 'borrar' && valor) await pedir(`/${valor}`, { method: 'DELETE' })
else throw new Error('Uso: subir <carpeta> | estado | pendientes | avisar | avisos | responder <id> <texto> | hecho <id> [texto] | idea <idea-…> <recibida|en-marcha|hecha|mas-adelante> [texto] | retirar <id> <mensaje...> | sin-fecha <id> | fecha <id> <AAAA-MM-DD> <HH:MM> | anterior <id> <AAAA-MM-DD|no> | borrar <id> | videos <ideas.json> | hashtags <hashtags.json> | leido <video-…> | recoger <carpeta> | ocultar-envio <id> | soltar-actividad')
