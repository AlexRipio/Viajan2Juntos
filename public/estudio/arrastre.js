/**
 * Llevar una portada de un sitio a otro con el ratón, el dedo o el lápiz.
 *
 * La copia va pegada al punto por donde se cogió, fuera del calendario, para que nada de lo que
 * se vuelva a pintar la mueva. El destino no exige puntería: se queda con el sitio más cercano.
 * Con el dedo se coge al momento. En una lista larga (`data-desliza` con x o y), moverse a lo largo
 * la desplaza, y sacar el dedo de ella coge la portada. En `nativo` hay que mantener pulsado.
 */

const PULSAR = 170
const SALIDA = 'cubic-bezier(.23, 1, .32, 1)'

/**
 * - `zonas`: elementos donde empieza un arrastre, sobre algo con `data-pieza`.
 * - `coger(id, origen)`: devuelve false si esa pieza no se mueve.
 * - `buscar(x, y, id)`: { nodo, texto } del destino más cercano, o null.
 * - `borde(x, y)`: -1 o 1 si hay que pasar de mes, 0 si no. `pasar(paso)` lo hace.
 * - `soltar(id, destino)`: devuelve el elemento donde aterriza, o null si vuelve a su sitio.
 */
export function crearArrastre({ zonas, coger, buscar, borde, pasar, soltar, quieto }) {
  let gesto = null
  let ignorarClic = false

  const caja = (nodo) => nodo.getBoundingClientRect()

  function empezar(evento) {
    if (evento.button || gesto) return
    const origen = evento.target.closest('[data-pieza]')
    if (!origen) return
    const { pointerId, pointerType, clientX: x, clientY: y } = evento
    gesto = { pointerId, dedo: pointerType !== 'mouse', id: origen.dataset.pieza, origen, zona: evento.currentTarget, x0: x, y0: y, x, y, giro: 0 }
    if (gesto.dedo) gesto.espera = setTimeout(levantar, PULSAR)
  }

  function levantar() {
    const { origen, id, x0, y0, dedo, pointerId } = gesto
    clearTimeout(gesto.espera)
    if (coger(id, origen) === false) { gesto = null; return }
    const { left, top, width, height } = caja(origen)
    const ancho = Math.max(width, 64)
    const copia = origen.cloneNode(true)
    copia.className = `${origen.className.replace(/\b(cae|elegida)\b/g, '')} volando`
    copia.removeAttribute('data-pieza')
    copia.setAttribute('aria-hidden', 'true')
    copia.style.width = `${ancho}px`
    const rotulo = document.createElement('b')
    rotulo.className = 'destino'
    copia.append(rotulo)
    // Con el dedo la portada va por encima, para que no la tape la mano.
    const alto = ancho * 1.25
    const agarre = dedo ? [ancho / 2, alto + 14] : [((x0 - left) / width) * ancho, ((y0 - top) / height) * alto]
    Object.assign(gesto, { copia, rotulo, agarre })
    document.body.append(copia)
    document.body.classList.add('arrastrando')
    origen.classList.add('hueco')
    // Si el ratón sale de la ventana o se vuelve a pintar el origen, el gesto sigue vivo.
    try { gesto.zona.setPointerCapture(pointerId) } catch { /* el puntero ya se ha soltado */ }
    gesto.fotograma = requestAnimationFrame(seguir)
  }

  /** Una vez por fotograma, para ir siempre con el puntero aunque lleguen muchos avisos. */
  function seguir() {
    const { copia, x, y, agarre, id } = gesto
    gesto.giro += (Math.max(-14, Math.min(14, (x - (gesto.xAntes ?? x)) * 1.2)) - gesto.giro) * 0.2
    gesto.xAntes = x
    copia.style.transform = `translate3d(${x - agarre[0]}px, ${y - agarre[1]}px, 0) rotate(${quieto() ? 0 : gesto.giro.toFixed(2)}deg)`
    apuntar(buscar(x, y, id))
    const paso = borde(x, y)
    if (paso !== gesto.paso) {
      clearTimeout(gesto.reloj)
      gesto.paso = paso
      if (paso) gesto.reloj = setTimeout(cambiarMes, 550)
    }
    gesto.fotograma = requestAnimationFrame(seguir)
  }

  function cambiarMes() {
    apuntar(null)
    pasar(gesto.paso)
    gesto.reloj = setTimeout(cambiarMes, 1000)
  }

  function apuntar(destino) {
    if (destino?.nodo !== gesto.destino?.nodo) {
      gesto.destino?.nodo.classList.remove('encima')
      destino?.nodo.classList.add('encima')
    }
    gesto.destino = destino
    gesto.rotulo.textContent = destino?.texto ?? ''
  }

  function mover(evento) {
    if (evento.pointerId !== gesto?.pointerId) return
    gesto.x = evento.clientX
    gesto.y = evento.clientY
    if (gesto.copia) return
    const dx = Math.abs(gesto.x - gesto.x0)
    const dy = Math.abs(gesto.y - gesto.y0)
    if (Math.hypot(dx, dy) < (gesto.dedo ? 7 : 4)) return
    const lista = gesto.dedo && gesto.origen.closest('[data-desliza]')
    if (!lista) return levantar()
    const { desliza } = lista.dataset
    if (desliza === 'nativo') return olvidar()
    const [alLargo, afuera] = desliza === 'x' ? [dx, dy] : [dy, dx]
    if (afuera > (gesto.rodando ? 26 : alLargo)) return levantar()
    rodar(lista, desliza === 'x' ? 'scrollLeft' : 'scrollTop', desliza === 'x' ? gesto.x : gesto.y)
  }

  /** La lista sigue al dedo y, al soltarla, se frena poco a poco. */
  function rodar(lista, eje, punto) {
    clearTimeout(gesto.espera)
    const ahora = performance.now()
    const { rodando } = gesto
    if (rodando) {
      const paso = rodando.punto - punto
      lista[eje] += paso
      rodando.velocidad = 0.6 * rodando.velocidad + 0.4 * (paso / Math.max(1, ahora - rodando.hora))
      Object.assign(rodando, { punto, hora: ahora })
    } else gesto.rodando = { lista, eje, punto, hora: ahora, velocidad: 0 }
  }

  function frenar({ lista, eje, hora, velocidad }) {
    if (quieto() || performance.now() - hora > 60) return
    let antes = performance.now()
    const seguirRodando = (ahora) => {
      if (gesto || Math.abs(velocidad) < 0.03) return
      lista[eje] += velocidad * (ahora - antes)
      velocidad *= 0.95 ** ((ahora - antes) / 16)
      antes = ahora
      requestAnimationFrame(seguirRodando)
    }
    requestAnimationFrame(seguirRodando)
  }

  function olvidar() {
    clearTimeout(gesto?.espera)
    gesto = null
  }

  function acabar(evento, vale) {
    if (evento && evento.pointerId !== gesto?.pointerId) return
    if (!gesto) return
    if (!gesto.copia) {
      const { rodando } = gesto
      olvidar()
      if (rodando) { frenar(rodando); callarClic() }
      return
    }
    if (evento && vale) { gesto.x = evento.clientX; gesto.y = evento.clientY }
    const { copia, rotulo, origen, id, x, y, x0, y0 } = gesto
    cancelAnimationFrame(gesto.fotograma)
    clearTimeout(gesto.reloj)
    if (vale) apuntar(buscar(x, y, id))
    const elegido = gesto.destino
    elegido?.nodo.classList.remove('encima')
    const quietoEnSuSitio = Math.hypot(x - x0, y - y0) < 7
    gesto = null
    rotulo.remove()
    document.body.classList.remove('arrastrando')
    origen.classList.remove('hueco')
    // Al soltar, el navegador puede mandar un clic: se ignora. Si no se movió, era un toque.
    callarClic(() => { if (vale && quietoEnSuSitio) origen.click() })
    posar(copia, (vale && !quietoEnSuSitio && soltar(id, elegido, x, y)) || origen)
  }

  function callarClic(luego) {
    ignorarClic = true
    setTimeout(() => { ignorarClic = false; luego?.() }, 60)
  }

  /** La copia vuela hasta donde se queda: el día nuevo o el sitio del que salió. */
  function posar(copia, sitio) {
    const fin = sitio.isConnected && caja(sitio)
    if (!fin?.width || quieto()) return copia.remove()
    const { left, top } = copia.style.transform ? caja(copia) : fin
    sitio.classList.add('llegando')
    copia.animate([
      { transform: `translate3d(${left}px, ${top}px, 0)`, width: copia.style.width },
      { transform: `translate3d(${fin.left}px, ${fin.top}px, 0)`, width: `${fin.width}px` },
    ], { duration: 240, easing: SALIDA, fill: 'forwards' }).finished.catch(() => {}).then(() => {
      copia.remove()
      sitio.classList.remove('llegando')
    })
  }

  for (const zona of zonas) zona.addEventListener('pointerdown', empezar)
  addEventListener('pointermove', mover)
  addEventListener('pointerup', (evento) => acabar(evento, true))
  addEventListener('pointercancel', (evento) => acabar(evento, false))
  addEventListener('blur', () => acabar(null, false))
  addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !gesto?.copia) return
    evento.preventDefault()
    acabar(null, false)
  })
  // Con la portada ya cogida, el dedo no desplaza la página.
  addEventListener('touchmove', (evento) => { if (gesto?.copia && evento.cancelable) evento.preventDefault() }, { passive: false })
  addEventListener('contextmenu', (evento) => { if (gesto?.dedo) evento.preventDefault() })
  addEventListener('click', (evento) => {
    if (!ignorarClic) return
    ignorarClic = false
    evento.preventDefault()
    evento.stopPropagation()
  }, true)

  return { activo: () => Boolean(gesto?.copia) }
}
