// Corre en el hilo de audio: agrupa lo que entra por el micrófono y lo pasa en bloques.
class Micro extends AudioWorkletProcessor {
  constructor() {
    super()
    this.bloque = new Float32Array(2048)
    this.lleno = 0
    this.port.onmessage = () => { this.port.postMessage(this.bloque.slice(0, this.lleno)); this.port.postMessage(null) }
  }

  process([[canal]]) {
    if (!canal) return true
    for (const muestra of canal) {
      this.bloque[this.lleno++] = muestra
      if (this.lleno === this.bloque.length) {
        this.port.postMessage(this.bloque.slice())
        this.lleno = 0
      }
    }
    return true
  }
}

registerProcessor('micro', Micro)
