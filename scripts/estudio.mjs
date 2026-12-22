#!/usr/bin/env node
// Automatización de la zona privada de revisión.
//
//   node scripts/estudio.mjs subir <carpeta>   sube o actualiza una pieza
//   node scripts/estudio.mjs estado            muestra decisiones, comentarios y fechas en JSON
//   node scripts/estudio.mjs pendientes        solo las notas del equipo que nadie ha contestado
//   node scripts/estudio.mjs responder <id> <texto>   contesta en la conversación de una pieza
//   node scripts/estudio.mjs retirar <id> <mensaje...>  quita esos mensajes de la conversación
//   node scripts/estudio.mjs borrar <id>       borra una pieza
//
// La carpeta lleva un pieza.json y las imágenes (JPG, PNG o WebP, 3 MB máximo).
// No guardes esas carpetas en este repositorio: es público.
// Variables: ESTUDIO_TOKEN (obligatoria) y ESTUDIO_URL (opcional).
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

const base = process.env.ESTUDIO_URL ?? 'https://viajan2juntos.vercel.app'
const token = process.env.ESTUDIO_TOKEN
const tipos = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }

async function pedir(ruta, { method = 'GET', body, tipo } = {}) {
  const respuesta = await fetch(`${base}/estudio/admin/piezas${ruta}`, {
    method,
    body,
    headers: { Authorization: `Bearer ${token}`, ...(tipo && { 'Content-Type': tipo }) },
  })
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) throw new Error(`${respuesta.status} ${datos.error ?? 'Error'} en ${method} ${ruta || '/'}`)
  return datos
}

async function subir(carpeta) {
  const ficha = JSON.parse(await readFile(join(carpeta, 'pieza.json'), 'utf8'))
  const imagenes = await Promise.all(
    ficha.laminas.map(async ({ archivo }) => {
      const tipo = tipos[extname(archivo).toLowerCase()]
      if (!tipo) throw new Error(`Formato no admitido: ${archivo}`)
      return { tipo, contenido: await readFile(join(carpeta, archivo)) }
    }),
  )
  // La versión sale del contenido: si no cambia nada, la decisión se conserva.
  const resumen = createHash('sha256').update(JSON.stringify(ficha))
  imagenes.forEach(({ contenido }) => resumen.update(contenido))
  const version = resumen.digest('hex').slice(0, 16)

  for (const [i, { tipo, contenido }] of imagenes.entries()) {
    await pedir(`/${ficha.id}/laminas/${i + 1}?version=${version}`, { method: 'PUT', body: contenido, tipo })
  }
  await pedir(`/${ficha.id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...ficha, version }),
    tipo: 'application/json',
  })
  console.log(`Subida: ${ficha.id} (${imagenes.length} imágenes, versión ${version})`)
}

async function estado() {
  const { piezas } = await pedir('')
  console.log(JSON.stringify(piezas.map(({ id, titulo, decision, hilo, plan }) => ({ id, titulo, ...decision, plan, hilo })), null, 2))
}

async function pendientes() {
  const { piezas } = await pedir('')
  for (const { id, titulo, decision, hilo } of piezas) {
    const nuevas = hilo.slice(hilo.findLastIndex(({ de }) => de === 'claude') + 1)
    if (nuevas.length) console.log(JSON.stringify({ id, titulo, estado: decision.estado, notas: nuevas }, null, 2))
  }
}

const [accion, valor, ...resto] = process.argv.slice(2)
if (!token) throw new Error('Falta ESTUDIO_TOKEN')
if (accion === 'subir' && valor) await subir(valor)
else if (accion === 'estado') await estado()
else if (accion === 'pendientes') await pendientes()
else if (accion === 'responder' && valor && resto.length) {
  await pedir(`/${valor}/mensajes`, {
    method: 'POST',
    body: JSON.stringify({ texto: resto.join(' ') }),
    tipo: 'application/json',
  })
} else if (accion === 'retirar' && valor && resto.length) {
  const { retirados } = await pedir(`/${valor}/mensajes`, {
    method: 'DELETE',
    body: JSON.stringify({ mensajes: resto }),
    tipo: 'application/json',
  })
  console.log(`Mensajes retirados: ${retirados}`)
} else if (accion === 'borrar' && valor) await pedir(`/${valor}`, { method: 'DELETE' })
else throw new Error('Uso: subir <carpeta> | estado | pendientes | responder <id> <texto> | retirar <id> <mensaje...> | borrar <id>')
