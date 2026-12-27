/*
 * Reparte en archivos pequeños lo que saca planifica-sitios.py, para que el navegador pida solo lo de su viaje:
 *   node scripts/planifica-sitios.mjs <carpeta con ver.csv, destinos.csv, citas.csv, PA.NUS.PPP.json y PA.NUS.FCRF.json> <carpeta de tz-lookup>
 * - public/planifica/b/xx.json: buscador, por las dos primeras letras de cada palabra.
 * - public/planifica/d/PT.json: destinos de cada país, con su interés de 0 a 10 y lo que tienen de playa, naturaleza y cultura.
 * - public/planifica/s/lat_lon.json: lo que hay que ver, en cuadrados de 5 grados.
 * - public/planifica/precios.json: nivel de precios de cada país con España = 1 (Banco Mundial, CC BY 4.0).
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { geoArea, geoBounds, geoContains, geoDistance } from 'd3-geo'
import { feature } from 'topojson-client'

const [, , entrada, carpetaTz] = process.argv
const pide = createRequire(import.meta.url)
const zonaDe = pide(`${carpetaTz}/tz.js`)
const csv = (ruta) => {
  const filas = readFileSync(ruta, 'utf8').trim().split('\n').map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replaceAll('""', '"')))
  const cab = filas.shift()
  return filas.map((f) => Object.fromEntries(cab.map((c, i) => [c, f[i]])))
}
const llano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const entre = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)))
const km = (a, b) => geoDistance([a.lon, a.lat], [b.lon, b.lat]) * 6371
const fuera = 'public/planifica'
for (const c of ['b', 'd', 's']) { rmSync(`${fuera}/${c}`, { recursive: true, force: true }); mkdirSync(`${fuera}/${c}`, { recursive: true }) }

// ── En qué país cae cada punto ──
const paises = JSON.parse(readFileSync(`${fuera}/paises.json`, 'utf8'))
const ccDe = new Map(paises.map(([cc, num]) => [num, cc]))
const mundo = pide('world-atlas/countries-10m.json')
let tierras = 0
const partes = feature(mundo, mundo.objects.countries).features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((coordinates) => {
  let g = { type: 'Polygon', coordinates }
  if (geoArea(g) > 2 * Math.PI) g = { type: 'Polygon', coordinates: coordinates.map((a) => [...a].reverse()) }
  return { cc: ccDe.get(Number(f.id)) ?? (f.properties.name === 'Kosovo' ? 'XK' : undefined), g, b: geoBounds(g), tierra: tierras++ }
})).filter((p) => p.cc)
// Trozos de tierra que el mapa separa y un puente, un túnel o un transbordador corto unen: entre ellos se va por carretera o en tren.
const unidos = [
  [[41.4, -74.3], [40.78, -73.97], [40.75, -73.3], [40.58, -74.15]], [[34.9, 138], [33.6, 134], [33.0, 131], [43.3, 142.8]], [[56, 9.3], [55.35, 10.4], [55.5, 12], [56, 14]],
  [[38.6, 16.3], [37.6, 14.2]], [[45.6, -73.0], [45.52, -73.65], [45.62, -73.78]], [[8.3, 98.9], [7.95, 98.35]], [[5.45, 100.6], [5.38, 100.25]], [[1.9, 103.4], [1.35, 103.82]],
  [[22.42, 114.12], [22.26, 114.19], [22.26, 113.95]], [[38.4, 23], [38.6, 23.85]], [[45.9, -64.4], [46.35, -63.3], [46.1, -60.7]], [[57.3, -5], [57.35, -6.3]], [[57, 15.8], [56.8, 16.7]],
  [[53, -4], [53.28, -4.35]], [[19.6, 109.9], [21.5, 110.2]],
]
const enTierra = ([lat, lon]) => partes.find((p) => geoContains(p.g, [lon, lat]))
for (const grupo of unidos) {
  const [primera, ...otras] = grupo.map((x) => enTierra(x))
  if (!primera || otras.includes(undefined)) console.log('sin tierra:', JSON.stringify(grupo.filter((x) => !enTierra(x))))
  for (const o of otras) if (o && primera) { const era = o.tierra; for (const p of partes) if (p.tierra === era) p.tierra = primera.tierra }
}
const rejilla = new Map()
for (const p of partes) {
  const [[o, s], [e, n]] = p.b
  const hasta = o <= e ? e : e + 360
  for (let x = Math.floor(o / 5) - 1; x <= Math.floor(hasta / 5) + 1; x++) for (let y = Math.floor(s / 5) - 1; y <= Math.floor(n / 5) + 1; y++) {
    const k = `${y}_${((x + 36 + 72) % 72) - 36}`
    rejilla.set(k, [...(rejilla.get(k) ?? []), p])
  }
}
const paisEn = (lat, lon) => {
  const cerca = rejilla.get(`${Math.floor(lat / 5)}_${Math.floor(lon / 5)}`) ?? []
  const dentro = cerca.find(({ g, b: [[o, s], [e, n]] }) => lat >= s && lat <= n && (o <= e ? lon >= o && lon <= e : lon >= o || lon <= e) && geoContains(g, [lon, lat]))
  if (dentro) return dentro
  // En la orilla o en un islote: el país con la costa más cercana, hasta unos 40 km.
  let gana, min = 40 / 6371
  for (const p of cerca) for (const [x, y] of p.g.coordinates[0]) if (Math.abs(y - lat) < 0.5) { const d = geoDistance([x, y], [lon, lat]); if (d < min) { min = d; gana = p } }
  return gana
}

// ── Lo que hay que ver ──
const clases = ['museo', 'templo', 'monumento', 'ruinas', 'plaza', 'mirador', 'parque', 'naturaleza', 'playa', 'mercado', 'ocio', 'barrio', 'puente']
// Una isla o una región con guía propia es un destino, no una parada de una hora.
const regiones = new Set(csv(`${entrada}/destinos.csv`).filter((d) => d.zona === '1').map((d) => d.qid))
const ver = csv(`${entrada}/ver.csv`).filter((v) => !regiones.has(v.qid) && !/^Monumentos históricos/.test(v.nombre)).map((v) => ({ ...v, lat: +v.lat, lon: +v.lon, sl: +v.sl, citas: +v.citas }))
const cuadros = new Map(), finas = new Map()
for (const v of ver) {
  const k = `${Math.floor(v.lat / 5)}_${Math.floor(v.lon / 5)}`
  cuadros.set(k, [...(cuadros.get(k) ?? []), [Number(v.qid.slice(1)), v.nombre, v.lat, v.lon, clases.indexOf(v.clase), v.sl, v.citas ? 1 : 0]])
  const f = `${Math.floor(v.lat * 5)}_${Math.floor(v.lon * 5)}`
  finas.set(f, [...(finas.get(f) ?? []), v])
}
for (const [k, filas] of cuadros) writeFileSync(`${fuera}/s/${k}.json`, JSON.stringify(filas))

// ── Destinos ──
const destinos = csv(`${entrada}/destinos.csv`).map((d) => {
  const [lat, lon, sl, largo] = [d.lat, d.lon, d.sl, d.largo].map(Number)
  let cosas = 0
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) for (const v of finas.get(`${Math.floor(lat * 5) + y}_${Math.floor(lon * 5) + x}`) ?? []) if (km({ lat, lon }, v) < 14) cosas += v.citas ? 1 : 0.4
  const propio = 0.42 * entre(Math.log(largo), 7.2, 11.3) + 0.2 * entre(Math.log(sl), 1.6, 5.4) + 0.38 * entre(Math.log(1 + cosas), 0, Math.log(45))
  // Cuánto se habla de cada cosa por cada mil letras de su guía.
  const tasa = (n, tope) => Math.round(9 * Math.min(1, (Number(n) * 1000) / largo / tope))
  return { ...d, lat, lon, sl, largo, propio, suelo: paisEn(lat, lon), gustos: [tasa(d.playa, 1.1), tasa(d.naturaleza, 1.3), tasa(d.cultura, 1.1)] }
}).filter((d) => d.suelo).map((d) => ({ ...d, cc: d.suelo.cc }))

// La mitad del interés la ponen las demás guías: cuántas lo nombran y cuántas veces sale en la de su país, frente al más nombrado de allí.
const enGuias = new Map(), enPais = new Map()
for (const { pais, qid, n } of csv(`${entrada}/citas.csv`)) if (pais) enPais.set(`${pais}|${qid}`, Number(n)); else enGuias.set(qid, Number(n))
const guiaPais = new Map(destinos.filter((d) => d.pais === '1').map((d) => [d.cc, d.title]))
for (const lista of Map.groupBy(destinos, (d) => d.cc).values()) {
  for (const d of lista) { d.pide = Math.log(1 + (enPais.get(`${guiaPais.get(d.cc)}|${d.qid}`) ?? 0)); d.suena = Math.log(1 + (enGuias.get(d.qid) ?? 0)) }
  const otros = lista.filter((d) => d.pais === '0' && d.zona === '0')
  const [a, b] = [Math.max(1.5, ...otros.map((d) => d.pide)), Math.max(2, ...otros.map((d) => d.suena))]
  for (const d of lista) d.valor = Math.round(100 * (0.5 * d.propio + 0.32 * Math.min(1, d.pide / a) + 0.18 * Math.min(1, d.suena / b))) / 10
}

const num = (q) => Number(q.slice(1))
// «Lisbon/Bairro Alto» es un trozo de Lisboa: se busca, pero no es una parada aparte.
const porPais = Map.groupBy(destinos.filter((d) => d.pais === '0' && !d.title.includes('/')), (d) => d.cc)
for (const [cc, lista] of porPais) {
  const zonas = []
  const filas = lista.sort((a, b) => b.valor - a.valor).slice(0, 700).map((d) => {
    const z = zonaDe(d.lat, d.lon)
    if (!zonas.includes(z)) zonas.push(z)
    return [num(d.qid), d.nombre, d.lat, d.lon, Number(d.zona), d.valor, d.gustos.join(''), zonas.indexOf(z), d.zona === '1' ? Math.round(Number(d.area)) : 0, d.padres ? d.padres.split(' ').map(num) : [], d.suelo.tierra]
  })
  writeFileSync(`${fuera}/d/${cc}.json`, JSON.stringify({ zonas, filas }))
}

const vacias = new Set('de del la las los el en of the and y a san santa saint new nueva nuevo ciudad isla provincia'.split(' '))
const letras = new Map()
for (const d of destinos.filter((d) => d.pais === '0')) {
  const fila = [num(d.qid), d.nombre, d.cc, d.lat, d.lon, Number(d.zona), Math.round(d.valor * 10)]
  const ingles = d.title.replace(/ \(.*\)$/, '')
  const claves = new Set([llano(d.nombre).slice(0, 2)])
  if (llano(ingles) !== llano(d.nombre)) { claves.add(llano(ingles).slice(0, 2)); fila.push(ingles) }
  if (d.sl >= 30) for (const p of llano(d.nombre).split(/[^a-z0-9]+/)) if (p.length > 2 && !vacias.has(p)) claves.add(p.slice(0, 2))
  for (const k of claves) if (/^[a-z][a-z]$/.test(k)) letras.set(k, [...(letras.get(k) ?? []), fila])
}
for (const [k, filas] of letras) writeFileSync(`${fuera}/b/${k}.json`, JSON.stringify(filas.sort((a, b) => b[6] - a[6])))

// ── Nivel de precios ──
const serie = (n) => { const m = new Map(); for (const f of JSON.parse(readFileSync(`${entrada}/${n}.json`, 'utf8'))[1]) if (f.value && !m.has(`${f.country.id}`)) m.set(f.country.id, [f.value, f.date]); return m }
const [ppa, cambio] = [serie('PA.NUS.PPP'), serie('PA.NUS.FCRF')]
// Los que usan el euro no siempre traen su cambio: vale el de la zona euro.
const euro = new Set('AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES ME XK AD MC SM BG'.split(' '))
const nivel = (cc) => { const p = ppa.get(cc)?.[0], x = cambio.get(cc)?.[0] ?? (euro.has(cc) ? (cambio.get('ES') ?? cambio.get('XC') ?? cambio.get('DE'))?.[0] : undefined); return p && x ? p / x : undefined }
const espana = nivel('ES')
const precios = Object.fromEntries(paises.flatMap(([cc]) => { const n = nivel(cc); return n ? [[cc, Math.round((n / espana) * 100) / 100]] : [] }))
writeFileSync(`${fuera}/precios.json`, JSON.stringify(precios))
console.log(destinos.length, 'destinos;', letras.size, 'letras;', cuadros.size, 'cuadros;', Object.keys(precios).length, 'precios', ['PT', 'JP', 'CH', 'VN', 'US', 'IT', 'MA'].map((c) => `${c} ${precios[c]}`).join(' '))
for (const cc of ['PT', 'JP', 'MX', 'MA', 'TH', 'US', 'IS', 'VN']) console.log(cc, porPais.get(cc).filter((d) => d.zona === '0').slice(0, 16).map((d) => `${d.nombre} ${d.valor} ${d.gustos.join('')}`).join(', '))
