// Un vídeo montado, con sonido. Se le da a reproducir con los mandos del propio móvil.
import { el } from './dom.js'

export function crearClip({ portada, titulo, direccion }) {
  const aviso = el('p', { class: 'aviso', role: 'alert' })
  const video = el('video', { class: 'clip', poster: portada, controls: true, playsinline: true, preload: 'metadata', 'aria-label': `Vídeo: ${titulo}` })
  const nodo = el('div', { class: 'marco-clip' }, video, aviso)
  let caduca = 0
  let quitado = false

  async function cargar() {
    aviso.textContent = ''
    try {
      const url = await direccion()
      if (quitado) return
      const por = video.currentTime
      video.src = url
      caduca = Date.now() + 55 * 60_000
      if (por) video.currentTime = por
    } catch {
      if (!quitado) aviso.replaceChildren('No se ha podido cargar el vídeo. ', el('button', { class: 'enlace', type: 'button', onclick: cargar }, 'probar otra vez'))
    }
  }
  // La dirección dura una hora: si se ha quedado abierta y falla, se pide otra una sola vez.
  video.addEventListener('error', () => {
    if (!video.src || quitado) return
    if (Date.now() > caduca) cargar()
    else aviso.replaceChildren('No se ha podido cargar el vídeo. ', el('button', { class: 'enlace', type: 'button', onclick: cargar }, 'probar otra vez'))
  })
  cargar()

  return {
    nodo,
    portada: () => video,
    pasar() {},
    asomar() {},
    destruir() {
      quitado = true
      video.pause()
      video.removeAttribute('src')
      video.load()
    },
  }
}
