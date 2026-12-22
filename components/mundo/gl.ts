/* Lo mínimo de WebGL2 que necesita el planeta. Sin librerías: la escena entera pesa menos que una foto. */
export type V3 = [number, number, number]

export const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const suma = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const por = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const unidad = (a: V3): V3 => por(a, 1 / (Math.hypot(...a) || 1))
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k
export const entre = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const suave = (a: number, b: number, v: number) => { const k = entre((v - a) / (b - a)); return k * k * (3 - 2 * k) }
export const rgb = (hex: string): V3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as V3

export type Programa = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }

export function programa(gl: WebGL2RenderingContext, vs: string, fs: string): Programa {
  const p = gl.createProgram()!
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${texto}`)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'programa')
  const u: Programa['u'] = {}
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number
  for (let i = 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i)!; u[name.replace('[0]', '')] = gl.getUniformLocation(p, name) }
  return { p, u }
}

export type Atributo = { datos: BufferSource; n: number; tipo?: number; norma?: boolean; paso?: number; desde?: number; porCopia?: boolean }

/* Los atributos van en el orden de `layout(location = i)`. */
export function malla(gl: WebGL2RenderingContext, atributos: (Atributo | { bufer: WebGLBuffer; n: number; paso: number; desde: number; porCopia: true })[], indice?: Uint16Array | Uint32Array) {
  const vao = gl.createVertexArray()!
  gl.bindVertexArray(vao)
  const hechos = new Map<BufferSource, WebGLBuffer>()
  atributos.forEach((a, i) => {
    if ('bufer' in a) gl.bindBuffer(gl.ARRAY_BUFFER, a.bufer)
    else {
      let b = hechos.get(a.datos)
      if (!b) { b = gl.createBuffer()!; hechos.set(a.datos, b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a.datos, gl.STATIC_DRAW) } else gl.bindBuffer(gl.ARRAY_BUFFER, b)
    }
    gl.enableVertexAttribArray(i)
    const tipo = 'tipo' in a && a.tipo ? a.tipo : gl.FLOAT
    gl.vertexAttribPointer(i, a.n, tipo, 'norma' in a ? Boolean(a.norma) : false, a.paso ?? 0, a.desde ?? 0)
    if (a.porCopia) gl.vertexAttribDivisor(i, 1)
  })
  if (indice) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indice, gl.STATIC_DRAW) }
  gl.bindVertexArray(null)
  return vao
}

/* Sólido de revolución: perfil de [radio, altura] de abajo arriba. Sirve para montes, cipreses y nubes. */
export function torno(perfil: [number, number][], lados: number, bulto = 0) {
  const pos: number[] = [], nor: number[] = [], ind: number[] = []
  perfil.forEach(([r, y], i) => {
    const a = perfil[Math.max(0, i - 1)], b = perfil[Math.min(perfil.length - 1, i + 1)]
    for (let j = 0; j <= lados; j++) {
      const t = j / lados * Math.PI * 2, g = 1 + bulto * Math.sin(t * 5 + i * .7) * (i ? 1 : .6)
      pos.push(Math.cos(t) * r * g, y, Math.sin(t) * r * g)
      const n = unidad([(b[1] - a[1]) * Math.cos(t + bulto * Math.cos(t * 5 + i * .7) * -3), a[0] - b[0], (b[1] - a[1]) * Math.sin(t + bulto * Math.cos(t * 5 + i * .7) * -3)])
      nor.push(...n)
      if (i && j) { const w = lados + 1, k = i * w + j; ind.push(k - w - 1, k - 1, k, k - w - 1, k, k - w) }
    }
  })
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), ind: new Uint16Array(ind) }
}
