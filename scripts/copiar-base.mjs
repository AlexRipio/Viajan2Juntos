#!/usr/bin/env node
// Copia entera de la base de datos (Upstash, por su API REST). No borra ni cambia nada en el origen.
//
//   ORIGEN_URL=… ORIGEN_TOKEN=… node scripts/copiar-base.mjs guardar <archivo.json>   copia de seguridad
//   ORIGEN_URL=… ORIGEN_TOKEN=… DESTINO_URL=… DESTINO_TOKEN=… node scripts/copiar-base.mjs pasar
//
// `pasar` exige un destino vacío y al terminar compara las dos bases clave a clave.
// El archivo lleva correos y piezas sin publicar: nunca en git, que es público.
import { writeFileSync } from 'node:fs'

const LEER = {
  string: (k) => ['GET', k],
  hash: (k) => ['HGETALL', k],
  list: (k) => ['LRANGE', k, 0, -1],
  set: (k) => ['SMEMBERS', k],
  zset: (k) => ['ZRANGE', k, 0, -1, 'WITHSCORES'],
}
const ESCRIBIR = {
  string: (k, v) => ['SET', k, v],
  hash: (k, v) => ['HSET', k, ...v],
  list: (k, v) => ['RPUSH', k, ...v],
  set: (k, v) => ['SADD', k, ...v],
  zset: (k, v) => ['ZADD', k, ...v.flatMap((_, i) => (i % 2 ? [] : [v[i + 1], v[i]]))],
}

function base(nombre) {
  const [url, token] = [process.env[`${nombre}_URL`], process.env[`${nombre}_TOKEN`]]
  if (!url || !token) throw new Error(`Faltan ${nombre}_URL y ${nombre}_TOKEN`)
  return async (...orden) => {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(orden), signal: AbortSignal.timeout(60_000) })
    const { result, error } = await r.json()
    if (!r.ok || error) throw new Error(`${orden[0]} en ${nombre}: ${error ?? r.status}`)
    return result
  }
}

async function leer(pedir) {
  const claves = new Set()
  let cursor = '0'
  do {
    const [siguiente, tanda] = await pedir('SCAN', cursor, 'COUNT', 500)
    tanda.forEach((clave) => claves.add(clave))
    cursor = String(siguiente)
  } while (cursor !== '0')
  const todo = {}
  for (const clave of [...claves].sort()) {
    const tipo = await pedir('TYPE', clave)
    if (tipo === 'none') continue // ha caducado mientras se leía
    if (!LEER[tipo]) throw new Error(`Tipo sin copiar: ${tipo} en ${clave}`)
    todo[clave] = { tipo, valor: await pedir(...LEER[tipo](clave)), caduca: await pedir('PTTL', clave) }
  }
  return todo
}

/** Compara el contenido; el orden de tablas y conjuntos da igual. Lo que caduca solo (límites, borradores) no cuenta. */
function resumen(todo) {
  const pares = (v) => v.flatMap((_, i) => (i % 2 ? [] : [JSON.stringify([v[i], v[i + 1]])])).sort()
  return Object.fromEntries(Object.entries(todo).filter(([, { caduca }]) => caduca < 0).map(([clave, { tipo, valor }]) => [
    clave, JSON.stringify([tipo, tipo === 'hash' || tipo === 'zset' ? pares(valor) : tipo === 'set' ? [...valor].sort() : valor]),
  ]))
}

const [accion, archivo] = process.argv.slice(2)
if (accion === 'guardar' && archivo) {
  const todo = await leer(base('ORIGEN'))
  writeFileSync(archivo, JSON.stringify(todo), { mode: 0o600, flag: 'wx' })
  console.log(`Guardadas ${Object.keys(todo).length} claves`)
} else if (accion === 'pasar') {
  const [origen, destino] = [base('ORIGEN'), base('DESTINO')]
  if (await destino('DBSIZE')) throw new Error('El destino no está vacío: no se toca')
  const todo = await leer(origen)
  for (const [clave, { tipo, valor, caduca }] of Object.entries(todo)) {
    await destino(...ESCRIBIR[tipo](clave, valor))
    if (caduca > 0) await destino('PEXPIRE', clave, caduca)
  }
  const [antes, despues] = [resumen(todo), resumen(await leer(destino))]
  const distintas = [...new Set([...Object.keys(antes), ...Object.keys(despues)])].filter((clave) => antes[clave] !== despues[clave])
  if (distintas.length) throw new Error(`No coinciden ${distintas.length} claves: ${distintas.slice(0, 5).join(', ')}`)
  console.log(`Pasadas ${Object.keys(todo).length} claves; las que no caducan coinciden`)
} else throw new Error('Uso: guardar <archivo.json> | pasar')
