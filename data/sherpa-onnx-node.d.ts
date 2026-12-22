declare module 'sherpa-onnx-node' {
  type Flujo = { acceptWaveform(onda: { samples: Float32Array; sampleRate: number }): void }
  export class OfflineRecognizer {
    constructor(configuracion: Record<string, unknown>)
    createStream(): Flujo
    decode(flujo: Flujo): void
    getResult(flujo: Flujo): { text: string }
  }
}
