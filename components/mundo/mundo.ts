import { cruz, entre, malla, mezcla, por, programa, punto, rgb, suave, suma, torno, unidad, type Programa, type V3 } from './gl'
import { destinos, nubes, type Bicho, type Destino, type Figura } from './destinos'
import { altura, escribe, ESPECIES, sitio, traza, type Guion } from './guion'
import { ejes, orbita, pintaModelo, pintaSilueta, posa, rumbo, traeModelo, type Modelo, type Pose } from './modelos'
import * as S from './sombreadores'

const ALTO = .017 // grosor de la tierra sobre el mar
const TINTA = rgb('#3a1a0e'), CREMA = rgb('#f6e9d2'), RESTO = '#e8d3a2', CON_GUIA = '#efb23e', NARANJA = rgb('#ee8a2a'), AGUA = rgb('#2f9d9b'), ORILLA = rgb('#43b3ab'), HONDO = rgb('#145e66')
const ELEV = 34 * Math.PI / 180, DIST = 3.4
const MAX = 90 // volúmenes por tipo
const TRAMOS = 34 // puntos de cada estela del avión
const SALUDO = 4.6 // segundos que un animal te dedica si lo tocas

/* Montes, árboles y animales crecen del suelo a la vez que gira el planeta, atados al dedo: unos antes y otros después,
   sin saltos y sin depender de cuándo se cargó cada cosa. */
const nace = (pres: number, [e, n]: readonly [number, number, ...unknown[]]) => { const r = .3 * Math.abs(Math.sin(e * 37 + n * 61)); return suave(r, r + .7, pres) }

const geo = ([lon, lat]: [number, number]): V3 => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)] }
const base = (c: V3) => { const e = unidad(cruz([0, 0, 1], c)); return { c, e, n: cruz(c, e) } }
type Base = ReturnType<typeof base>
/* Misma lente que en el sombreador, en los dos sentidos (k para mirar, 1/k para volver al globo). */
const alGlobo = (e: number, n: number, k: number, b: Base): V3 => {
  const c = Math.sqrt(Math.max(0, 1 - e * e - n * n)), s = Math.hypot(e, n), t = s / (1 + c) / k, sn = 2 * t / (1 + t * t), cs = (1 - t * t) / (1 + t * t), f = s > 1e-6 ? sn / s : 0
  return suma(suma(por(b.c, cs), b.e, e * f), b.n, n * f)
}
const aEscena = (p: V3, k: number, b: Base): V3 => {
  const c = punto(p, b.c), lado = suma(p, b.c, -c), s = Math.hypot(...lado), t = k * s / Math.max(1 + c, 1e-4), sn = 2 * t / (1 + t * t), f = s > 1e-6 ? sn / s : 0
  return [punto(lado, b.e) * f, (1 - t * t) / (1 + t * t), -punto(lado, b.n) * f]
}
const arco = (a: V3, b: V3, s: number): V3 => { const w = Math.acos(entre(punto(a, b), -1, 1)); return w < 1e-4 ? a : unidad(suma(por(a, Math.sin((1 - s) * w)), b, Math.sin(s * w))) }

/* Los pájaros no se mecen: giran la cabeza de golpe, se quedan mirando y vuelven. */
const golpe = (v: number) => { const i = Math.floor(v), s = (n: number) => Math.sin(n * 12.9898) , k = suave(0, .13, v - i); return mezcla(s(i - 1), s(i), k) }

/* Reparte una malla del globo en parcelas de 12 grados, ordenadas para dibujar varias seguidas de una vez. */
type Parcela = { c: V3; r: number; desde: number; n: number }
function parcela(ind: ArrayLike<number>, grupo: number, lee: (i: number) => V3) {
  const cajas = new Map<number, number[]>()
  for (let i = 0; i < ind.length; i += grupo) {
    const p = unidad(lee(ind[i])), lon = Math.floor((Math.atan2(p[1], p[0]) / Math.PI + 1) * 15), lat = Math.floor((Math.asin(entre(p[2], -1, 1)) / Math.PI + .5) * 15), k = lon * 16 + lat
    let c = cajas.get(k); if (!c) cajas.set(k, c = [])
    for (let j = 0; j < grupo; j++) c.push(ind[i + j])
  }
  const sal: number[] = [], parcelas: Parcela[] = []
  for (const k of [...cajas.keys()].sort((a, b) => a - b)) {
    const l = cajas.get(k)!, pts = l.map((i) => unidad(lee(i)))
    let m: V3 = [0, 0, 0]; for (const p of pts) m = suma(m, p)
    const c = unidad(m); let min = 1; for (const p of pts) min = Math.min(min, punto(p, c))
    parcelas.push({ c, r: Math.acos(entre(min, -1, 1)) + .02, desde: sal.length, n: l.length })
    for (const i of l) sal.push(i)
  }
  return { ind: sal, parcelas }
}

type Pop = { x: number; v: number; susto: number }
type Zona = { x: number; y: number; w: number; h: number; pop: Pop }
type Gota = { p: V3; v: V3; r: number; vida: number; color: V3 }
type Vista = { ancho: number; alto: number; dpr: number; x: number; y: number; escala: number; figura: number }

export class Mundo {
  /** Posición en la ruta: 0 es el primer destino, 1 el segundo… Sin límites: da vueltas al mundo. */
  pos = 0
  quieto = false
  private gl: WebGL2RenderingContext
  private pr: Record<'mar' | 'tierra' | 'cinta' | 'figura' | 'bulto' | 'sombra' | 'bicho' | 'avion' | 'estela', Programa>
  private vao: Record<string, WebGLVertexArrayObject> = {}
  private cuenta: Record<string, number> = {}
  private parcelas: Record<string, Parcela[]> = {}
  private solidos: Record<string, { vao: WebGLVertexArrayObject; n: number; copias: WebGLBuffer; datos: Float32Array; hay: number }> = {}
  private tex = new Map<string, { t: WebGLTexture; asp: number } | null>()
  private pops = new Map<object, Pop>()
  private zonas: Zona[] = []
  private gotas: Gota[] = []
  private aros: { p: V3; t: number; r: number }[] = []
  private vista: Vista = { ancho: 1, alto: 1, dpr: 1, x: 0, y: 0, escala: 1, figura: 1 }
  private pasa: [number, number] = [0, 0]
  private antes: V3 | null = null
  private llegadas = new Map<string, number>()
  private relojes = new Map<object, Reloj>()
  private guiones = new Map<Bicho, Guion>()
  private pendientes = 0
  private descansa = 0
  private cam = new Float32Array(16)
  private ojo: V3 = [0, 1 + DIST * Math.sin(ELEV), DIST * Math.cos(ELEV)]
  private centros = destinos.map((d) => base(geo(d.lugar)))
  private ultimo = 0
  private modelos = new Map<string, Modelo | null>()
  private huesos = new Float32Array(159 * 4)
  private giroAvion = 2.4
  private posAntes: number | null = null
  private estela = { bufer: null as WebGLBuffer | null, datos: new Float32Array(2 * TRAMOS * 2 * 5) }

  constructor(private lienzo: HTMLCanvasElement, private alCargar: () => void) {
    const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
    if (!gl) throw new Error('Sin WebGL2')
    // Sin tarjeta gráfica, dibujarlo bloquearía la página: ahí sale el planeta plano.
    const tarjeta = gl.getExtension('WEBGL_debug_renderer_info')
    if (tarjeta && /swiftshader|llvmpipe|basic render/i.test(gl.getParameter(tarjeta.UNMASKED_RENDERER_WEBGL))) throw new Error('Sin tarjeta gráfica')
    this.gl = gl
    this.pr = {
      mar: programa(gl, S.marVS, S.marFS), tierra: programa(gl, S.tierraVS, S.tierraFS), cinta: programa(gl, S.cintaVS, S.planoFS),
      figura: programa(gl, S.figuraVS, S.figuraFS), bulto: programa(gl, S.bultoVS, S.bultoFS), sombra: programa(gl, S.sombraVS, S.sombraFS),
      bicho: programa(gl, S.bichoVS, S.bichoFS), avion: programa(gl, S.avionVS, S.avionFS), estela: programa(gl, S.estelaVS, S.estelaFS),
    }
    this.mallas()
  }

  private mallas() {
    const gl = this.gl
    const rejilla = (nx: number, ny: number, f: (x: number, y: number) => number[]) => {
      const v: number[] = [], i: number[] = []
      for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { v.push(...f(x / nx, y / ny)); if (x && y) { const k = y * (nx + 1) + x; i.push(k - nx - 2, k - 1, k, k - nx - 2, k, k - nx - 1) } }
      return [new Float32Array(v), new Uint16Array(i)] as const
    }
    const [mar, marI] = rejilla(128, 56, (x, y) => { const a = x * Math.PI * 2, d = y * 2.1; return [Math.sin(d) * Math.cos(a), Math.cos(d), Math.sin(d) * Math.sin(a)] })
    this.vao.mar = malla(gl, [{ datos: mar, n: 3 }], marI); this.cuenta.mar = marI.length
    const [fig, figI] = rejilla(22, 22, (x, y) => [x, y])
    this.vao.figura = malla(gl, [{ datos: fig, n: 2 }], figI); this.cuenta.figura = figI.length
    this.vao.cuadro = malla(gl, [{ datos: new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), n: 2 }])

    const eb = this.estela.bufer = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, eb); gl.bufferData(gl.ARRAY_BUFFER, this.estela.datos.byteLength, gl.DYNAMIC_DRAW)
    const ev = this.vao.estela = gl.createVertexArray()!
    gl.bindVertexArray(ev); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16)
    gl.bindVertexArray(null)

    const formas: Record<string, [ReturnType<typeof torno>, number]> = {
      monte: [torno([[1, -.1], [.86, .12], [.62, .42], [.4, .7], [.2, .9], [.06, .99], [0, 1]], 26, .07), 1],
      volcan: [torno([[1.05, -.1], [.8, .1], [.55, .36], [.37, .64], [.27, .88], [.24, 1], [.19, .98], [.12, .8], [0, .76]], 28, .06), 1],
      penon: [torno([[1.1, -.1], [1, .08], [.84, .3], [.8, .62], [.74, .84], [.5, .96], [.2, 1], [0, 1.01]], 22, .09), 1],
      cipres: [torno([[.16, -.1], [.16, .08], [.7, .12], [1, .3], [.86, .55], [.5, .82], [.16, .97], [0, 1]], 14, 0), 1],
      esfera: [torno(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI; return [Math.sin(a), -Math.cos(a)] as [number, number] }), 18, 0), 1],
    }
    for (const [nombre, [f]] of Object.entries(formas)) {
      const datos = new Float32Array(MAX * 12), copias = gl.createBuffer()!
      gl.bindBuffer(gl.ARRAY_BUFFER, copias); gl.bufferData(gl.ARRAY_BUFFER, datos.byteLength, gl.DYNAMIC_DRAW)
      const c = (desde: number) => ({ bufer: copias, n: 4, paso: 48, desde, porCopia: true as const })
      this.solidos[nombre] = { vao: malla(gl, [{ datos: f.pos, n: 3 }, { datos: f.nor, n: 3 }, c(0), c(16), c(32)], f.ind), n: f.ind.length, copias, datos, hay: 0 }
    }
  }

  async carga(ruta: string) {
    const bin = await (await fetch(ruta)).arrayBuffer()
    const gl = this.gl, [nv, ni, nl, np] = new Uint32Array(bin, 0, 4)
    let o = 16
    const lee = <T>(C: new (b: ArrayBuffer, o: number, n: number) => T, n: number, bytes: number) => { const v = new C(bin, o, n); o += Math.ceil(n * bytes / 4) * 4; return v }
    const pos = lee(Int16Array, nv * 3, 2), ind = lee(Uint16Array, ni, 2), clase = lee(Uint8Array, nv, 1), cab = lee(Uint16Array, nl * 2, 2), pts = lee(Int16Array, np * 3, 2)
    const tierra = parcela(ind, 3, (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])
    this.vao.tierra = malla(gl, [{ datos: pos, n: 3, tipo: gl.SHORT, norma: true }, { datos: clase, n: 1, tipo: gl.UNSIGNED_BYTE }], new Uint16Array(tierra.ind)); this.parcelas.tierra = tierra.parcelas
    // Cada punto de costa se duplica (un lado y otro) y lleva a sus vecinos para calcular la esquina.
    const v = new Int16Array(np * 2 * 12), ii: number[] = []
    let k = 0, q = 0
    for (let l = 0; l < nl; l++) {
      const n = cab[l * 2], tipo = cab[l * 2 + 1] & 1, cerrado = cab[l * 2 + 1] & 2
      const lee3 = (i: number) => { const j = cerrado ? (i + n - 1) % (n - 1) : entre(i, 0, n - 1); return pts.subarray((q + j) * 3, (q + j) * 3 + 3) }
      for (let i = 0; i < n; i++) {
        const yo = lee3(i), a = lee3(i - 1), b = lee3(i + 1)
        for (const lado of [0, 1]) { v.set(yo, k * 12); v.set(a, k * 12 + 3); v.set(b, k * 12 + 6); v[k * 12 + 9] = lado; v[k * 12 + 10] = tipo; k++ }
        if (i) ii.push(k - 4, k - 3, k - 2, k - 3, k - 1, k - 2)
      }
      q += n
    }
    const cinta = parcela(ii, 6, (i) => [v[i * 12], v[i * 12 + 1], v[i * 12 + 2]])
    const at = (desde: number, n = 3, norma = true) => ({ datos: v, n, tipo: gl.SHORT, norma, paso: 24, desde })
    this.vao.cinta = malla(gl, [at(0), at(6), at(12), at(18, 2, false)], new Uint32Array(cinta.ind)); this.parcelas.cinta = cinta.parcelas
    this.alCargar()
  }

  private modelo(nombre: string) {
    if (!this.modelos.has(nombre)) {
      this.modelos.set(nombre, null)
      this.pendientes++
      traeModelo(this.gl, nombre).then((m) => { this.modelos.set(nombre, m); this.llegadas.set(nombre, this.ultimo) }, () => { /* Sin el modelo, la escena sigue igual. */ }).finally(() => { this.pendientes--; this.alCargar() })
    }
    return this.modelos.get(nombre)
  }

  private textura(nombre: string) {
    if (!this.tex.has(nombre)) {
      this.tex.set(nombre, null); this.pendientes++
      this.traeTextura(nombre).catch(() => { /* Sin la lámina, el resto de la escena sigue. */ }).finally(() => { this.pendientes--; this.alCargar() })
    }
    return this.tex.get(nombre)
  }
  private async traeTextura(nombre: string) {
    const ruta = `/album/laminas/${nombre}-720.webp`, gl = this.gl
    let img: ImageBitmap | HTMLImageElement
    // Se descomprime fuera del hilo principal: así cargar un destino no da un tirón.
    try { img = await createImageBitmap(await (await fetch(ruta)).blob(), { premultiplyAlpha: 'premultiply' }) }
    catch { img = new Image(); img.src = ruta; await img.decode() }
    const t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, img instanceof HTMLImageElement)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    this.tex.set(nombre, { t, asp: img.width / img.height }); this.llegadas.set(nombre, this.ultimo)
    if ('close' in img) img.close()
  }
  /** Lo que llega tarde por la red crece despacio en su sitio; lo que ya estaba, está. */
  private llego(nombre: string) { return this.quieto ? 1 : suave(0, .9, this.ultimo - (this.llegadas.get(nombre) ?? Infinity)) }
  /* Con el planeta parado y nada a medias, trae lo del destino siguiente y el anterior: al girar ya está todo. */
  private prepara(i: number) {
    if (this.pendientes || this.ultimo < this.descansa) return
    this.descansa = this.ultimo + .5 // de una en una y con aire: seguidas, cortan el paso de los animales
    const n = destinos.length
    for (const j of [i, i + 1, i - 1]) {
      const d = destinos[(j % n + n) % n]
      for (const f of d.figuras) if (!this.tex.has(f.lamina)) { this.textura(f.lamina); return }
      for (const f of d.bichos ?? []) if (!this.modelos.has(f.modelo)) { this.modelo(f.modelo); return }
    }
  }

  coloca(v: Vista) {
    this.vista = v
    const w = Math.round(v.ancho * v.dpr), h = Math.round(v.alto * v.dpr)
    if (this.lienzo.width !== w || this.lienzo.height !== h) { this.lienzo.width = w; this.lienzo.height = h }
  }

  private camara(zoom: number) {
    const { ancho: W, alto: H, x, y, escala } = this.vista, f = escala * zoom * DIST, e = this.ojo
    const R: V3 = [1, 0, 0], U: V3 = [0, Math.cos(ELEV), -Math.sin(ELEV)], F: V3 = [0, -Math.sin(ELEV), -Math.cos(ELEV)]
    const cx = 2 * x / W - 1, cy = 1 - 2 * y / H, cerca = 1, lejos = 7, A = (lejos + cerca) / (lejos - cerca), B = -2 * lejos * cerca / (lejos - cerca)
    const fila = (a: V3, k: number, d: number) => { const v = suma(por(a, k), F, d); return [...v, -punto(v, e)] }
    const m = [fila(R, 2 * f / W, cx), fila(U, 2 * f / H, cy), [...por(F, A), -punto(F, e) * A + B], [...F, -punto(F, e)]]
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) this.cam[j * 4 + i] = m[i][j]
  }
  private aPantalla(p: V3) { const c = this.cam, g = (i: number) => c[i] * p[0] + c[i + 4] * p[1] + c[i + 8] * p[2] + c[i + 12], w = g(3); return [(g(0) / w + 1) / 2 * this.vista.ancho, (1 - g(1) / w) / 2 * this.vista.alto] }

  /** Toque en (x, y) del lienzo. Las láminas dan un respingo; el agua hace ondas. */
  toca(x: number, y: number) {
    const z = [...this.zonas].reverse().find((r) => Math.abs(x - r.x) < r.w / 2 && Math.abs(y - r.y) < r.h / 2)
    if (z) { z.pop.susto = 1; z.pop.v += 5; return true }
    const { escala } = this.vista, sx = (x - this.vista.x) / (escala * DIST), sy = (this.vista.y - y) / (escala * DIST)
    const d = unidad([sx, -Math.sin(ELEV) + sy * Math.cos(ELEV), -Math.cos(ELEV) - sy * Math.sin(ELEV)]), b = punto(this.ojo, d), q = b * b - punto(this.ojo, this.ojo) + 1
    if (q < 0) return false
    this.onda(suma(this.ojo, d, -b - Math.sqrt(q)), .16)
    return true
  }
  private onda(p: V3, r: number) { this.aros.push({ p: unidad(p), t: this.ultimo, r }); if (this.aros.length > 14) this.aros.shift() }
  private salpica(p: V3, n: number, color = CREMA) {
    for (let i = 0; i < n && this.gotas.length < 60; i++) { const a = i * 2.4 + this.ultimo; this.gotas.push({ p, v: [Math.cos(a) * .16, .42 + .2 * Math.sin(i * 7.1), Math.sin(a) * .16], r: .007 + .004 * Math.sin(i * 3.3), vida: .8, color }) }
  }

  private pop(llave: object) { let p = this.pops.get(llave); if (!p) this.pops.set(llave, p = { x: 1, v: 0, susto: 0 }); return p }
  private muelle(p: Pop, meta: number, dt: number) {
    if (this.quieto) { p.x = meta; p.v = 0; p.susto = 0; return p.x }
    for (let r = dt; r > 0; r -= 1 / 120) { const h = Math.min(r, 1 / 120); p.v += ((meta - p.x) * 110 - p.v * 11) * h; p.x += p.v * h }
    p.susto *= Math.exp(-dt * 1.6)
    return Math.max(0, p.x)
  }

  private bulto(tipo: string, p: V3, esc: V3, color: V3, rayas = 11) {
    const s = this.solidos[tipo]; if (s.hay >= MAX) return
    s.datos.set([...p, 1, ...esc, rayas, ...color, 1], s.hay++ * 12)
  }

  private usa(n: keyof Mundo['pr'], b: Base, k: number, t: number) {
    const gl = this.gl, { p, u } = this.pr[n]
    gl.useProgram(p)
    gl.uniformMatrix4fv(u.uCam, false, this.cam)
    if (u.uC) gl.uniform3fv(u.uC, b.c); if (u.uE) gl.uniform3fv(u.uE, b.e); if (u.uN) gl.uniform3fv(u.uN, b.n)
    if (u.uK) gl.uniform1f(u.uK, k); if (u.uT) gl.uniform1f(u.uT, t); if (u.uTinta) gl.uniform3fv(u.uTinta, TINTA); if (u.uOjo) gl.uniform3fv(u.uOjo, this.ojo)
    return u
  }

  pinta(ms: number) {
    const gl = this.gl, t = this.quieto ? 1.2 : ms / 1000, dt = entre(t - this.ultimo, 0, .06)
    this.ultimo = t
    const n = destinos.length, i = Math.floor(this.pos), s = this.pos - i, a = ((i % n) + n) % n, z = (a + 1) % n
    const A = destinos[a], Z = destinos[z], ang = Math.acos(entre(punto(this.centros[a].c, this.centros[z].c), -1, 1))
    const b = base(arco(this.centros[a].c, this.centros[z].c, s)), viaje = Math.sin(Math.PI * s) * entre(ang / 1.1)
    const k0 = Math.exp(mezcla(Math.log(A.lupa), Math.log(Z.lupa), suave(0, 1, s))), k = Math.exp(mezcla(Math.log(k0), Math.log(1.5), viaje))
    this.camara(1 - .16 * viaje)
    if (this.antes) { const d = suma(b.c, this.antes, -1); this.pasa[0] = (this.pasa[0] + punto(d, b.e) * k) % 1000; this.pasa[1] = (this.pasa[1] + punto(d, b.n) * k) % 1000 }
    this.antes = b.c
    if (s < .02 || s > .98) this.prepara(Math.round(this.pos))

    const presentes: [Destino, number, number][] = [[A, a, entre(1 - (s - .04) / .5)], [Z, z, entre((s - .46) / .5)]]
    for (const x of Object.values(this.solidos)) x.hay = 0
    this.zonas = []

    gl.viewport(0, 0, this.lienzo.width, this.lienzo.height)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    // De cerca, casi todo el mundo queda detrás: solo se dibujan las parcelas que se pueden ver.
    const alcance = 2 * Math.atan(1.75 / k), tandas: Record<string, [number, number][]> = {}
    for (const [v, lista] of Object.entries(this.parcelas)) {
      const l: [number, number][] = tandas[v] = []
      for (const q of lista) {
        if (Math.acos(entre(punto(q.c, b.c), -1, 1)) > alcance + q.r) continue
        const u = l[l.length - 1]; if (u && u[0] + u[1] === q.desde) u[1] += q.n; else l.push([q.desde, q.n])
      }
    }
    const dibujo = (v: string) => {
      gl.bindVertexArray(this.vao[v])
      if (tandas[v]) for (const [desde, cuantos] of tandas[v]) gl.drawElements(gl.TRIANGLES, cuantos, v === 'cinta' ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, desde * (v === 'cinta' ? 4 : 2))
      else gl.drawElements(gl.TRIANGLES, this.cuenta[v], gl.UNSIGNED_SHORT, 0)
    }

    let u = this.usa('mar', b, k, t)
    gl.uniform3fv(u.uAgua, AGUA); gl.uniform2fv(u.uPasa, this.pasa); dibujo('mar')

    // Lo que va por el agua se ve también por debajo, a media tinta.
    const figuras = this.escena(presentes, b, k, t, dt)
    for (const f of figuras) if (f.bajo) this.figura(f, b, k, t, true)
    const bichos = this.manada(presentes, b, k, t, dt)
    this.bichos(bichos.filter((o) => o.mar), b, k, t, true)

    if (this.vao.tierra) {
      u = this.usa('cinta', b, k, t)
      const cinta = (modo: number, color: V3, alfa: number, de = 0, hasta = 0) => { gl.uniform1i(u.uModo, modo); gl.uniform1f(u.uAlto, ALTO); gl.uniform1f(u.uDe, de); gl.uniform1f(u.uA, hasta); gl.uniform4f(u.uColor, ...color, alfa); dibujo('cinta') }
      gl.depthMask(false)
      const calma = 1 - viaje * .8
      // Cada ola se pinta entera y luego se vacía por dentro: así solo queda su borde, sin líneas cruzadas en los golfos.
      const tono = (f: number) => ORILLA.map((v, j) => mezcla(v, CREMA[j], f * calma)) as V3
      cinta(2, ORILLA, 1, -.004, .062)
      for (let o = 0; o < 2; o++) { const f = (t * .16 % .5) + o * .5, d = mezcla(.058, .012, f); cinta(2, tono(.75 * suave(0, .3, f)), 1, -.004, d); cinta(2, ORILLA, 1, -.004, d - .0055) }
      cinta(2, CREMA, 1, -.004, .007 + .0035 * Math.sin(t * 2.01))
      gl.depthMask(true)
      cinta(0, TINTA, 1)
      u = this.usa('tierra', b, k, t)
      const suelos = [RESTO, ...Array(8).fill(CON_GUIA)].map(rgb)
      for (const [d, , pres] of presentes) suelos[d.pais] = suelos[d.pais].map((v, j) => mezcla(v, rgb(d.suelo)[j], suave(0, 1, pres))) as V3
      gl.uniform3fv(u.uSuelos, suelos.flat()); gl.uniform1f(u.uAlto, ALTO); dibujo('tierra')
      u = this.usa('cinta', b, k, t)
      cinta(1, TINTA, 1, .0042)
    }

    this.vuela(dt)
    this.sombras(figuras, bichos, b, k, t)
    this.volumenes(b, k, t, dt, viaje)
    this.bichos(bichos, b, k, t)
    figuras.sort((x, y) => x.pie[2] - y.pie[2])
    for (const f of figuras) this.figura(f, b, k, t, false)
    this.avion(b, k, t)
  }

  private escena(presentes: [Destino, number, number][], b: Base, k: number, t: number, dt: number) {
    const sal: Puesta[] = []
    for (const [d, i, pres] of presentes) {
      const c = this.centros[i], en = (e: number, n: number) => aEscena(alGlobo(e, n, d.lupa, c), k, b)
      const talla = Math.min(1, k / d.lupa)
      for (const v of d.bultos) {
        const p = this.pop(v), x = this.muelle(p, 1, dt) * nace(pres, v.en); if (x < .01) continue
        const q = en(...v.en), alto = v.alto * x * talla, ancho = v.ancho * Math.min(1, x) * talla
        if (v.tipo === 'arbol') {
          const copa = por(q, 1 + ALTO + alto * .66), pant = this.aPantalla(copa), e = this.vista.escala
          this.zonas.push({ x: pant[0], y: pant[1], w: Math.max(44, ancho * 2.4 * e), h: Math.max(44, alto * e), pop: p })
          if (p.susto > .9 && p.v > 2) this.salpica(copa, 5, v.fruta ? NARANJA : rgb(v.color))
          this.bulto('cipres', por(q, 1 + ALTO * .8), [alto * .06, alto * .6, alto * .06], rgb('#7a4428'), 5)
          const baile = .006 * Math.sin(t * 1.6 + v.en[0] * 20)
          this.bulto('esfera', suma(copa, [baile, 0, 0]), [ancho, ancho * .95, ancho], rgb(v.color), 0)
          if (v.fruta) for (let j = 0; j < 5; j++) { const g = -1.1 + j * .55, h = Math.sin(j * 2.4) * .55; this.bulto('esfera', suma(copa, [baile + Math.sin(g) * ancho * .85, h * ancho * .8, Math.cos(g) * ancho * .85]), [ancho * .17, ancho * .17, ancho * .17], NARANJA, 0) }
          continue
        }
        this.bulto(v.tipo, por(q, 1 + ALTO * .8), [ancho, alto, ancho], rgb(v.color), v.tipo === 'cipres' ? 5 : 13)
        if (v.tipo === 'volcan' && !this.quieto) {
          const cima = por(q, 1 + ALTO + alto * .92), pant = this.aPantalla(por(q, 1 + ALTO + alto / 2)), e = this.vista.escala
          this.zonas.push({ x: pant[0], y: pant[1], w: ancho * 1.5 * e, h: alto * 1.1 * e, pop: p })
          if (p.susto > .9 && p.v > 2) this.salpica(cima, 8, rgb('#e2572f'))
          for (let j = 0; j < 6; j++) { const f = (t * (.12 + .1 * p.susto) + j / 6) % 1, r = ancho * (.13 + .34 * f) * suave(0, .12, f) * suave(1, .7, f) * x; this.bulto('esfera', suma(cima, [Math.sin(j * 2 + f * 3) * .02 + f * f * .13, f * alto * .95, 0]), [r, r * .85, r], CREMA, 0) }
        }
      }
      for (const f of d.figuras) {
        const tx = this.textura(f.lamina), p = this.pop(f)
        const x = this.muelle(p, 1, dt) * nace(pres, f.en) * this.llego(f.lamina); if (!tx || x < .01) continue
        const alto = f.alto * this.vista.figura * talla, ancho = alto * tx.asp
        const o: Puesta = { f, tex: tx.t, pie: [0, 0, 0], der: [1, 0, 0], arr: [0, 1, 0], tam: [ancho, alto], pop: p, x: entre(x, 0, 1.3), suelo: [0, 1, 0], bajo: false, brio: 1 + p.susto * 2.2 }
        const fase = (f.retraso ?? 0) * 20, ruta = f.ruta ?? [0, 0]
        let e = f.en[0], nn = f.en[1], giro = 0, sube = 0, mira = f.espejo ? -1 : 1
        if (f.modo === 'nada') {
          const w = t * .28 + fase; e += ruta[0] * Math.sin(w); nn += ruta[1] * Math.sin(w * 2); if (ruta[0]) mira = entre(-Math.cos(w) * 5, -1, 1)
          o.bajo = true
        }
        const q = en(e, nn), agua = f.modo === 'nada'
        const vaiven = f.modo === 'nada' ? .0035 * Math.sin(q[0] * 13 + t * 1.7) + .0028 * Math.sin(q[2] * 17 - t * 1.3 + q[0] * 5) : 0
        if (f.modo === 'nada') { giro = .07 * Math.sin(t * 1.7 + 1) + .05 * Math.sin(t * .56); sube = vaiven * 3 - alto * (f.hunde ?? .3) - (1 - Math.min(1, x)) * alto + p.susto * .05 * Math.sin(p.susto * 9) }
        const mas = (1 - Math.min(x, 1)) * 1.45 // se levanta del suelo como en un libro desplegable
        const arriba = unidad(suma(q, [0, Math.cos(ELEV) * .35, Math.sin(ELEV) * .35])), der = unidad(cruz(arriba, [0, Math.sin(ELEV), Math.cos(ELEV)])), atras = cruz(arriba, der)
        const tum = suma(por(arriba, Math.cos(mas)), atras, Math.sin(mas))
        const cg = Math.cos(giro), sg = Math.sin(giro)
        o.der = por(suma(por(der, cg), tum, sg), Math.abs(mira) < .08 ? .08 * Math.sign(mira || 1) : mira)
        o.arr = suma(por(tum, cg), der, -sg)
        if (!agua) o.arr = por(o.arr, 1 + (x > 1 ? x - 1 : 0) + .04 * p.susto * Math.sin(t * 22))
        o.suelo = q; o.pie = suma(por(q, 1 + (agua ? 0 : ALTO)), arriba, sube)
        sal.push(o)
        const m = this.aPantalla(suma(o.pie, o.arr, o.tam[1] / 2)), esc = this.vista.escala
        this.zonas.push({ x: m[0], y: m[1], w: Math.max(48, o.tam[0] * esc * .9), h: Math.max(48, o.tam[1] * esc * .8), pop: p })
      }
    }
    return sal
  }

  private figura(o: Puesta, b: Base, k: number, t: number, sumergida: boolean) {
    const gl = this.gl, u = this.usa('figura', b, k, t), h = o.f.huesos ?? []
    const de = new Float32Array(24), g = new Float32Array(12)
    h.forEach((j, i) => { de.set([...j.de, ...j.a], i * 4); g.set([j.r, this.quieto ? 0 : j.giro * o.brio * (j.mira ? golpe(t * j.ritmo + (j.fase ?? 0) + o.pop.susto * 2) : Math.sin(t * j.ritmo + (j.fase ?? 0) + o.pop.susto * 6))], i * 2) })
    gl.uniform4fv(u.uHueso, de); gl.uniform2fv(u.uGiro, g)
    gl.uniform3fv(u.uPie, o.pie); gl.uniform3fv(u.uDer, o.der); gl.uniform3fv(u.uArr, o.arr); gl.uniform2fv(u.uTam, o.tam)
    gl.uniform1f(u.uAlfa, sumergida ? .42 : 1)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.uniform1i(u.uTex, 0)
    if (sumergida) { gl.depthFunc(gl.GREATER); gl.depthMask(false) }
    gl.bindVertexArray(this.vao.figura); gl.drawElements(gl.TRIANGLES, this.cuenta.figura, gl.UNSIGNED_SHORT, 0)
    gl.depthFunc(gl.LEQUAL); gl.depthMask(true)
  }

  private disco(u: Programa['u'], q: V3, r: number, tam: [number, number], color: V3, alfa: number, aro = 0) {
    const gl = this.gl, der = unidad(cruz(q, [0, 0, 1])), atras = cruz(der, q)
    gl.uniform3fv(u.uPie, por(q, r)); gl.uniform3fv(u.uDer, der); gl.uniform3fv(u.uAtras, atras); gl.uniform2fv(u.uTam, tam); gl.uniform4f(u.uColor, ...color, alfa); gl.uniform1f(u.uAro, aro)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  private sombras(figuras: Puesta[], bichos: Suelto[], b: Base, k: number, t: number) {
    const gl = this.gl, u = this.usa('sombra', b, k, t)
    gl.bindVertexArray(this.vao.cuadro); gl.depthMask(false)
    for (const o of figuras) {
      const x = Math.min(1, o.x)
      if (o.f.modo === 'nada') this.disco(u, o.suelo, 1.012, [o.tam[0] * .56 * Math.max(.3, Math.abs(o.der[0])) * (1 + .03 * Math.sin(t * 2)), o.tam[1] * .2], CREMA, .75 * x, .13)
      else this.disco(u, unidad(suma(o.suelo, [.02, 0, -.012])), 1 + ALTO + .003, [o.tam[0] * .46 * x, o.tam[0] * .15 * x], TINTA, .5 * x)
    }
    for (const o of bichos) if (o.sombra > 0) this.disco(u, o.suelo, (o.mar ? 1 : 1 + ALTO) + .003, [o.talla * .42, o.talla * .2], TINTA, .5 * o.sombra)
    if (this.modelos.get('avion')) { const p = orbita(this.giroAvion, this.anillo()); if (p[2] > -.35) this.disco(u, unidad(p), 1 + ALTO + .004, [.1, .035], TINTA, .32) }
    this.aros = this.aros.filter((a) => t - a.t < 1.5 && t >= a.t)
    for (const a of this.aros) for (const r of [0, .3]) { const f = (t - a.t - r) / 1.2; if (f > 0 && f < 1) this.disco(u, a.p, 1.01, [a.r * f * 1.4 + .01, a.r * f * 1.4 + .01], CREMA, 1 - f, .16) }
    gl.depthMask(true)
  }

  private volumenes(b: Base, k: number, t: number, dt: number, viaje: number) {
    const gl = this.gl
    for (const [i, c] of nubes.entries()) {
      const x = ((c.en[0] + t * .012 * (1 + i * .2) + this.pasa[0] * -.12 + 1.5) % 3 + 3) % 3 - 1.5
      for (const [dx, dy, r] of [[-.9, 0, .62], [0, .28, .9], [.85, .02, .68], [.2, -.12, .72]]) this.bulto('esfera', [x + dx * c.tam, c.en[1] + dy * c.tam + .01 * Math.sin(t * .7 + i), c.en[2]], [r * c.tam, r * c.tam * .8, r * c.tam * .7], CREMA, 0)
    }
    this.gotas = this.gotas.filter((g) => (g.vida -= dt * (1 + 9 * viaje)) > 0)
    for (const g of this.gotas) { g.v[1] -= 1.7 * dt; g.p = suma(g.p, g.v, dt); this.bulto('esfera', g.p, [g.r, g.r, g.r], g.color, 0) }
    const u = this.usa('bulto', b, k, t)
    gl.enable(gl.CULL_FACE)
    for (const s of Object.values(this.solidos)) {
      if (!s.hay) continue
      gl.bindVertexArray(s.vao); gl.bindBuffer(gl.ARRAY_BUFFER, s.copias); gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.datos, 0, s.hay * 12)
      gl.uniform1f(u.uFunda, .0045); gl.cullFace(gl.FRONT); gl.drawElementsInstanced(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0, s.hay)
      gl.uniform1f(u.uFunda, 0); gl.cullFace(gl.BACK); gl.drawElementsInstanced(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0, s.hay)
    }
    gl.disable(gl.CULL_FACE)
  }

  private guion(f: Bicho, d: Destino): Guion {
    let g = this.guiones.get(f)
    if (!g) this.guiones.set(f, g = traza(f.ruta, f.modelo, f.largo, f.modo === 'tierra', f.sigue !== undefined && f.modo === 'tierra' ? this.guion(d.bichos![f.sigue], d) : undefined))
    return g
  }

  /* Cada animal sigue su guion (guion.ts): va a un sitio, hace lo suyo, sigue. Su reloj solo corre mientras se le ve. */
  private manada(presentes: [Destino, number, number][], b: Base, k: number, t: number, dt: number) {
    const sal: Suelto[] = []
    for (const [d, i, pres] of presentes) {
      const c = this.centros[i], en = (e: number, n: number) => aEscena(alGlobo(e, n, d.lupa, c), k, b), vistos = new Set<object>()
      for (const f of d.bichos ?? []) {
        const m = this.modelo(f.modelo), E = ESPECIES[f.modelo], p = this.pop(f), llave = f.sigue === undefined ? f : d.bichos![f.sigue]
        const x = nace(pres, f.ruta[0]) * this.llego(f.modelo)
        const g = this.guion(f, d)
        let r = this.relojes.get(llave); if (!r) this.relojes.set(llave, r = { t: 0, brio: 1, saluda: 99, h: {} })
        if (!m || x < .01) continue
        this.muelle(p, 1, dt)
        if (p.susto > .95 && r.saluda > 6) { r.saluda = 0; p.susto = .9 }
        if (!vistos.has(llave)) {
          vistos.add(llave)
          // Si lo tocas, un animal de tierra se para, te saluda y luego sigue por donde iba.
          const para = f.modo === 'tierra' && r.saluda < SALUDO
          r.brio = this.quieto ? 1 : entre(r.brio + dt * (para ? -2.6 : 1.8)); r.t += dt * r.brio; r.saluda += dt
        }
        const talla = f.largo * this.vista.figura * Math.min(1, k / d.lupa) * x, reloj = (this.quieto ? f.foto ?? 1 : r.t) + ((f.modo === 'tierra' && f.sigue !== undefined ? d.bichos![f.sigue] : f).retraso ?? 0)
        const o: Suelto = { m, talla, pie: [0, 0, 0], ejes: ejes([0, 1, 0], [1, 0, 0]), pose: [], suelo: [0, 1, 0], sombra: 0, mar: f.modo === 'mar', x }
        const dura = (n: number) => m.clips[n]?.dura || 1
        if (f.modo === 'tierra') {
          const q = escribe(g, reloj), [e, n] = sitio(g, q.s), dl = f.largo * .3, [e1, n1] = sitio(g, q.s + dl), [e0, n0] = sitio(g, q.s - dl)
          // Casi siempre de perfil a quien mira: de espaldas o de frente, un animal en cuesta parece encabritado.
          const s0 = en(e, n), va = suma(en(e1, n1), en(e0, n0), -1), cara: V3 = [va[0], va[1], va[2] * .28], frente = suma(cara, s0, -punto(cara, s0)), w = q.anda * r.brio, K = E.clips, corre = q.corre && K.corre !== undefined
          const v = f.largo * (corre ? E.trote! : E.paso), zancada = corre ? K.corre : K.anda
          const saludo = r.saluda < SALUDO && E.saluda ? suave(0, .5, r.saluda) * suave(SALUDO, SALUDO - .6, r.saluda) * (1 - w) : 0
          let alza = 0
          if (f.modelo === 'rana') {
            // La rana va a saltos: cada salto es un ciclo entero de la animación.
            const u = q.s / (f.largo * 1.5), j = u - Math.floor(u); alza = q.anda * f.largo * .5 * Math.max(0, Math.sin(Math.PI * entre((j - .18) / .62)))
            o.pose = [[0, j, w], [1, reloj / dura(1), 1 - w]]
          } else {
            const hace = K[q.hace] ?? K.quieto
            o.pose = [[zancada, (q.s - (g.tramos.find((c) => c.s1 >= q.s)?.s0 ?? 0)) / (v * dura(zancada)), w], [K.quieto, reloj / dura(K.quieto), (1 - w) * (1 - q.gesto) * (1 - saludo) + 1e-4], [hace, q.desde / dura(hace), (1 - w) * q.gesto * (1 - saludo)]]
            if (saludo) o.pose.push([K[E.saluda!], Math.min(.999, r.saluda / Math.max(dura(K[E.saluda!]), SALUDO)), saludo])
          }
          o.suelo = s0; o.pie = por(s0, 1 + ALTO + alza); o.ejes = ejes(s0, frente); o.sombra = Math.min(1, x)
          // El elefante sopla agua mientras tiene la trompa en alto.
          const chorro = f.modelo === 'elefante' ? (q.hace === 'ducha' && r.brio > .9 ? q.desde / dura(4) % 1 : saludo > .5 ? r.saluda / Math.max(dura(4), SALUDO) : 0) : 0
          if (x > .98 && chorro > .46 && chorro < .82 && !this.quieto && this.gotas.length < 70) {
            const [lado, alto, morro] = o.ejes, boca = suma(suma(o.pie, morro, talla * .62), alto, talla * .74)
            for (let j = 0; j < 2; j++) { const z = Math.sin(t * 91 + j * 7), y = Math.sin(t * 57 + j * 3); this.gotas.push({ p: boca, v: suma(suma(por(alto, .34 + .07 * y), morro, -.07 + .09 * z), lado, .06 * Math.sin(t * 77 + j)), r: .0045 + .002 * y, vida: .62, color: j ? CREMA : ORILLA }) }
          }
        } else {
          const v = f.largo * E.paso, s = reloj * v, dl = f.largo * .35, [e, n] = sitio(g, s), [e1, n1] = sitio(g, s + dl), [e0, n0] = sitio(g, s - dl)
          const q = en(e, n), avance = suma(en(e1, n1), en(e0, n0), -1), paso = Math.hypot(...avance) || 1
          if (f.modo === 'mar') {
            const brinco = r.saluda < 1.6 ? .9 * f.largo * Math.sin(Math.PI * r.saluda / 1.6) ** 2 : 0, h = Math.max(altura(g, s, f.largo), -.34 * f.largo + brinco * 1.3)
            const dh = r.saluda < 1.6 ? .9 * Math.sin(2 * Math.PI * r.saluda / 1.6) : (altura(g, s + dl, f.largo) - altura(g, s - dl, f.largo)) / (2 * dl)
            const esc = f.largo ? talla / f.largo : 1, cabeceo = entre(dh, -1.3, 1.3) * (f.modelo === 'ballena' ? .8 : .85)
            o.pie = por(q, 1 + h * esc); o.suelo = q; o.ejes = ejes(q, suma(por(avance, 1 / paso), q, cabeceo)); o.pose = [[0, reloj / dura(0) * (f.modelo === 'delfin' ? 1.5 : 1), 1]]
            // Al cruzar la superficie, salpica.
            const antes = r.h[f.retraso ?? 0], filo = h + f.largo * .12
            if (antes !== undefined && antes * filo < 0 && dt > 0 && x > .6) { this.onda(q, talla * .8); this.salpica(q, f.modelo === 'delfin' ? 7 : 4) }
            r.h[f.retraso ?? 0] = filo
            if (f.modelo === 'ballena' && x > .98 && h > f.largo * .06 && this.gotas.length < 60) this.gotas.push({ p: suma(suma(o.pie, o.ejes[2], talla * .3), q, talla * .2), v: suma(por(q, .42 + .07 * Math.sin(t * 57)), [Math.sin(t * 91) * .05, 0, Math.cos(t * 77) * .05]), r: .0065, vida: .7, color: CREMA })
          } else {
            const [e2, n2] = sitio(g, s + dl * 3), giro = suma(en(e2, n2), en(e1, n1), -1), gira = punto(cruz(unidad(avance), unidad(giro)), q)
            const alto = (f.alto ?? .3) + .02 * Math.sin(s * 9) + .03 * p.susto, planea = suave(-.2, .5, Math.sin(s * 11 + (f.retraso ?? 0))) * (1 - p.susto)
            const frente = suma(por(avance, 1 / paso), q, .16 * Math.cos(s * 9)), ala = unidad(cruz(q, frente))
            o.pie = por(q, 1 + ALTO + alto * Math.min(1, k / d.lupa)); o.suelo = q; o.ejes = ejes(unidad(suma(q, ala, entre(gira * 1.6, -.7, .7))), frente)
            o.pose = [[0, reloj * 1.5 / dura(0), 1 - planea], [1, reloj / dura(1), planea]]; o.sombra = .5 * x
          }
        }
        const m2 = this.aPantalla(suma(o.pie, o.ejes[1], talla * .35)), esc = this.vista.escala
        this.zonas.push({ x: m2[0], y: m2[1], w: Math.max(48, talla * esc), h: Math.max(48, talla * esc * .8), pop: p })
        sal.push(o)
      }
    }
    return sal
  }

  private bichos(todos: Suelto[], b: Base, k: number, t: number, bajo = false) {
    if (!todos.length) return
    const gl = this.gl, u = this.usa('bicho', b, k, t)
    // Lo que va bajo el agua se ve como una silueta que pasa: nadie desaparece al zambullirse.
    if (bajo) { gl.depthFunc(gl.GREATER); gl.depthMask(false) }
    for (const o of todos) {
      posa(o.m, o.pose, this.huesos)
      gl.uniform4fv(u.uHuesos, this.huesos, 0, o.m.huesos * 12)
      gl.uniform4f(u.uHondo, ...HONDO, bajo ? .62 * Math.min(1, o.x) : 0)
      if (bajo) pintaSilueta(gl, u, o.m, o.ejes, o.pie, o.talla); else pintaModelo(gl, u, o.m, o.ejes, o.pie, o.talla, .0028)
    }
    gl.depthFunc(gl.LEQUAL); gl.depthMask(true)
  }

  /* En móvil el anillo se estrecha para que el avión no pase medio vuelo fuera de la pantalla. */
  private anillo() { return entre(this.vista.ancho / this.vista.escala * .43, .56, 1.3) }
  private vuela(dt: number) {
    const d = this.posAntes === null ? 0 : entre(Math.abs(this.pos - this.posAntes), 0, .1)
    this.posAntes = this.pos
    if (!this.quieto) this.giroAvion = (this.giroAvion - dt * .4 - d * 1.5) % (Math.PI * 2)
  }

  private avion(b: Base, k: number, t: number) {
    const m = this.modelo('avion'); if (!m) return
    const gl = this.gl, a = this.giroAvion, rx = this.anillo(), talla = .15 * (rx < .9 ? .86 : 1)
    const sitio = suma(orbita(a, rx), [0, 1, 0], .006 * Math.sin(t * .9)), frente = rumbo(a, rx), dentro = unidad([-sitio[0], 0, -sitio[2]])
    const alabeo = .4 + .05 * Math.sin(t * .7), arriba = unidad(suma(por([0, 1, 0], Math.cos(alabeo)), dentro, Math.sin(alabeo))), [der, alto, morro] = ejes(arriba, frente)

    // Dos estelas que nacen tras los motores y se ensanchan hasta deshacerse.
    if (!this.quieto) {
      const v = this.estela.datos; let j = 0
      for (const lado of [-1, 1]) for (let i = 0; i < TRAMOS; i++) {
        const f = i / (TRAMOS - 1), c = a + .1 / Math.max(rx, .8) + f * 1.05, p0 = orbita(c, rx), fr = rumbo(c, rx), dn = unidad([-p0[0], 0, -p0[2]])
        const lat = unidad(cruz(unidad(suma([0, Math.cos(.4), 0], dn, Math.sin(.4))), fr)), p = suma(suma(p0, lat, lado * talla * .47), fr, -talla * .1), ancho = .0035 + .011 * f
        const filo = unidad(cruz(fr, suma(this.ojo, p, -1))), alfa = suave(0, .06, f) * (1 - f) ** 1.4
        for (const s of [-1, 1]) { v.set([...suma(p, filo, s * ancho), alfa, s], j); j += 5 }
      }
      const e = this.usa('estela', b, k, t)
      gl.uniform4f(e.uColor, ...CREMA, .85)
      gl.bindVertexArray(this.vao.estela); gl.bindBuffer(gl.ARRAY_BUFFER, this.estela.bufer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v)
      gl.depthMask(false)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, TRAMOS * 2); gl.drawArrays(gl.TRIANGLE_STRIP, TRAMOS * 2, TRAMOS * 2)
      gl.depthMask(true)
    }
    const u = this.usa('avion', b, k, t)
    // El modelo mira a +x y su z es el ala derecha.
    pintaModelo(gl, u, m, [morro, alto, por(der, -1)], sitio, talla, .0022)
  }

  fuera() { this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
}

type Puesta = { f: Figura; tex: WebGLTexture; pie: V3; der: V3; arr: V3; tam: [number, number]; pop: Pop; x: number; suelo: V3; bajo: boolean; brio: number }
type Suelto = { m: Modelo; talla: number; pie: V3; ejes: [V3, V3, V3]; pose: Pose[]; suelo: V3; sombra: number; mar: boolean; x: number }
/** Reloj propio de un animal, o de un grupo que va junto. */
type Reloj = { t: number; brio: number; saluda: number; h: Record<number, number> }
