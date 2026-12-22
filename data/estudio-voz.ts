import { join } from 'node:path'
import { OfflineRecognizer } from 'sherpa-onnx-node'

/**
 * Transcripción en el propio servidor, con un modelo de voz en español. El audio
 * no sale a ningún servicio externo ni se escribe en ningún sitio.
 * Llega en PCM de 16 bits, mono y a 16 kHz: el navegador ya lo ha convertido.
 */
const HERCIOS = 16_000
const CARPETA = join(process.cwd(), 'modelo-voz')
// El modelo se come la primera sílaba si el audio empieza de golpe.
const SILENCIO = HERCIOS / 2

export const TIPO_AUDIO = 'application/octet-stream'
export const MAX_AUDIO = 4 * 1024 * 1024

let reconocedor: OfflineRecognizer | undefined

function cargar() {
  return new OfflineRecognizer({
    featConfig: { sampleRate: HERCIOS, featureDim: 80 },
    modelConfig: {
      nemoCtc: { model: join(CARPETA, 'model.int8.onnx') },
      tokens: join(CARPETA, 'tokens.txt'),
      numThreads: 2,
      provider: 'cpu',
      debug: 0,
    },
  })
}

/** Carga el modelo antes de que haga falta. */
export function calentar() {
  reconocedor ??= cargar()
}

export function transcribir(audio: Buffer) {
  reconocedor ??= cargar()
  const total = Math.floor(audio.length / 2)
  const samples = new Float32Array(total + SILENCIO * 2)
  for (let i = 0; i < total; i++) samples[SILENCIO + i] = audio.readInt16LE(i * 2) / 32768

  const flujo = reconocedor.createStream()
  flujo.acceptWaveform({ samples, sampleRate: HERCIOS })
  reconocedor.decode(flujo)
  const texto = reconocedor.getResult(flujo).text.trim()
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
