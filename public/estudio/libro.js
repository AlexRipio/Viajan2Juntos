// Libro que se abre: la primera lámina es la tapa y la última, la contratapa.
// En reposo se ven imágenes normales. Mientras una hoja gira se dibuja en un
// lienzo, columna a columna, y por eso puede curvarse como el papel.
//
// Con sitio se abre a doble página. En vertical, la página pasada se queda a la
// izquierda, inclinada hacia quien mira: así cabe entera y el álbum se ve abierto.

import { suave } from './dom.js'

const COLUMNAS = 46
const PAPEL = '#f3e6cd'
const RIGIDEZ = 62 // muelle con el que la hoja termina de caer
const FRENO = 15
const MARGEN = 14
const DOBLE = matchMedia('(min-width: 700px) and (min-aspect-ratio: 1/1)')

const limitar = (valor, min, max) => Math.max(min, Math.min(max, valor))

export function crearLibro({ laminas, inicial = 0, alCambiar, quieto, sencillo = false }) {
  const cabenDos = () => DOBLE.matches && !sencillo
  const total = laminas.length
  const nodo = document.createElement('div')
  nodo.className = 'libro'
  nodo.tabIndex = 0
  nodo.setAttribute('role', 'group')
  nodo.setAttribute('aria-label', 'Libro con las diapositivas. Pasa de página con las flechas.')

  const lados = ['izq', 'der'].map((lado) => {
    const cara = document.createElement('div')
    cara.className = `cara ${lado}`
    const fotos = laminas.map(({ src, alt }) => {
      const foto = new Image(1080, 1350)
      Object.assign(foto, { decoding: 'sync', src, alt, draggable: false })
      suave(foto, () => foto.classList.contains('visible') && !quieto())
      cara.append(foto)
      return foto
    })
    nodo.append(cara)
    return { cara, fotos }
  })
  const [izquierda, derecha] = lados
  const lienzo = document.createElement('canvas')
  lienzo.setAttribute('aria-hidden', 'true')
  nodo.append(lienzo)
  const pincel = lienzo.getContext('2d')

  let doble, ancho, alto, escala, hojas, ultima
  let distancia // de quien mira al libro
  let inclinacion // de la página izquierda en reposo; 0 es plana
  let apertura // lo que se aparta el libro al abrirse
  let posicion = 0 // 2.4 es la tercera hoja girada al 40 %
  let destino = 0
  let velocidad = 0
  let cuadro = 0
  let antes = 0
  let visibles = []
  const copias = new Map()

  const frente = (hoja) => (doble ? hoja * 2 : hoja)
  const reverso = (hoja) => (doble ? hoja * 2 + 1 : hoja)
  const existe = (n) => n >= 0 && n < total
  const abiertas = (p) => (doble ? [reverso(p - 1), frente(p)] : [frente(p)]).filter(existe)
  const paginaDe = (n) => (doble ? Math.ceil(n / 2) : n)

  /* ---------- Medidas ---------- */

  function medir() {
    const actual = visibles[0] ?? inicial
    doble = cabenDos()
    hojas = doble ? Math.ceil(total / 2) : total
    ultima = doble && total % 2 === 0 ? hojas : hojas - 1
    nodo.classList.toggle('doble', doble)
    ancho = derecha.cara.offsetWidth
    alto = derecha.cara.offsetHeight
    if (!ancho) return
    inclinar()
    escala = Math.min(devicePixelRatio, 2)
    // La hoja se acerca al girar: el lienzo es más alto que el libro para que quepa.
    lienzo.width = Math.round(ancho * 2.5 * escala)
    lienzo.height = Math.round(alto * 1.4 * escala)
    Object.assign(lienzo.style, {
      width: `${ancho * 2.5}px`, height: `${alto * 1.4}px`,
      left: `${(doble ? ancho : 0) - ancho * 1.25}px`, top: `${alto * -0.2}px`,
    })
    copias.clear()
    detener()
    posicion = destino = limitar(paginaDe(actual), 0, ultima)
    pintar()
  }

  /** Busca el ángulo con el que la página izquierda ocupa justo el hueco que queda. */
  function inclinar() {
    distancia = ancho * (doble ? 4 : 7)
    inclinacion = 0
    apertura = 0
    const hueco = nodo.parentElement.clientWidth - ancho - MARGEN * 2
    const proyecta = (angulo) => (ancho * Math.cos(angulo) * distancia) / (distancia - ancho * Math.sin(angulo))
    if (!doble) {
      let max = 1.45
      const visible = limitar(hueco, 0, ancho)
      for (let i = 0; i < 24; i++) {
        const medio = (inclinacion + max) / 2
        if (proyecta(medio) > visible) inclinacion = medio
        else max = medio
      }
      apertura = Math.max(0, Math.min(proyecta(inclinacion), hueco)) / 2
    }
    izquierda.cara.style.transform = doble ? '' : `perspective(${distancia}px) rotateY(${inclinacion}rad)`
    izquierda.cara.style.setProperty('--sombra', doble ? 0 : 0.26 * Math.sin(inclinacion))
  }

  /** Cada lámina se reduce una sola vez: así girar la hoja cuesta muy poco. */
  function copia(n) {
    if (!existe(n)) return null
    if (copias.has(n)) return copias.get(n)
    const foto = derecha.fotos[n]
    if (!foto.complete || !foto.naturalWidth) return null
    const papel = document.createElement('canvas')
    papel.width = Math.round(ancho * escala)
    papel.height = Math.round(alto * escala)
    papel.getContext('2d').drawImage(foto, 0, 0, papel.width, papel.height)
    copias.set(n, papel)
    return papel
  }

  /* ---------- Dibujo ---------- */

  function sombra(desde, hasta, fuerza) {
    const degradado = pincel.createLinearGradient(desde, 0, hasta, 0)
    degradado.addColorStop(0, `rgb(40 14 4 / ${fuerza})`)
    degradado.addColorStop(1, 'rgb(40 14 4 / 0)')
    pincel.fillStyle = degradado
    pincel.fillRect(Math.min(desde, hasta), -alto / 2, Math.abs(hasta - desde), alto)
  }

  function dibujarHoja(hoja, giro) {
    const tapa = hoja === 0 || (doble && total % 2 === 0 && hoja === hojas - 1)
    const curva = tapa ? 0.08 : 0.55 // las tapas son de cartón; las páginas, de papel
    const caras = [copia(frente(hoja)), copia(reverso(hoja))]
    const paso = ancho / COLUMNAS
    pincel.setTransform(escala, 0, 0, escala, lienzo.width / 2, lienzo.height / 2)
    pincel.clearRect(-ancho * 1.25, -alto * 0.7, ancho * 2.5, alto * 1.4)

    const columnas = []
    let x = 0
    let z = 0
    let borde = 0
    for (let i = 0; i < COLUMNAS; i++) {
      // El borde exterior va por delante y el lomo lo sigue: de ahí sale la curva.
      const u = (i + 0.5) / COLUMNAS
      const q = limitar((1 + curva) * giro - curva * (1 - u), 0, 1)
      const angulo = (Math.PI - inclinacion) * q
      x += Math.cos(angulo) * paso
      z += Math.sin(angulo) * paso
      const cerca = distancia / (distancia - z)
      columnas.push({ i, desde: borde, hasta: x * cerca, cerca, angulo })
      borde = x * cerca
    }

    const peso = Math.sin(Math.PI * giro)
    if (existe(frente(hoja + 1))) {
      pincel.save()
      pincel.beginPath(); pincel.rect(0, -alto / 2, ancho, alto); pincel.clip()
      const filo = Math.max(0, borde)
      sombra(filo, filo + ancho * 0.45, 0.42 * peso)
      pincel.restore()
    }
    if (doble && existe(reverso(hoja - 1)) && borde < 0) {
      pincel.save()
      pincel.beginPath(); pincel.rect(-ancho, -alto / 2, ancho, alto); pincel.clip()
      sombra(borde, borde - ancho * 0.4, 0.38 * peso)
      pincel.restore()
    }

    // La página de frente y la vuelta se pintan por separado: primero la foto y encima su sombra.
    const deFrente = columnas.filter(({ desde, hasta }) => hasta >= desde)
    const deVuelta = columnas.filter(({ desde, hasta }) => hasta < desde)
    pintarCara(deFrente, caras[0], (i, trozo) => i * trozo, 0.4)
    pintarCara(deVuelta, caras[1], (i, trozo, largo) => largo - (i + 1) * trozo, 0.26)
  }

  function pintarCara(columnas, papel, origen, fuerza) {
    if (!columnas.length) return
    for (const { i, desde, hasta, cerca } of columnas) {
      const izq = Math.min(desde, hasta) - 0.4
      const largo = Math.abs(hasta - desde) + 0.8
      const h = alto * cerca
      if (papel) {
        const trozo = papel.width / COLUMNAS
        pincel.drawImage(papel, origen(i, trozo, papel.width), 0, trozo, papel.height, izq, -h / 2, largo, h)
      } else {
        pincel.fillStyle = PAPEL
        pincel.fillRect(izq, -h / 2, largo, h)
      }
    }
    const inicio = columnas[0].desde
    const fin = columnas.at(-1).hasta
    if (Math.abs(fin - inicio) < 1) return
    const degradado = pincel.createLinearGradient(inicio, 0, fin, 0)
    pincel.beginPath()
    for (const { desde, hasta, cerca, angulo } of columnas) {
      const lugar = limitar(((desde + hasta) / 2 - inicio) / (fin - inicio), 0, 1)
      degradado.addColorStop(lugar, `rgb(40 14 4 / ${Math.sin(angulo) * fuerza})`)
      pincel.lineTo(hasta, (-alto * cerca) / 2)
    }
    for (const { desde, cerca } of [...columnas].reverse()) pincel.lineTo(desde, (alto * cerca) / 2)
    pincel.lineTo(inicio, (-alto * columnas[0].cerca) / 2)
    pincel.fillStyle = degradado
    pincel.fill()
  }

  function mostrar(lado, n) {
    lado.cara.classList.toggle('vacia', !existe(n))
    lado.fotos.forEach((foto, i) => {
      foto.classList.toggle('visible', i === n)
      foto.setAttribute('aria-hidden', i !== n)
    })
  }

  function pintar() {
    const p = limitar(posicion, 0, ultima)
    const hoja = Math.min(Math.floor(p + 1e-4), ultima)
    const giro = Math.max(0, p - hoja)
    const girando = giro > 1e-3
    if (girando) dibujarHoja(hoja, giro)
    mostrar(izquierda, reverso(hoja - 1))
    mostrar(derecha, frente(girando ? hoja + 1 : hoja))
    lienzo.style.opacity = girando ? 1 : 0

    // Cerrado, el libro está centrado; al abrirse deja sitio a la otra página.
    let mover = (posicion - p) * ancho * -0.12 + apertura * Math.min(1, p)
    if (doble) {
      if (p < 1) mover -= (ancho / 2) * (1 - p)
      if (ultima === hojas && p > hojas - 1) mover += (ancho / 2) * (p - hojas + 1)
    }
    nodo.style.transform = `translateX(${mover}px)`
    avisar(p)
  }

  function avisar(p) {
    const ahora = abiertas(Math.round(p))
    const cambia = ahora.join() !== visibles.join()
    visibles = ahora
    alCambiar({ visibles, avance: ultima ? p / ultima : 0, primera: destino <= 0, final: destino >= ultima, cambia })
  }

  /* ---------- Movimiento ---------- */

  function detener() {
    cancelAnimationFrame(cuadro)
    cuadro = 0
    velocidad = 0
  }

  function avanzar(ahora) {
    const dt = Math.min(0.032, (ahora - antes) / 1000 || 0.016)
    antes = ahora
    const previa = posicion
    velocidad += ((destino - posicion) * RIGIDEZ - velocidad * FRENO) * dt
    posicion += velocidad * dt
    const llega = Math.abs(destino - posicion) < 0.0025 || (previa - destino) * (posicion - destino) < 0
    if (llega) {
      posicion = destino
      velocidad = 0
      cuadro = 0
      return pintar()
    }
    pintar()
    cuadro = requestAnimationFrame(avanzar)
  }

  function irAPagina(pagina, impulso = 0) {
    destino = limitar(pagina, 0, ultima)
    if (quieto()) {
      posicion = destino
      return pintar()
    }
    velocidad = impulso || velocidad
    avisar(limitar(posicion, 0, ultima))
    if (cuadro) return
    antes = performance.now()
    cuadro = requestAnimationFrame(avanzar)
  }

  /** La tapa se levanta un poco para que se note que se puede abrir. */
  function asomar() {
    if (quieto() || posicion !== 0 || cuadro || !ultima) return
    irAPagina(0, 1.9)
  }

  /* ---------- Dedo, ratón y teclado ---------- */

  let dedo = null
  nodo.addEventListener('pointerdown', (evento) => {
    if (evento.button || dedo) return
    dedo = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, desde: posicion, pagina: Math.round(posicion), marcas: [], arrastra: false }
  })
  nodo.addEventListener('pointermove', (evento) => {
    if (evento.pointerId !== dedo?.id) return
    const dx = evento.clientX - dedo.x
    if (!dedo.arrastra) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(evento.clientY - dedo.y)) return
      dedo.arrastra = true
      dedo.x = evento.clientX
      dedo.desde = posicion
      nodo.setPointerCapture(dedo.id)
      detener()
      return
    }
    if (quieto()) return
    posicion = limitar(dedo.desde - dx / (ancho * (doble ? 1.7 : 1.1)), dedo.pagina - 1, dedo.pagina + 1)
    dedo.marcas.push([evento.timeStamp, posicion])
    if (dedo.marcas.length > 5) dedo.marcas.shift()
    destino = Math.round(limitar(posicion, 0, ultima))
    pintar()
  })
  const soltar = (evento) => {
    if (evento.pointerId !== dedo?.id) return
    const { arrastra, marcas, pagina, x } = dedo
    dedo = null
    if (!arrastra) {
      if (evento.type === 'pointerup') tocar(evento)
      return
    }
    if (quieto()) return irAPagina(pagina + Math.sign(x - evento.clientX))
    const [t0, p0] = marcas[0] ?? [0, posicion]
    const [t1, p1] = marcas.at(-1) ?? [0, posicion]
    const impulso = t1 > t0 && evento.timeStamp - t1 < 80 ? ((p1 - p0) / (t1 - t0)) * 1000 : 0
    // Basta un gesto corto para pasar, salvo que al soltar el dedo vaya hacia atrás.
    const llevado = posicion + impulso * 0.16 - pagina
    irAPagina(pagina + (Math.abs(llevado) > 0.2 ? Math.sign(llevado) : 0), limitar(impulso, -7, 7))
  }
  nodo.addEventListener('pointerup', soltar)
  nodo.addEventListener('pointercancel', soltar)

  function tocar({ clientX }) {
    const { left, width } = nodo.getBoundingClientRect()
    const lomo = left + width * (doble ? 0.5 : 0.3)
    if (destino === 0) return irAPagina(1)
    irAPagina(destino + (clientX > lomo ? 1 : -1))
  }

  nodo.addEventListener('keydown', (evento) => {
    const pagina = { ArrowLeft: destino - 1, ArrowRight: destino + 1, Home: 0, End: ultima }[evento.key]
    if (pagina === undefined) return
    evento.preventDefault()
    irAPagina(pagina)
  })

  const vigia = new ResizeObserver(() => {
    if (derecha.cara.offsetWidth !== ancho || derecha.cara.offsetHeight !== alto || nodo.parentElement.clientWidth !== hueco || cabenDos() !== doble) {
      hueco = nodo.parentElement.clientWidth
      medir()
    }
  })
  let hueco
  vigia.observe(derecha.cara)

  return {
    nodo,
    asomar,
    pasar: (paso) => irAPagina(destino + paso),
    portada: () => derecha.cara,
    destruir: () => { detener(); vigia.disconnect() },
  }
}
