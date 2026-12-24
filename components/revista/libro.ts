/* Motor del libro, a partir del que mueve los álbumes de /estudio (public/estudio/libro.js).
   Aquí cada página se pinta en un lienzo: así el texto y las fotos se curvan con la hoja
   y se ven igual en reposo y al girar. */

const COLUMNAS = 46
const PAPEL = '#f6ead2'
const RIGIDEZ = 62 // muelle con el que la hoja termina de caer
const FRENO = 15
const MARGEN = 14
const CERCA = 3 // páginas a cada lado que se guardan pintadas

export type Pagina = {
  /** Pinta la página en un lienzo de 360 x 504 unidades. */
  pintar: (pincel: CanvasRenderingContext2D) => void
  /** Lo mismo, para quien usa lector de pantalla. */
  texto: string
}

export type EstadoLibro = { visibles: number[]; avance: number; primera: boolean; final: boolean }

type Opciones = {
  paginas: Pagina[]
  alCambiar: (estado: EstadoLibro) => void
  alPosarse?: () => void
}

type Columna = { i: number; desde: number; hasta: number; cerca: number; angulo: number }

const limitar = (valor: number, min: number, max: number) => Math.max(min, Math.min(max, valor))

export function crearLibro(nodo: HTMLElement, { paginas, alCambiar, alPosarse }: Opciones) {
  const total = paginas.length
  const calma = window.matchMedia('(prefers-reduced-motion: reduce)')
  const medio = window.matchMedia('(min-width: 700px) and (min-aspect-ratio: 1/1)')
  const quieto = () => calma.matches

  const crearCara = (lado: 'izq' | 'der') => {
    const cara = document.createElement('div')
    cara.className = `cara ${lado}`
    nodo.append(cara)
    return { cara, puesta: null as HTMLCanvasElement | null }
  }
  type Lado = ReturnType<typeof crearCara>
  const izquierda = crearCara('izq')
  const derecha = crearCara('der')
  const lienzo = document.createElement('canvas')
  lienzo.className = 'hoja-que-gira'
  nodo.append(lienzo)
  const pincel = lienzo.getContext('2d')!

  let doble = false
  let ancho = 0
  let alto = 0
  let hueco = 0
  let escala = 1 // de la hoja que gira
  let nitidez = 1 // de las páginas en reposo
  let hojas = 0
  let ultima = 0
  let distancia = 0 // de quien mira al libro
  let inclinacion = 0 // de la página izquierda en reposo; 0 es plana
  let apertura = 0 // lo que se aparta el libro al abrirse
  let posicion = 0 // 2.4 es la tercera hoja girada al 40 %
  let destino = 0
  let velocidad = 0
  let cuadro = 0
  let reposo = 0
  let antes = 0
  let visibles: number[] = []
  let ultimoAviso = ''
  const copias = new Map<number, HTMLCanvasElement>()
  const fotos = new WeakMap<HTMLCanvasElement, HTMLImageElement>()

  const frente = (hoja: number) => (doble ? hoja * 2 : hoja)
  const reverso = (hoja: number) => (doble ? hoja * 2 + 1 : hoja)
  const existe = (n: number) => n >= 0 && n < total
  const abiertas = (p: number) => (doble ? [reverso(p - 1), frente(p)] : [frente(p)]).filter(existe)
  const paginaDe = (n: number) => (doble ? Math.ceil(n / 2) : n)

  /* ---------- Medidas ---------- */

  function medir() {
    const actual = visibles[0] ?? 0
    const cambia = doble !== medio.matches || !ancho
    doble = medio.matches
    hojas = doble ? Math.ceil(total / 2) : total
    ultima = doble && total % 2 === 0 ? hojas : hojas - 1
    nodo.classList.toggle('doble', doble)
    ancho = derecha.cara.offsetWidth
    alto = derecha.cara.offsetHeight
    hueco = nodo.parentElement!.clientWidth
    if (!ancho) return
    inclinar()
    nitidez = Math.min(window.devicePixelRatio || 1, 3)
    escala = Math.min(nitidez, 2)
    // La hoja se acerca al girar: el lienzo es más grande que el libro para que quepa.
    lienzo.width = Math.round(ancho * 2.5 * escala)
    lienzo.height = Math.round(alto * 1.4 * escala)
    Object.assign(lienzo.style, {
      width: `${ancho * 2.5}px`,
      height: `${alto * 1.4}px`,
      left: `${(doble ? ancho : 0) - ancho * 1.25}px`,
      top: `${alto * -0.2}px`,
    })
    const viejas = [...copias.values()]
    window.setTimeout(() => viejas.forEach(liberar), 600)
    copias.clear()
    // Un cambio de tamaño no interrumpe la hoja que está girando; pasar a doble página, sí.
    if (cambia) {
      detener()
      posicion = destino = limitar(paginaDe(actual), 0, ultima)
    }
    pintar()
  }

  /** Busca el ángulo con el que la página izquierda ocupa justo el hueco que queda. */
  function inclinar() {
    distancia = ancho * (doble ? 4 : 7)
    inclinacion = 0
    apertura = 0
    const libre = hueco - ancho - MARGEN * 2
    const proyecta = (angulo: number) => (ancho * Math.cos(angulo) * distancia) / (distancia - ancho * Math.sin(angulo))
    if (!doble) {
      let max = 1.45
      const visible = limitar(libre, 0, ancho)
      for (let i = 0; i < 24; i++) {
        const mitad = (inclinacion + max) / 2
        if (proyecta(mitad) > visible) inclinacion = mitad
        else max = mitad
      }
      apertura = Math.max(0, Math.min(proyecta(inclinacion), libre)) / 2
    }
    izquierda.cara.style.transform = doble ? '' : `perspective(${distancia}px) rotateY(${inclinacion}rad)`
    izquierda.cara.style.setProperty('--sombra', String(doble ? 0 : 0.26 * Math.sin(inclinacion)))
  }

  /** Safari solo devuelve la memoria de un lienzo al dejarlo a cero. */
  function liberar(papel: HTMLCanvasElement) {
    const foto = fotos.get(papel)
    if (foto) URL.revokeObjectURL(foto.src)
    papel.remove()
    papel.width = papel.height = 0
  }

  /** Cada página se pinta una sola vez: así girar la hoja cuesta muy poco. */
  function copia(n: number) {
    if (!existe(n)) return null
    const hecha = copias.get(n)
    if (hecha) return hecha
    const papel = document.createElement('canvas')
    papel.width = Math.round(ancho * nitidez)
    papel.height = Math.round(alto * nitidez)
    const lapiz = papel.getContext('2d')!
    lapiz.scale(papel.width / 360, papel.height / 504)
    lapiz.fillStyle = PAPEL
    lapiz.fillRect(0, 0, 360, 504)
    paginas[n].pintar(lapiz)
    copias.set(n, papel)
    papel.toBlob((datos) => {
      if (!datos || copias.get(n) !== papel) return
      const foto = new Image()
      foto.draggable = false
      foto.src = URL.createObjectURL(datos)
      foto.decode().then(() => {
        if (copias.get(n) !== papel) return URL.revokeObjectURL(foto.src)
        fotos.set(papel, foto)
        for (const lado of [izquierda, derecha]) if (lado.puesta === papel) poner(lado, foto)
      }, () => URL.revokeObjectURL(foto.src))
    }, 'image/jpeg', 0.93)
    return papel
  }

  /** Con el libro quieto se adelantan las páginas vecinas y se sueltan las lejanas. */
  function preparar() {
    window.clearTimeout(reposo)
    reposo = window.setTimeout(() => {
      if (cuadro || dedo) return
      const centro = visibles[0] ?? 0
      for (const [n, papel] of copias) {
        if (Math.abs(n - centro) > CERCA + 2) {
          liberar(papel)
          copias.delete(n)
        }
      }
      const falta = [1, 2, 3, -1, -2, -3].map((d) => centro + d).find((n) => existe(n) && !copias.has(n))
      if (falta !== undefined) {
        copia(falta)
        preparar()
      }
    }, 60)
  }

  /* ---------- Dibujo ---------- */

  function sombra(desde: number, hasta: number, fuerza: number) {
    const degradado = pincel.createLinearGradient(desde, 0, hasta, 0)
    degradado.addColorStop(0, `rgba(40, 14, 4, ${fuerza})`)
    degradado.addColorStop(1, 'rgba(40, 14, 4, 0)')
    pincel.fillStyle = degradado
    pincel.fillRect(Math.min(desde, hasta), -alto / 2, Math.abs(hasta - desde), alto)
  }

  function dibujarHoja(hoja: number, giro: number) {
    const tapa = hoja === 0 || (doble && total % 2 === 0 && hoja === hojas - 1)
    const curva = tapa ? 0.08 : 0.55 // las tapas son de cartón; las páginas, de papel
    const caras = [copia(frente(hoja)), copia(reverso(hoja))]
    const paso = ancho / COLUMNAS
    pincel.setTransform(escala, 0, 0, escala, lienzo.width / 2, lienzo.height / 2)
    pincel.clearRect(-ancho * 1.25, -alto * 0.7, ancho * 2.5, alto * 1.4)

    const columnas: Columna[] = []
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

    // La página de frente y la vuelta se pintan por separado: primero la página y encima su sombra.
    pintarCara(columnas.filter(({ desde, hasta }) => hasta >= desde), caras[0], (i, trozo) => i * trozo, 0.4)
    pintarCara(columnas.filter(({ desde, hasta }) => hasta < desde), caras[1], (i, trozo, largo) => largo - (i + 1) * trozo, 0.26)
  }

  function pintarCara(columnas: Columna[], papel: HTMLCanvasElement | null, origen: (i: number, trozo: number, largo: number) => number, fuerza: number) {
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
    const fin = columnas[columnas.length - 1].hasta
    if (Math.abs(fin - inicio) < 1) return
    const degradado = pincel.createLinearGradient(inicio, 0, fin, 0)
    pincel.beginPath()
    for (const { desde, hasta, cerca, angulo } of columnas) {
      const lugar = limitar(((desde + hasta) / 2 - inicio) / (fin - inicio), 0, 1)
      degradado.addColorStop(lugar, `rgba(40, 14, 4, ${Math.max(0, Math.sin(angulo)) * fuerza})`)
      pincel.lineTo(hasta, (-alto * cerca) / 2)
    }
    for (const { desde, cerca } of [...columnas].reverse()) pincel.lineTo(desde, (alto * cerca) / 2)
    pincel.lineTo(inicio, (-alto * columnas[0].cerca) / 2)
    pincel.fillStyle = degradado
    pincel.fill()
  }

  /** Pone la hoja encima de la anterior, que se retira cuando la nueva ya está a la vista. */
  function poner({ cara }: Lado, hoja: HTMLElement) {
    if (cara.lastElementChild === hoja) return
    const viejas = [...cara.children].filter((otra) => otra !== hoja)
    cara.append(hoja)
    window.setTimeout(() => { if (cara.lastElementChild === hoja) viejas.forEach((vieja) => vieja.remove()) }, 90)
  }

  /* Lo que se ve en reposo es una imagen, no un lienzo: Safari no siempre presenta un lienzo que se pintó
     antes de ponerlo en la página, y la hoja salía en blanco. El lienzo solo cubre mientras la imagen llega. */
  function mostrar(lado: Lado, n: number) {
    const papel = copia(n)
    lado.cara.classList.toggle('vacia', !papel)
    if (!papel || lado.puesta === papel) return
    lado.puesta = papel
    poner(lado, fotos.get(papel) ?? papel)
  }

  function pintar() {
    if (!ancho) return
    const p = limitar(posicion, 0, ultima)
    const hoja = Math.min(Math.floor(p + 1e-4), ultima)
    const giro = Math.max(0, p - hoja)
    const girando = giro > 1e-3
    if (girando) dibujarHoja(hoja, giro)
    mostrar(izquierda, reverso(hoja - 1))
    mostrar(derecha, frente(girando ? hoja + 1 : hoja))
    lienzo.style.opacity = girando ? '1' : '0'

    // El taco de hojas pasa de un lado al otro conforme se lee.
    const leido = ultima ? p / ultima : 0
    izquierda.cara.style.setProperty('--taco', String(0.25 + 0.75 * leido))
    derecha.cara.style.setProperty('--taco', String(0.25 + 0.75 * (1 - leido)))

    // Cerrado, el libro está centrado; al abrirse deja sitio a la otra página.
    let mover = (posicion - p) * ancho * -0.12 + apertura * Math.min(1, p)
    if (doble) {
      if (p < 1) mover -= (ancho / 2) * (1 - p)
      if (ultima === hojas && p > hojas - 1) mover += (ancho / 2) * (p - hojas + 1)
    }
    nodo.style.transform = `translate3d(${mover}px, 0, 0)`
    avisar(p)
  }

  function avisar(p: number) {
    visibles = abiertas(Math.round(p))
    const estado = { visibles, avance: ultima ? p / ultima : 0, primera: destino <= 0, final: destino >= ultima }
    const aviso = `${visibles.join()}|${estado.primera}|${estado.final}`
    if (aviso === ultimoAviso) return
    ultimoAviso = aviso
    alCambiar(estado)
  }

  /* ---------- Movimiento ---------- */

  function detener() {
    cancelAnimationFrame(cuadro)
    cuadro = 0
    velocidad = 0
  }

  function posar() {
    pintar()
    preparar()
  }

  function avanzar(ahora: number) {
    const dt = limitar((ahora - antes) / 1000, 0.004, 0.032)
    antes = ahora
    const previa = posicion
    velocidad += ((destino - posicion) * RIGIDEZ - velocidad * FRENO) * dt
    posicion += velocidad * dt
    const llega = Math.abs(destino - posicion) < 0.0025 || (previa - destino) * (posicion - destino) < 0
    if (llega) {
      posicion = destino
      velocidad = 0
      cuadro = 0
      alPosarse?.()
      return posar()
    }
    pintar()
    cuadro = requestAnimationFrame(avanzar)
  }

  function irAPagina(pagina: number, impulso = 0) {
    destino = limitar(pagina, 0, ultima)
    if (quieto()) {
      posicion = destino
      return posar()
    }
    velocidad = impulso || velocidad
    avisar(limitar(posicion, 0, ultima))
    if (cuadro) return
    antes = performance.now()
    cuadro = requestAnimationFrame(avanzar)
  }

  /** La tapa se levanta un poco para que se note que se puede abrir. */
  function asomar() {
    if (quieto() || posicion !== 0 || cuadro || dedo || !ultima) return
    irAPagina(0, 1.9)
  }

  /* ---------- Dedo, ratón y teclado ---------- */

  type Dedo = { id: number; x: number; y: number; desde: number; pagina: number; marcas: [number, number][]; arrastra: boolean; encima: boolean }
  let dedo: Dedo | null = null
  // El gesto vale en toda la mesa, no solo encima del papel; el toque suelto, solo en el libro.
  const mesa = nodo.parentElement!

  const alPulsar = (evento: PointerEvent) => {
    if (evento.button || dedo) return
    dedo = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, desde: posicion, pagina: Math.round(posicion), marcas: [], arrastra: false, encima: nodo.contains(evento.target as Node) }
  }
  const alMover = (evento: PointerEvent) => {
    if (!dedo || evento.pointerId !== dedo.id) return
    const dx = evento.clientX - dedo.x
    if (!dedo.arrastra) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(evento.clientY - dedo.y)) return
      dedo.arrastra = true
      dedo.x = evento.clientX
      dedo.desde = posicion
      mesa.setPointerCapture(dedo.id)
      detener()
      return
    }
    if (quieto()) return
    posicion = limitar(dedo.desde - dx / (ancho * (doble ? 1.7 : 1.1)), dedo.pagina - 1, dedo.pagina + 1)
    dedo.marcas.push([evento.timeStamp, posicion])
    if (dedo.marcas.length > 5) dedo.marcas.shift()
    destino = Math.round(limitar(posicion, 0, ultima))
    pintar()
  }
  const alSoltar = (evento: PointerEvent) => {
    if (!dedo || evento.pointerId !== dedo.id) return
    const { arrastra, marcas, pagina, x, encima } = dedo
    dedo = null
    if (!arrastra) {
      if (encima && evento.type === 'pointerup') tocar(evento.clientX)
      return
    }
    if (quieto()) return irAPagina(pagina + Math.sign(x - evento.clientX))
    const [t0, p0] = marcas[0] ?? [0, posicion]
    const [t1, p1] = marcas[marcas.length - 1] ?? [0, posicion]
    const impulso = t1 > t0 && evento.timeStamp - t1 < 80 ? ((p1 - p0) / (t1 - t0)) * 1000 : 0
    // Basta un gesto corto para pasar, salvo que al soltar el dedo vaya hacia atrás.
    const llevado = posicion + impulso * 0.16 - pagina
    irAPagina(pagina + (Math.abs(llevado) > 0.2 ? Math.sign(llevado) : 0), limitar(impulso, -7, 7))
  }
  function tocar(clientX: number) {
    const { left, width } = nodo.getBoundingClientRect()
    const lomo = left + width * (doble ? 0.5 : 0.3)
    if (destino === 0) return irAPagina(1)
    irAPagina(destino + (clientX > lomo ? 1 : -1))
  }
  mesa.addEventListener('pointerdown', alPulsar)
  mesa.addEventListener('pointermove', alMover)
  mesa.addEventListener('pointerup', alSoltar)
  mesa.addEventListener('pointercancel', alSoltar)

  const vigia = new ResizeObserver(() => {
    if (derecha.cara.offsetWidth !== ancho || derecha.cara.offsetHeight !== alto || nodo.parentElement?.clientWidth !== hueco || medio.matches !== doble) medir()
  })
  vigia.observe(nodo.parentElement!)
  vigia.observe(derecha.cara)
  medir()
  preparar()

  return {
    asomar,
    pasar: (paso: number) => irAPagina(destino + paso),
    irAlFinal: () => irAPagina(ultima),
    irAlPrincipio: () => irAPagina(0),
    /** Repinta una página cuya foto acaba de llegar. */
    refrescar: (n: number) => {
      const vieja = copias.get(n)
      if (!vieja) return
      copias.delete(n)
      pintar()
      window.setTimeout(() => liberar(vieja), 600)
    },
    destruir: () => {
      detener()
      window.clearTimeout(reposo)
      vigia.disconnect()
      mesa.removeEventListener('pointerdown', alPulsar)
      mesa.removeEventListener('pointermove', alMover)
      mesa.removeEventListener('pointerup', alSoltar)
      mesa.removeEventListener('pointercancel', alSoltar)
      copias.forEach(liberar)
      copias.clear()
      nodo.replaceChildren()
    },
  }
}

export type Libro = ReturnType<typeof crearLibro>
