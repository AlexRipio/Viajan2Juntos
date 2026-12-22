/**
 * Pasa la voz a texto mientras se habla: corta en las pausas y manda cada frase, así que al parar
 * solo queda la última. Si algo falla, quien llama transcribe la grabación entera.
 */

const HERCIOS = 16000
const PAUSA = 0.4 // segundos de silencio para cortar
const MINIMO = 5 // antes de esto no se corta: el modelo acierta más con contexto
const MAXIMO = 20 // si no hay pausas, se corta en el momento más callado del final

/** Cambia a PCM de 16 bits, mono y a 16 kHz. */
export async function aPcm(muestras, hercios) {
  const mezcla = new OfflineAudioContext(1, Math.max(1, Math.ceil((muestras.length * HERCIOS) / hercios)), HERCIOS)
  const sonido = mezcla.createBuffer(1, muestras.length, hercios)
  sonido.copyToChannel(muestras, 0)
  const fuente = mezcla.createBufferSource()
  fuente.buffer = sonido
  fuente.connect(mezcla.destination)
  fuente.start()
  const salida = (await mezcla.startRendering()).getChannelData(0)
  return Int16Array.from(salida, (m) => Math.max(-1, Math.min(1, m)) * 32767)
}

/** La grabación entera, sea cual sea su formato. */
export async function grabacionAPcm(audio) {
  const grabado = await new OfflineAudioContext(1, 1, HERCIOS).decodeAudioData(await audio.arrayBuffer())
  return aPcm(grabado.getChannelData(0), grabado.sampleRate)
}

export function unir(frases) {
  const todo = frases.reduce((antes, frase) => {
    if (!frase) return antes
    if (!antes) return frase
    // Cada trozo llega con mayúscula inicial: a mitad de frase sobra.
    return `${antes} ${/[.?!…]$/.test(antes) ? frase : frase.charAt(0).toLowerCase() + frase.slice(1)}`
  }, '')
  return todo.replace(/([.?!…]\s+)(\p{Ll})/gu, (_, fin, letra) => fin + letra.toUpperCase())
}

/**
 * `transcribir(pcm)` devuelve el texto de un trozo. `alTexto(texto)` recibe lo que va saliendo.
 * `terminar(segundos)` devuelve el texto completo, o lanza un error si falta algún trozo.
 */
export async function escuchar(audio, fuente, { transcribir, alTexto }) {
  await audio.audioWorklet.addModule('/estudio/micro.js')
  const nodo = new AudioWorkletNode(audio, 'micro', { numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit' })
  const hercios = audio.sampleRate
  const frases = []
  let bloques = []
  let largo = 0
  let total = 0
  let callado = 0
  let suelo = 0.01
  let cola = Promise.resolve()
  let fallo
  let acabado

  const volumen = (bloque) => Math.sqrt(bloque.reduce((suma, m) => suma + m * m, 0) / (bloque.length || 1))

  function cortar(hasta = bloques.length) {
    const trozo = new Float32Array(bloques.slice(0, hasta).reduce((n, b) => n + b.length, 0))
    let sitio = 0
    for (const bloque of bloques.slice(0, hasta)) { trozo.set(bloque, sitio); sitio += bloque.length }
    bloques = bloques.slice(hasta)
    largo -= trozo.length
    callado = 0
    if (!trozo.length) return
    const n = frases.push('') - 1
    cola = cola.then(async () => {
      if (fallo) return
      frases[n] = await transcribir(await aPcm(trozo, hercios))
      alTexto(unir(frases))
    }).catch((error) => { fallo = error })
  }

  nodo.port.onmessage = ({ data }) => {
    if (!data) return acabado?.()
    bloques.push(data)
    largo += data.length
    total += data.length
    // El umbral se adapta al ruido de fondo de cada sitio.
    const nivel = volumen(data)
    suelo = nivel < suelo ? nivel : Math.min(0.03, suelo * 1.01)
    callado = nivel < Math.max(0.006, suelo * 2.5) ? callado + data.length : 0
    if (largo > MINIMO * hercios && callado > PAUSA * hercios) cortar()
    else if (largo > MAXIMO * hercios) {
      const ultimos = bloques.map(volumen)
      const desde = Math.floor(bloques.length * 0.6)
      cortar(desde + ultimos.slice(desde).indexOf(Math.min(...ultimos.slice(desde))) + 1)
    }
  }
  fuente.connect(nodo)

  return {
    async terminar(segundos) {
      await Promise.race([
        new Promise((listo) => { acabado = listo; nodo.port.postMessage('fin') }),
        new Promise((_, tarde) => setTimeout(() => tarde(new Error('sin audio')), 800)),
      ])
      // Si el navegador ha dejado el audio en pausa, falta un trozo: mejor la grabación entera.
      if (total / hercios < segundos - 0.8) throw new Error('faltan muestras')
      cortar()
      await cola
      if (fallo) throw fallo
      return unir(frases)
    },
  }
}
