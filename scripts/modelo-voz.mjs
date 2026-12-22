#!/usr/bin/env node
// Descarga el modelo que pasa las notas de voz a texto (español, 125 MB) antes
// del build. Si falla, la web se publica igual y solo dejan de funcionar las notas.
// Modelo: NVIDIA FastConformer CTC para español, convertido por el proyecto sherpa-onnx.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'

const NOMBRE = 'sherpa-onnx-nemo-fast-conformer-ctc-es-1424-int8'
const ORIGEN = `https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/${NOMBRE}.tar.bz2`
const HUELLA = '75053ea480a95eb9df7831cf085e016dbde34fb99d017a85faec964bef395b6f'
const cache = '.next/cache/modelo-voz' // Vercel la conserva entre despliegues
const destino = 'modelo-voz'
const archivos = ['model.int8.onnx', 'tokens.txt']
const completo = (carpeta) => archivos.every((archivo) => existsSync(`${carpeta}/${archivo}`))

try {
  if (!completo(cache)) {
    const respuesta = await fetch(ORIGEN, { signal: AbortSignal.timeout(120_000) })
    if (!respuesta.ok) throw new Error(`descarga ${respuesta.status}`)
    const paquete = Buffer.from(await respuesta.arrayBuffer())
    if (createHash('sha256').update(paquete).digest('hex') !== HUELLA) throw new Error('la huella no coincide')
    rmSync(cache, { recursive: true, force: true })
    mkdirSync(cache, { recursive: true })
    writeFileSync(`${cache}/paquete.tar.bz2`, paquete)
    execFileSync('tar', ['xjf', 'paquete.tar.bz2', '--strip-components=2', ...archivos.map((a) => `./${NOMBRE}/${a}`)], { cwd: cache })
    rmSync(`${cache}/paquete.tar.bz2`)
  }
  mkdirSync(destino, { recursive: true })
  for (const archivo of archivos) cpSync(`${cache}/${archivo}`, `${destino}/${archivo}`)
  console.log('Modelo de voz listo')
} catch (error) {
  console.warn('AVISO: sin modelo de voz, las notas habrá que escribirlas.', error.message)
}
