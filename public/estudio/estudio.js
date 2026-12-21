const $ = (id) => document.getElementById(id)
const vista = $('vista')
const hoja = $('hoja')
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)')

const PESTANAS = [
  { estado: 'pendiente', nombre: 'POR REVISAR', vacio: '¡TODO VISTO!' },
  { estado: 'cambios', nombre: 'CON CAMBIOS', vacio: 'NINGÚN CAMBIO' },
  { estado: 'aprobada', nombre: 'APROBADAS', vacio: 'NINGUNA TODAVÍA' },
]
const FLECHA = { izquierda: 'M15 4 7 12l8 8', derecha: 'M9 4l8 8-8 8' }

let piezas = []
let pestana = 'pendiente'
let lamina = 0
let ocupado = false
let vigia

/** Crea un elemento. El texto siempre entra como texto, nunca como HTML. */
function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta)
  for (const [clave, valor] of Object.entries(atributos)) {
    if (clave.startsWith('on')) nodo.addEventListener(clave.slice(2), valor)
    else if (valor === true) nodo.setAttribute(clave, '')
    else if (valor !== false && valor != null) nodo.setAttribute(clave, valor)
  }
  nodo.append(...hijos.filter((hijo) => hijo != null && hijo !== false))
  return nodo
}

const plantilla = (id) => $(id).content.firstElementChild.cloneNode(true)

function flecha(trazo) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const linea = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  linea.setAttribute('d', trazo)
  svg.append(linea)
  return svg
}

const imagen = (pieza, n) => `/estudio/lamina/${pieza.id}/${pieza.version}/${n}`
const deEstado = (estado) => piezas.filter((pieza) => pieza.decision.estado === estado)
const abierta = () => piezas.find((pieza) => pieza.id === location.hash.slice(1))
const anunciar = (texto) => { $('estado').textContent = texto }

async function pedir(ruta, opciones) {
  const respuesta = await fetch(ruta, { cache: 'no-store', ...opciones })
  if (respuesta.status === 401) location.reload()
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) throw Object.assign(new Error(datos.error), { estado: respuesta.status })
  return datos
}

const cargar = async () => { piezas = (await pedir('/estudio/piezas')).piezas }

/* ---------- Lista ---------- */

function titular(texto) {
  const palabras = texto.split(' ').flatMap((palabra) => [
    el('span', { class: 'palabra' }, ...[...palabra].map((letra) => el('i', {}, letra))), ' ',
  ])
  return el('h1', { class: 'titular', 'aria-label': texto }, el('span', { 'aria-hidden': 'true' }, ...palabras))
}

function carta(pieza) {
  const portada = el('img', { src: imagen(pieza, 1), alt: '', width: 1080, height: 1350 })
  const boton = el('button', { class: 'carta', type: 'button', onclick: () => ir(pieza.id, portada) },
    portada, el('h2', {}, pieza.titulo), pieza.subtitulo)
  return el('li', {}, boton)
}

function contenidoPestana() {
  const lista = deEstado(pestana)
  if (lista.length) return el('ul', { class: 'cartas' }, ...lista.map(carta))
  const { vacio } = PESTANAS.find((p) => p.estado === pestana)
  return el('div', { class: 'vacio' }, plantilla('t-barca'), el('h2', {}, vacio))
}

function pintarLista() {
  const botones = PESTANAS.map(({ estado, nombre }) => {
    const total = deEstado(estado).length
    return el('button', {
      type: 'button',
      'aria-pressed': String(estado === pestana),
      onclick: (evento) => {
        if (estado === pestana) return
        pestana = estado
        for (const boton of evento.currentTarget.parentNode.children) {
          boton.setAttribute('aria-pressed', String(boton === evento.currentTarget))
        }
        vista.lastElementChild.replaceWith(contenidoPestana())
      },
    }, total ? `${nombre} ${total}` : nombre)
  })
  vista.replaceChildren(titular('LO QUE VIENE'), el('nav', { class: 'pestanas', 'aria-label': 'Estado' }, ...botones), contenidoPestana())
}

/* ---------- Pieza ---------- */

function irALamina(n) {
  const destino = vista.querySelectorAll('.lamina')[n]
  destino?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: sinMovimiento.matches ? 'auto' : 'smooth' })
}

function carrusel(pieza) {
  const total = pieza.laminas.length
  const contador = el('output', { 'aria-live': 'polite' })
  const anterior = el('button', { class: 'flecha', type: 'button', 'aria-label': 'Anterior', onclick: () => irALamina(lamina - 1) }, flecha(FLECHA.izquierda))
  const siguiente = el('button', { class: 'flecha', type: 'button', 'aria-label': 'Siguiente', onclick: () => irALamina(lamina + 1) }, flecha(FLECHA.derecha))
  const situar = (n) => {
    lamina = n
    contador.textContent = `${n + 1} de ${total}`
    anterior.disabled = n === 0
    siguiente.disabled = n === total - 1
  }

  const laminas = pieza.laminas.map(({ alt }, i) => {
    const foto = el('img', { alt: alt || `Diapositiva ${i + 1}`, width: 1080, height: 1350, draggable: 'false' })
    foto.addEventListener('load', () => { foto.dataset.lista = '' }, { once: true })
    foto.src = imagen(pieza, i + 1)
    if (foto.complete) foto.dataset.lista = ''
    return el('div', { class: 'lamina', 'data-n': i }, foto)
  })
  const tira = el('div', {
    class: 'tira', tabindex: 0, role: 'group', 'aria-label': 'Diapositivas',
    onkeydown: (evento) => {
      const paso = { ArrowLeft: -1, ArrowRight: 1 }[evento.key]
      if (!paso) return
      evento.preventDefault()
      irALamina(Math.max(0, Math.min(total - 1, lamina + paso)))
    },
  }, ...laminas)

  vigia?.disconnect()
  vigia = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) if (entrada.isIntersecting) situar(Number(entrada.target.dataset.n))
  }, { root: tira, rootMargin: '0px -49% 0px -49%' })
  laminas.forEach((nodo) => vigia.observe(nodo))
  situar(0)
  return [el('div', { class: 'escena' }, tira), el('div', { class: 'paso' }, anterior, contador, siguiente)]
}

function barra(pieza, nuevo) {
  const { estado } = pieza.decision
  const fila = el('div', { class: nuevo ? 'fila aparece' : 'fila' })
  if (estado === 'pendiente') {
    fila.append(
      el('button', { class: 'boton', type: 'button', onclick: () => abrirHoja(pieza) }, 'PEDIR CAMBIOS'),
      el('button', { class: 'boton lleno', type: 'button', onclick: () => decidir(pieza, { estado: 'aprobada' }) }, 'APROBAR'),
    )
  } else {
    const siguiente = deEstado('pendiente')[0]
    fila.append(
      el('p', { class: 'hecho' }, el('b', {}, estado === 'aprobada' ? 'APROBADA' : 'CAMBIOS PEDIDOS'),
        el('button', { class: 'enlace', type: 'button', onclick: () => decidir(pieza, { estado: 'pendiente' }) }, 'deshacer')),
      el('button', { class: 'boton lleno', type: 'button', onclick: () => ir(siguiente?.id ?? '') }, siguiente ? 'SIGUIENTE' : 'VOLVER'),
    )
  }
  return el('div', { class: 'barra' }, plantilla('t-ola'), el('p', { class: 'aviso', role: 'alert' }), fila)
}

function notaPegada({ nota, lamina: n }, nuevo) {
  return el('div', { class: nuevo ? 'nota nuevo' : 'nota' }, el('b', {}, n ? `DIAPOSITIVA ${n}` : 'EN GENERAL'), nota)
}

function pintarPieza(pieza) {
  const [escena, paso] = carrusel(pieza)
  vista.replaceChildren(el('article', { class: 'pieza' },
    el('button', { class: 'enlace volver', type: 'button', onclick: () => ir('') }, flecha(FLECHA.izquierda), 'todas'),
    el('h1', {}, pieza.titulo),
    el('p', { class: 'sub' }, pieza.subtitulo),
    escena, paso,
    el('div', { id: 'pegado' }),
    pieza.datos.length > 0 && el('ul', { class: 'sellos' }, ...pieza.datos.map(({ valor, nota }) => el('li', {}, el('b', {}, valor), nota))),
    el('section', { class: 'texto' }, plantilla('t-ola'), el('h2', {}, 'EL TEXTO'), el('p', {}, pieza.texto),
      pieza.etiquetas && el('p', { class: 'etiquetas' }, pieza.etiquetas)),
    el('div', { id: 'decision' }),
  ))
  pintarDecision(pieza, false)
}

/** Repinta solo lo que cambia al decidir, para no perder la diapositiva en la que se estaba. */
function pintarDecision(pieza, nuevo) {
  const { estado } = pieza.decision
  const escena = vista.querySelector('.escena')
  escena.querySelector('.tampon')?.remove()
  escena.classList.toggle('golpe', nuevo && estado === 'aprobada')
  if (estado === 'aprobada') escena.append(el('div', { class: nuevo ? 'tampon nuevo' : 'tampon', 'aria-hidden': 'true' }, 'APROBADA'))
  $('pegado').replaceChildren(...(estado === 'cambios' ? [notaPegada(pieza.decision, nuevo)] : []))
  $('decision').replaceChildren(barra(pieza, nuevo))
  if (nuevo && estado === 'aprobada') zarpar()
}

/** La barca cruza la pantalla al aprobar. */
function zarpar() {
  if (sinMovimiento.matches) return
  const barca = el('div', { class: 'travesia', 'aria-hidden': 'true' }, plantilla('t-barca'))
  vista.querySelector('.barra').prepend(barca)
  barca.animate(
    [{ transform: 'translateX(-160px)' }, { transform: `translateX(${innerWidth + 20}px)` }],
    { duration: 2400, delay: 220, fill: 'backwards', easing: 'cubic-bezier(.77, 0, .175, 1)' },
  ).finished.then(() => barca.remove(), () => barca.remove())
}

async function decidir(pieza, decision) {
  if (ocupado) return false
  ocupado = true
  const aviso = hoja.open ? $('hoja-aviso') : vista.querySelector('.barra .aviso')
  aviso.textContent = ''
  try {
    const datos = await pedir(`/estudio/piezas/${pieza.id}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...decision, version: pieza.version }),
    })
    pieza.decision = datos.decision
    if (hoja.open) hoja.close()
    if (abierta() === pieza) pintarDecision(pieza, true)
    anunciar({ aprobada: 'Aprobada', cambios: 'Cambios enviados', pendiente: 'Vuelve a estar por revisar' }[decision.estado])
    // El botón pulsado ya no existe: el foco pasa a la nueva acción principal.
    vista.querySelector('.barra .lleno')?.focus({ preventScroll: true })
    return true
  } catch (error) {
    if (error.estado === 409) {
      if (hoja.open) hoja.close()
      await cargar().then(pintar, () => {})
      const nuevoAviso = vista.querySelector('.barra .aviso')
      if (nuevoAviso) nuevoAviso.textContent = 'Hay una versión nueva. Échale un vistazo antes de decidir.'
    } else {
      aviso.textContent = 'No se ha guardado. Prueba otra vez.'
    }
    return false
  } finally {
    ocupado = false
  }
}

/* ---------- Hoja de cambios ---------- */

function abrirHoja(pieza) {
  const opcion = (valor, texto) => el('label', {},
    el('input', { type: 'radio', name: 'donde', value: valor, checked: valor === lamina + 1 }), el('span', {}, texto))
  $('donde').replaceChildren(...pieza.laminas.map((_, i) => opcion(i + 1, String(i + 1))), opcion(0, 'en general'))
  $('hoja-aviso').textContent = ''
  hoja.showModal()
  $('nota').focus()
}

$('cancelar').addEventListener('click', () => hoja.close())
hoja.addEventListener('click', (evento) => { if (evento.target === hoja && evento.clientY < hoja.getBoundingClientRect().top) hoja.close() })
$('cambios').addEventListener('submit', async (evento) => {
  evento.preventDefault()
  const nota = $('nota').value.trim()
  if (!nota) {
    $('hoja-aviso').textContent = 'Escribe qué cambiarías.'
    $('nota').focus()
    return
  }
  const donde = Number(new FormData(evento.currentTarget).get('donde'))
  if (await decidir(abierta(), { estado: 'cambios', nota, lamina: donde })) $('nota').value = ''
})

/* ---------- Navegación ---------- */

function pintar() {
  const pieza = abierta()
  if (pieza) pintarPieza(pieza)
  else pintarLista()
}

/** Con origen, la portada tocada crece hasta convertirse en la primera diapositiva. */
function ir(id, origen) {
  const cambiar = () => {
    history.pushState(null, '', id ? `#${id}` : location.pathname)
    pintar()
    scrollTo({ top: 0, behavior: 'instant' })
    vista.focus({ preventScroll: true })
  }
  if (!document.startViewTransition || sinMovimiento.matches) return cambiar()
  if (origen) origen.style.viewTransitionName = 'portada'
  let destino
  const transicion = document.startViewTransition(() => {
    cambiar()
    destino = origen && vista.querySelector('.lamina img')
    if (destino) destino.style.viewTransitionName = 'portada'
  })
  const limpiar = () => { if (destino) destino.style.viewTransitionName = '' }
  transicion.ready.catch(() => {}) // si el móvil gira a mitad, el cambio se hace igual, sin animación
  transicion.finished.then(limpiar, limpiar)
}

addEventListener('popstate', () => { if (hoja.open) hoja.close(); pintar() })

/** Al volver a la pestaña del móvil, recoge lo que haya cambiado sin molestar. */
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || hoja.open || ocupado) return
  const antes = JSON.stringify(piezas)
  try {
    await cargar()
    if (JSON.stringify(piezas) !== antes) pintar()
  } catch { /* se conserva lo que ya había en pantalla */ }
})

try {
  await cargar()
  const pendientes = deEstado('pendiente')
  if (!location.hash && pendientes.length === 1) history.replaceState(null, '', `#${pendientes[0].id}`)
  pintar()
} catch {
  vista.replaceChildren(el('p', { class: 'aviso', role: 'alert' }, 'No se han podido cargar las publicaciones. Prueba otra vez.'),
    el('button', { class: 'boton', type: 'button', onclick: () => location.reload() }, 'REINTENTAR'))
}
