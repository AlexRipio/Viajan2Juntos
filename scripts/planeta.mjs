/* Genera public/album/planeta/tierra.bin: las costas y fronteras reales (Natural Earth, dominio público)
   con todo el detalle cerca de los destinos y muy simplificadas en el resto. Uso: node scripts/planeta.mjs */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)
const earcut = (await import('earcut')).default
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/countries-10m.json'), 'utf8'))

// lon, lat de los destinos: ahí se conserva el detalle.
const focos = [[-84.2, 9.9], [-7.9, 31.6], [-6, 37.4], [-4.4, 36.7], [0, 38.6], [-6.5, 43.5], [12.5, 41.9], [12.3, 45.4], [20.1, 40.6], [29, 41.1], [80.7, 7.6], [121.5, 12]]
const conGuia = { 188: 1, 504: 2, 724: 3, 380: 4, 144: 5, 608: 6, 8: 7, 792: 8 }

const rad = Math.PI / 180
const xyz = ([lon, lat]) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)]
const focosXYZ = focos.map(xyz)
const lejos = (p) => { const q = xyz(p); return Math.min(...focosXYZ.map((f) => Math.acos(Math.min(1, f[0] * q[0] + f[1] * q[1] + f[2] * q[2])))) / rad }

// 1. Simplifica los arcos compartidos (Douglas-Peucker con tolerancia según la distancia al destino).
const { scale, translate } = topo.transform
topo.arcs = topo.arcs.map((arco) => {
  let x = 0, y = 0
  const pts = arco.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]] })
  const tol = pts.map((p) => { const d = lejos(p); return d < 7 ? .022 : Math.min(.9, .022 + (d - 7) * .02) })
  const deja = new Uint8Array(pts.length); deja[0] = deja[pts.length - 1] = 1
  const pila = [[0, pts.length - 1]]
  while (pila.length) {
    const [a, b] = pila.pop()
    let peor = 0, cual = -1
    const [ax, ay] = pts[a], bx = pts[b][0] - ax, by = pts[b][1] - ay, l = Math.hypot(bx, by)
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay
      const d = (l < 1e-9 ? Math.hypot(px, py) : Math.abs(px * by - py * bx) / l) / tol[i]
      if (d > peor) { peor = d; cual = i }
    }
    if (peor > 1) { deja[cual] = 1; pila.push([a, cual], [cual, b]) }
  }
  return pts.filter((_, i) => deja[i])
})
delete topo.transform

// 2. Triangula cada polígono y subdivide las aristas largas para que siga la curva del planeta.
const vert = [], clase = [], indice = [], lineas = []
const area = (r) => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2) }
const arista = (d) => d < 9 ? .9 : Math.min(7, .9 + (d - 9) * .22)

for (const pais of feature(topo, topo.objects.countries).features) {
  if (pais.id === '010') continue // la Antártida queda siempre debajo
  const c = conGuia[Number(pais.id)] ?? 0
  const polis = pais.geometry.type === 'Polygon' ? [pais.geometry.coordinates] : pais.geometry.coordinates
  for (const poli of polis) {
    const ext = poli[0]
    if (ext.length < 4) continue
    const d = Math.min(...ext.filter((_, i) => i % 4 === 0).map(lejos))
    if (area(ext) < (d < 8 ? .003 : d < 25 ? .06 : 1.2)) continue
    const anillos = poli.filter((r, i) => i === 0 || (r.length > 4 && area(r) > (d < 8 ? .01 : 2)))
    const plano = [], huecos = []
    anillos.forEach((r, i) => { if (i) huecos.push(plano.length / 2); r.slice(0, -1).forEach((p) => plano.push(p[0], p[1])) })
    let tri = earcut(plano, huecos)
    const pts = []; for (let i = 0; i < plano.length; i += 2) pts.push([plano[i], plano[i + 1]])
    for (let vuelta = 0; vuelta < 9; vuelta++) {
      const medio = new Map(); let partidos = 0
      const parte = (a, b) => {
        const k = a < b ? `${a},${b}` : `${b},${a}`
        if (medio.has(k)) return medio.get(k)
        const A = pts[a], B = pts[b], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]
        const largo = Math.hypot((A[0] - B[0]) * Math.cos(m[1] * rad), A[1] - B[1])
        let r = -1
        if (largo > arista(Math.min(lejos(m), lejos(A), lejos(B)))) { r = pts.length; pts.push(m); partidos++ }
        medio.set(k, r); return r
      }
      const sal = []
      for (let i = 0; i < tri.length; i += 3) {
        const [a, b, e] = [tri[i], tri[i + 1], tri[i + 2]], ab = parte(a, b), be = parte(b, e), ea = parte(e, a)
        const n = (ab >= 0) + (be >= 0) + (ea >= 0)
        if (n === 0) sal.push(a, b, e)
        else if (n === 3) sal.push(a, ab, ea, ab, b, be, ea, be, e, ab, be, ea)
        else if (n === 1) ab >= 0 ? sal.push(a, ab, e, ab, b, e) : be >= 0 ? sal.push(a, b, be, a, be, e) : sal.push(a, b, ea, ea, b, e)
        else if (ab < 0) sal.push(a, b, be, a, be, ea, ea, be, e)
        else if (be < 0) sal.push(a, ab, ea, ab, b, e, ab, e, ea)
        else sal.push(a, ab, e, ab, be, e, ab, b, be)
      }
      tri = sal
      if (!partidos) break
    }
    const base = vert.length / 3
    for (const p of pts) { vert.push(...xyz(p)); clase.push(c) }
    for (const i of tri) indice.push(base + i)
  }
}

// 3. Costas y fronteras: las costas pertenecen a un solo país; las fronteras, a dos.
const usos = new Map()
const recorre = (a, id) => a.forEach((x) => Array.isArray(x) ? recorre(x, id) : usos.set(x < 0 ? ~x : x, [...(usos.get(x < 0 ? ~x : x) ?? []), [id, x < 0]]))
topo.objects.countries.geometries.forEach((g) => g.arcs && g.id !== '010' && recorre(g.arcs, Number(g.id)))
let costa = 0
for (const [i, us] of usos) {
  let pts = topo.arcs[i]
  const d = Math.min(...pts.map(lejos)), cerrado = pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1]
  if (pts.length < 2 || (cerrado && (pts.length < 4 || area(pts) < (d < 8 ? .003 : d < 25 ? .06 : 1.2)))) continue
  if (pts.every((p) => Math.abs(Math.abs(p[0]) - 180) < .01)) continue
  if (us[0][1]) pts = [...pts].reverse() // la tierra queda siempre al mismo lado
  const fino = [pts[0]]
  for (let j = 1; j < pts.length; j++) {
    const a = pts[j - 1], b = pts[j], n = Math.ceil(Math.hypot((a[0] - b[0]) * Math.cos(a[1] * rad), a[1] - b[1]) / arista(lejos(a)))
    for (let k = 1; k <= n; k++) fino.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])
  }
  const esCosta = new Set(us.map((u) => u[0])).size === 1
  if (esCosta) costa++
  lineas.push({ pts: fino.map(xyz), cerrado, tipo: esCosta ? 0 : 1 })
}

const i16 = (a) => Int16Array.from(a, (v) => Math.round(v * 32767))
const nl = lineas.reduce((s, l) => s + l.pts.length, 0), nv = vert.length / 3
const cab = Uint32Array.from([nv, indice.length, lineas.length, nl])
// Los índices se guardan como diferencias en 16 bits cuando caben; aquí nv < 65536 siempre.
if (nv > 65535) throw new Error(`Demasiados vértices: ${nv}`)
const par = (b) => { const u = Buffer.from(b.buffer); return u.length % 4 ? Buffer.concat([u, Buffer.alloc(4 - u.length % 4)]) : u }
const bin = Buffer.concat([par(cab), par(i16(vert)), par(Uint16Array.from(indice)), par(Uint8Array.from(clase)),
  par(Uint16Array.from(lineas.flatMap((l) => [l.pts.length, l.tipo + (l.cerrado ? 2 : 0)]))), par(i16(lineas.flatMap((l) => l.pts.flat())))])
mkdirSync('public/album/planeta', { recursive: true })
writeFileSync('public/album/planeta/tierra.bin', bin)
console.log({ vertices: nv, triangulos: indice.length / 3, lineas: lineas.length, costa, puntos: nl, kB: Math.round(bin.length / 1024) })
