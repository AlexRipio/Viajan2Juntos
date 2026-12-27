/*
 * Prepara los datos fijos de la pantalla /planifica. Se lanza a mano cuando haya que ponerlos al día:
 *   node scripts/planifica-datos.mjs <airports.csv> <carpeta de all-the-cities>
 * Fuentes: OurAirports (dominio público), Natural Earth por world-atlas (dominio público), GeoNames por all-the-cities (CC BY 4.0)
 * y nombres de países en español de i18n-iso-countries (MIT).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { geoArea, geoBounds, geoContains } from 'd3-geo'
import { feature } from 'topojson-client'

const [, , csv, carpetaCiudades, carpetaPaises] = process.argv
const pide = createRequire(import.meta.url)
const mundo = pide('world-atlas/countries-50m.json')
const ciudades = pide(`${carpetaCiudades}/index.js`)
const nombres = JSON.parse(readFileSync(`${carpetaPaises}/langs/es.json`, 'utf8')).countries
const codigos = JSON.parse(readFileSync(`${carpetaPaises}/codes.json`, 'utf8'))
const redondo = (n, d = 2) => Number(n.toFixed(d))

// ── Aeropuertos con vuelos regulares ──
const filas = readFileSync(csv, 'utf8').split('\n').map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replaceAll('""', '"')))
const cab = filas[0]
const col = (f, n) => f[cab.indexOf(n)]
const aeropuertos = filas.slice(1)
  .filter((f) => col(f, 'iata_code')?.length === 3 && col(f, 'scheduled_service') === 'yes' && /^(large|medium)/.test(col(f, 'type')))
  .map((f) => [col(f, 'iata_code'), redondo(+col(f, 'latitude_deg')), redondo(+col(f, 'longitude_deg')), col(f, 'iso_country'), col(f, 'type')[0] === 'l' ? 1 : 0, col(f, 'municipality') || col(f, 'name')])
writeFileSync('public/planifica/aeropuertos.json', JSON.stringify(aeropuertos))

// ── Países ──
const capital = new Map()
for (const c of ciudades) if (c.featureCode === 'PPLC') capital.set(c.country, c)
const paises = codigos.flatMap(([cc, , num]) => {
  const n = nombres[cc]
  const cap = capital.get(cc)
  return n && cap ? [[cc, Number(num), Array.isArray(n) ? n[0] : n, redondo(cap.loc.coordinates[1]), redondo(cap.loc.coordinates[0])]] : []
})
writeFileSync('public/planifica/paises.json', JSON.stringify(paises))

// ── Puntos del globo: una malla regular sobre tierra firme, cada uno con el código numérico de su país ──
const fc = feature(mundo, mundo.objects.countries).features.filter((f) => f.id !== '010')
const partes = fc.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((coordinates) => {
  let g = { type: 'Polygon', coordinates }
  if (geoArea(g) > 2 * Math.PI) g = { type: 'Polygon', coordinates: coordinates.map((a) => [...a].reverse()) }
  return { id: Number(f.id) || 0, g, b: geoBounds(g) }
}))
const PASO = 1.7
const puntos = []
for (let lat = -56; lat <= 80; lat += PASO) {
  const n = Math.round((360 * Math.cos((lat * Math.PI) / 180)) / PASO)
  for (let i = 0; i < n; i++) {
    const lon = -180 + (360 * i) / n
    const p = partes.find(({ g, b: [[o, s], [e, no]] }) => lat >= s && lat <= no && (o <= e ? lon >= o && lon <= e : lon >= o || lon <= e) && geoContains(g, [lon, lat]))
    if (p) puntos.push(redondo(lat, 1), redondo(lon, 1), p.id)
  }
}
writeFileSync('public/planifica/globo.json', JSON.stringify(puntos))
console.log(aeropuertos.length, 'aeropuertos;', paises.length, 'países;', puntos.length / 3, 'puntos')
