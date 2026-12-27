import { cruz, malla, por, suma, unidad, type Programa, type V3 } from './gl'

/* Modelos 3D del planeta. Los animales son de Quaternius (CC0) y de 0 A.D., de Wildfire Games (CC BY-SA 3.0);
   el avión, un Boeing 747SP de la NASA.
   Formato propio (.bin): vértices en enteros y, en los animales, los huesos ya calculados por fotograma. */
export type Modelo = { vao: WebGLVertexArrayObject; n: number; amplitud: number; huesos: number; clips: { marcos: number; dura: number; datos: Float32Array }[] }

/** Movimiento, momento (0-1) y peso. */
export type Pose = [clip: number, fase: number, peso: number]

export async function traeModelo(gl: WebGL2RenderingContext, nombre: string): Promise<Modelo> {
  const r = await fetch(`/album/planeta/${nombre}.bin`)
  if (!r.ok) throw new Error(`Falta el modelo ${nombre}`)
  const bin = await r.arrayBuffer(), ver = new DataView(bin), nv = ver.getUint32(0, true), n = ver.getUint32(4, true)
  const at = (datos: Uint8Array<ArrayBuffer>, k: number, tipo: number, norma: boolean, paso: number, desde: number) => ({ datos, n: k, tipo, norma, paso, desde })
  if (nombre === 'avion') {
    const v = new Uint8Array(bin, 8, nv * 12)
    return { vao: malla(gl, [at(v, 3, gl.SHORT, true, 12, 0), at(v, 3, gl.BYTE, true, 12, 8)], new Uint16Array(bin, 8 + nv * 12, n)), n, amplitud: 1.15, huesos: 0, clips: [] }
  }
  const huesos = ver.getUint32(8, true), nc = ver.getUint32(12, true), tope = ver.getFloat32(20, true)
  let o = 24 + nc * 8
  const v = new Uint8Array(bin, o, nv * 24); o += nv * 24
  const vao = malla(gl, [at(v, 3, gl.SHORT, true, 24, 0), at(v, 3, gl.BYTE, true, 24, 8), at(v, 3, gl.UNSIGNED_BYTE, true, 24, 12), at(v, 4, gl.UNSIGNED_BYTE, false, 24, 16), at(v, 4, gl.UNSIGNED_BYTE, true, 24, 20)], new Uint16Array(bin, o, n))
  o += Math.ceil(n / 2) * 4
  const clips = Array.from({ length: nc }, (_, i) => {
    const marcos = ver.getUint32(24 + i * 8, true), largo = marcos * huesos * 12
    const enteros = new Int16Array(bin, o, largo), datos = new Float32Array(largo), k = tope / 32767; o += largo * 2
    for (let j = 0; j < largo; j++) datos[j] = enteros[j] * k // con Float32Array.from tarda cuatro veces más y se nota el tirón
    return { marcos, dura: ver.getFloat32(28 + i * 8, true), datos }
  })
  return { vao, n, amplitud: ver.getFloat32(16, true), huesos, clips }
}

/** Mezcla fotogramas vecinos y varios movimientos a la vez (andar, parar, comer…), para que nunca haya un salto. */
export function posa(m: Modelo, mezcla: Pose[], sal: Float32Array) {
  const total = m.huesos * 12
  let suma = 0
  for (const [, , w] of mezcla) suma += w
  sal.fill(0, 0, total)
  for (const [i, fase, peso] of mezcla) {
    const w = peso / (suma || 1), c = m.clips[i]
    if (w < .001 || !c) continue
    const f = (((fase % 1) + 1) % 1) * c.marcos, a = Math.floor(f) % c.marcos, b = (a + 1) % c.marcos, k = f - Math.floor(f), wa = w * (1 - k), wb = w * k
    for (let j = 0; j < total; j++) sal[j] += wa * c.datos[a * total + j] + wb * c.datos[b * total + j]
  }
}

export const ejes = (arriba: V3, frente: V3): [V3, V3, V3] => {
  const der = unidad(cruz(arriba, frente))
  return [der, unidad(cruz(frente, der)), unidad(frente)]
}

export function pintaModelo(gl: WebGL2RenderingContext, u: Programa['u'], m: Modelo, [x, y, z]: [V3, V3, V3], pie: V3, talla: number, funda: number) {
  gl.uniformMatrix4fv(u.uM, false, [...por(x, talla), 0, ...por(y, talla), 0, ...por(z, talla), 0, ...pie, 1])
  gl.uniform1f(u.uAmp, m.amplitud)
  gl.bindVertexArray(m.vao); gl.enable(gl.CULL_FACE)
  gl.uniform1f(u.uFunda, funda); gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0)
  gl.uniform1f(u.uFunda, 0); gl.cullFace(gl.BACK); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0)
  gl.disable(gl.CULL_FACE)
}

/** Solo la forma, sin contorno: para lo que va bajo el agua. */
export function pintaSilueta(gl: WebGL2RenderingContext, u: Programa['u'], m: Modelo, [x, y, z]: [V3, V3, V3], pie: V3, talla: number) {
  gl.uniformMatrix4fv(u.uM, false, [...por(x, talla), 0, ...por(y, talla), 0, ...por(z, talla), 0, ...pie, 1])
  gl.uniform1f(u.uAmp, m.amplitud); gl.uniform1f(u.uFunda, 0)
  gl.bindVertexArray(m.vao); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK)
  gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0)
  gl.disable(gl.CULL_FACE)
}

/* Órbita del avión: por delante cruza más abajo que la escena, sin taparla, y por detrás asoma entre los montes. */
export const orbita = (a: number, rx: number): V3 => [rx * Math.cos(a), 1.1, .8 * Math.sin(a) - .1]
export const rumbo = (a: number, rx: number): V3 => unidad(suma(orbita(a - .01, rx), orbita(a + .01, rx), -1))
