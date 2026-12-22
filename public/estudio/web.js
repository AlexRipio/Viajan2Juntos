import { el, icono } from './dom.js'

const TRAZO = {
  volver: 'M15 4 7 12l8 8',
  micro: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
}
const RENOVAR = 20 * 60 * 1000

/** Texto en una línea; si no cabe, se corta por una palabra. */
function limpio(texto, max) {
  const linea = (texto ?? '').replace(/\s+/g, ' ').trim()
  return linea.length > max ? `${linea.slice(0, max).replace(/\s\S*$/, '')}…` : linea
}

/** Nombre corto de una página: el título sin la coletilla de la web. */
const nombrePagina = (doc, ruta) => (ruta === '/' ? 'Inicio' : limpio(doc.title.split(/\s[|·–—]\s|:\s/)[0], 40) || ruta)

const COSAS = 'a, button, h1, h2, h3, h4, p, li, img, video, figure, label'
const nombrar = (nodo) => limpio(nodo?.getAttribute('alt') || nodo?.getAttribute('aria-label') || nodo?.innerText, 45)

/** Qué hay donde se ha tocado, dicho con las palabras de la propia página. */
function describir(nodo) {
  const zona = nodo.closest('section, article, header, footer, nav')
  return nombrar(nodo.closest(COSAS)) || nombrar(zona?.querySelector('h1, h2, h3')) || nombrar(zona) || 'esta zona'
}

/**
 * La web nueva dentro de la zona privada. Se navega con normalidad; al comentar,
 * el primer toque señala un punto en vez de abrir enlaces.
 */
export function crearWeb({ pase, comentar, volver, firma, logo, quieto, anunciar }) {
  let senalando = false
  let destino // sitio que hay que enseñar cuando termine de cargar
  let reloj
  let renovar

  const pagina = el('b', { class: 'web-pagina' })
  const marco = el('iframe', { class: 'web-marco', title: 'La web nueva' })
  const hueco = el('div', { class: 'web-hueco' }, marco)
  const guia = el('p', { class: 'web-guia', role: 'status' })
  const barra = el('div', { class: 'web-barra' })
  const tamanos = el('nav', { class: 'vistas web-tamanos', 'aria-label': 'Tamaño' }, ...[['', 'ORDENADOR'], ['movil', 'MÓVIL']].map(([tamano, nombre]) =>
    el('button', {
      type: 'button', 'aria-pressed': String(!tamano),
      onclick: ({ currentTarget }) => {
        desclavar()
        hueco.dataset.tamano = tamano
        for (const boton of tamanos.children) boton.setAttribute('aria-pressed', String(boton === currentTarget))
      },
    }, nombre)))

  const nodo = el('article', { class: 'web' },
    el('header', { class: 'encabezado' },
      el('button', { class: 'flecha', type: 'button', 'aria-label': 'Volver a los álbumes', onclick: volver }, icono(TRAZO.volver)),
      el('div', { class: 'rotulo' }, el('h1', {}, 'WEB NUEVA'), el('p', { class: 'web-donde' }, firma(), pagina)),
      tamanos,
      el('button', { id: 'abrir-panel', class: 'boton', type: 'button' }),
      logo()),
    hueco, el('div', { class: 'web-pie' }, guia, barra))

  const ventana = () => marco.contentWindow
  const documento = () => { try { return marco.contentDocument } catch { return null } }

  function lugar(punto) {
    const doc = documento()
    const { innerWidth } = ventana()
    const ruta = ventana().location.pathname + ventana().location.search
    return { ruta, titulo: nombrePagina(doc, ventana().location.pathname), trozo: '', x: 0, y: 0, ancho: innerWidth, ...punto }
  }

  /** Marca el punto dentro de la página, para que se mueva con ella. */
  function clavar({ x, y }) {
    const doc = documento()
    doc.getElementById('v2j-chincheta')?.remove()
    const raiz = doc.documentElement
    const chincheta = doc.createElement('div')
    chincheta.id = 'v2j-chincheta'
    Object.assign(chincheta.style, {
      position: 'absolute', zIndex: '2147483647', left: `${x * raiz.clientWidth - 15}px`, top: `${y * raiz.scrollHeight - 15}px`,
      width: '30px', height: '30px', boxSizing: 'border-box', border: '4px solid #3a1a0e', borderRadius: '50%', background: '#f0b445',
      boxShadow: '0 0 0 4px #f6e9d2', pointerEvents: 'none',
    })
    raiz.append(chincheta)
    if (!quieto()) chincheta.animate([{ transform: 'scale(1.9)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.23, 1, .32, 1)' })
  }
  const desclavar = () => documento()?.getElementById('v2j-chincheta')?.remove()

  function pintarBarra() {
    nodo.toggleAttribute('data-senalando', senalando)
    guia.textContent = senalando ? 'Toca lo que quieras comentar' : ''
    barra.replaceChildren(...(senalando ? [
      el('button', { class: 'boton', type: 'button', onclick: () => { senalar(false) } }, 'CANCELAR'),
      el('button', { class: 'boton lleno', type: 'button', onclick: () => { senalar(false); comentar(lugar()) } }, 'TODA LA PÁGINA'),
    ] : [el('button', { class: 'boton lleno', type: 'button', onclick: () => senalar(true) }, icono(TRAZO.micro), 'COMENTAR')]))
  }

  function senalar(si) {
    senalando = si
    desclavar()
    documento()?.documentElement.style.setProperty('cursor', si ? 'crosshair' : '')
    pintarBarra()
    barra.lastElementChild.focus({ preventScroll: true })
  }

  function alTocar(evento) {
    const enlace = evento.target.closest?.('a[href]')
    if (!senalando) {
      // Lo de fuera no cabe en un marco: se abre aparte.
      if (enlace && enlace.host !== location.host) { enlace.target = '_blank'; enlace.rel = 'noopener' }
      return
    }
    evento.preventDefault()
    evento.stopPropagation()
    const raiz = documento().documentElement
    const punto = {
      x: evento.clientX / raiz.clientWidth, y: (evento.clientY + ventana().scrollY) / raiz.scrollHeight, trozo: describir(evento.target),
    }
    senalar(false)
    clavar(punto)
    comentar(lugar(punto))
  }

  function mirarPagina() {
    const doc = documento()
    if (!doc?.body) return
    const nombre = nombrePagina(doc, ventana().location.pathname)
    if (pagina.textContent !== nombre) pagina.textContent = nombre
  }

  /** Lleva la página al punto de un comentario. */
  function ensenar({ x, y, trozo }) {
    if (!trozo) return
    const raiz = documento().documentElement
    // La página puede medir otra cosa que cuando se comentó: manda el elemento, si sigue ahí.
    const altura = (nodo) => { const { top, height } = nodo.getBoundingClientRect(); return (top + ventana().scrollY + height / 2) / raiz.scrollHeight }
    const [mismo] = [...documento().querySelectorAll(COSAS)].filter((nodo) => nodo.getClientRects().length && nombrar(nodo) === trozo)
      .map(altura).sort((a, b) => Math.abs(a - y) - Math.abs(b - y))
    const alto = mismo ?? y
    ventana().scrollTo({ top: alto * raiz.scrollHeight - ventana().innerHeight / 2, behavior: 'instant' })
    clavar({ x, y: alto })
  }

  marco.addEventListener('load', () => {
    const doc = documento()
    if (!doc || ventana().location.href === 'about:blank') return
    hueco.classList.remove('cargando')
    doc.addEventListener('click', alTocar, true)
    if (senalando) senalar(false)
    mirarPagina()
    if (destino) {
      const este = destino
      destino = undefined
      setTimeout(() => { if (nodo.isConnected) ensenar(este) }, 700)
    }
  })

  async function abrir() {
    hueco.classList.add('cargando')
    hueco.querySelector('.web-fallo')?.remove()
    try {
      await pase()
    } catch {
      hueco.classList.remove('cargando')
      hueco.append(el('div', { class: 'web-fallo', role: 'alert' }, el('p', {}, 'La web nueva no se puede ver ahora mismo.'),
        el('button', { class: 'boton', type: 'button', onclick: abrir }, 'REINTENTAR')))
      return
    }
    if (nodo.isConnected) marco.src = destino?.ruta ?? '/'
  }

  pintarBarra()
  return {
    nodo,
    abrir() {
      abrir()
      reloj = setInterval(mirarPagina, 500)
      renovar = setInterval(() => pase().catch(() => {}), RENOVAR)
    },
    cerrar() { clearInterval(reloj); clearInterval(renovar) },
    /** Al volver al móvil después de un rato el pase puede haber caducado. */
    refrescar: () => pase().catch(() => {}),
    desclavar,
    irA(sitio) {
      anunciar(`Página: ${sitio.titulo}`)
      if (ventana().location.pathname + ventana().location.search === sitio.ruta) return ensenar(sitio)
      destino = sitio
      hueco.classList.add('cargando')
      marco.src = sitio.ruta
    },
  }
}
