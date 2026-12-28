import { crearArrastre } from './arrastre.js'
import { el, icono } from './dom.js'
import { chapa, leToca, TIPOS, tipoDe, tiposDe, tocaEl } from './tipos.js'

/**
 * Calendario de publicaciones. Solo planifica: no publica nada en TikTok.
 * Las piezas se llevan de un día a otro arrastrándolas o tocando la pieza y luego el día.
 */

export const MAX_POR_DIA = 3
const HORAS = ['20:00', '14:00', '21:00', '13:00', '19:00', '22:00']
const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE']
const PRIMER_MES = '2026-12'
/** Fechas que conviene tener en cuenta. */
const SENALADAS = {
  '2026-12-24': 'Nochebuena', '2026-12-25': 'Navidad', '2026-12-31': 'Nochevieja', '2027-01-01': 'Año Nuevo', '2027-01-06': 'Reyes',
  '2027-01-07': 'Empiezan las búsquedas de escapadas y Semana Santa', '2027-02-09': 'Martes de Carnaval', '2027-02-14': 'San Valentín, escapadas en pareja',
  '2027-03-01': 'Último mes para reservar Semana Santa', '2027-03-19': 'San José', '2027-03-25': 'Jueves Santo', '2027-03-26': 'Viernes Santo',
}
const TRAZO = {
  izquierda: 'M15 4 7 12l8 8', derecha: 'M9 4l8 8-8 8', si: 'M4 13l5.5 5.5L20 6.5',
  pendiente: 'M8 9a4 4 0 1 1 5.5 3.7c-1 .4-1.5 1-1.5 2.3M12 19.5v.1',
  cambios: 'M12 4v10M12 19.5v.1',
  nota: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
}

const hoy = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' })
const ahora = () => new Date().toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' })
const aFecha = (texto) => new Date(`${texto}T12:00:00Z`)
const aTexto = (fecha) => fecha.toISOString().slice(0, 10)
const sumarMes = (mes, paso) => {
  const [a, m] = mes.split('-').map(Number)
  return aTexto(new Date(Date.UTC(a, m - 1 + paso, 1, 12))).slice(0, 7)
}
const largo = (fecha) => aFecha(fecha).toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
const corto = (fecha) => aFecha(fecha).toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'short', day: 'numeric' }).replace(',', '').toUpperCase()
export const breve = (fecha) => aFecha(fecha).toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
const porHora = (a, b) => a.plan.hora.localeCompare(b.plan.hora)

const diaMes = (fecha) => `${fecha.slice(8)}/${fecha.slice(5, 7)}`
/** Es la versión corregida de algo que ya salió en TikTok. */
export const deLaAnterior = ({ anterior }) => anterior && `la anterior salió el ${diaMes(anterior)}`
export const cuando = ({ fecha, hora }) => `${diaMes(fecha)} a las ${hora}`

/**
 * `datos()` devuelve { piezas, dias }. `guardarPlan(pieza, plan)` y `guardarDia(fecha, listo)`
 * devuelven una promesa que falla con el texto que hay que enseñar.
 */
export function crearCalendario({ barca, datos, imagen, dialogo, abrir, guardarPlan, guardarDia, alPoner, conTransicion, quieto, anunciar }) {
  const nodo = el('article', { class: 'calendario' })
  let mes = hoy().slice(0, 7) < PRIMER_MES ? PRIMER_MES : hoy().slice(0, 7)
  let elegida = null
  let solo = null // la letra de la leyenda que se ha tocado: el cajón enseña solo esas
  let aviso = ''
  let fallo = ''
  let ultimo = null // { id, plan } de antes del último cambio, para deshacerlo
  let cola = Promise.resolve()

  const pieza = (id) => datos().piezas.find((una) => una.id === id)
  const delDia = (fecha) => datos().piezas.filter(({ plan }) => plan?.fecha === fecha).sort(porHora)
  const orden = { aprobada: 0, pendiente: 1, cambios: 2 }
  const sinFecha = () => datos().piezas.filter(({ plan }) => !plan).sort((a, b) => orden[a.decision.estado] - orden[b.decision.estado])
  const conTipo = (una) => `${una.titulo}, ${TIPOS[tipoDe(una)].nombre.toLowerCase()}`

  function estadoDe({ decision, plan }) {
    if (plan?.programada) return plan.fecha < hoy() ? 'Publicada' : 'Programada en TikTok'
    return { aprobada: 'Aprobada', cambios: 'Con cambios pedidos', pendiente: 'Falta el visto bueno' }[decision.estado]
  }

  /* ---------- Pintar ---------- */

  function mini(una, etiqueta = 'span', atributos = {}) {
    const { estado } = una.decision
    const marca = una.plan?.programada ? 'nota' : estado === 'aprobada' ? 'si' : estado
    return el(etiqueta, { class: `mini ${estado}${una.id === elegida ? ' elegida' : ''}`, 'data-pieza': una.id, 'data-tipo': tipoDe(una), ...atributos },
      el('img', { src: imagen(una, 1), alt: '', draggable: 'false', decoding: 'sync' }), chapa(tipoDe(una)), el('span', { class: `marca ${marca}` }, icono(TRAZO[marca])))
  }

  function celda(fecha) {
    const suyas = delDia(fecha)
    const pasado = fecha < hoy()
    const listo = fecha in datos().dias
    const toca = !pasado && tocaEl(fecha)
    const clases = ['dia', fecha === hoy() && 'hoy', pasado && 'pasado', listo && 'listo', suyas.length > 1 && 'varias', !pasado && suyas.length < MAX_POR_DIA && 'cabe']
    const voz = [largo(fecha), SENALADAS[fecha], toca && `Toca ${toca}, ${TIPOS[toca].nombre.toLowerCase()}`, suyas.length ? suyas.map((una) => `${conTipo(una)}, a las ${una.plan.hora}`).join(', ') : 'sin publicaciones', listo && 'día listo']
    return el('button', { type: 'button', class: clases.filter(Boolean).join(' '), 'data-fecha': fecha, 'data-toca': toca, 'aria-label': voz.filter(Boolean).join('. '), onclick: () => tocarDia(fecha) },
      el('span', { class: 'numero' }, String(Number(fecha.slice(8)))),
      SENALADAS[fecha] && el('span', { class: 'senal' }, el('span', {}, SENALADAS[fecha])),
      toca && el('span', { class: 'toca' }, toca),
      el('span', { class: 'pila' }, ...suyas.map((una) => mini(una))),
      suyas.length > 1 && el('span', { class: 'cuantas' }, String(suyas.length)))
  }

  function hojaDelMes() {
    const primero = aFecha(`${mes}-01`)
    const huecos = (primero.getUTCDay() + 6) % 7
    const total = new Date(Date.UTC(primero.getUTCFullYear(), primero.getUTCMonth() + 1, 0)).getUTCDate()
    const filas = Math.ceil((huecos + total) / 7)
    const dias = el('div', { class: 'dias' },
      ...Array.from({ length: huecos }, () => el('span', { class: 'fuera' })),
      ...Array.from({ length: total }, (_, i) => celda(`${mes}-${String(i + 1).padStart(2, '0')}`)),
      ...Array.from({ length: filas * 7 - huecos - total }, () => el('span', { class: 'fuera' })))
    // Las semanas que ya pasaron sin nada se encogen, para dar sitio a las que vienen.
    const altos = Array.from({ length: filas }, (_, fila) => {
      const ultimo = `${mes}-${String(Math.min(total, (fila + 1) * 7 - huecos)).padStart(2, '0')}`
      const lunes = `${mes}-${String(Math.max(1, fila * 7 - huecos + 1)).padStart(2, '0')}`
      const vacia = !datos().piezas.some(({ plan }) => plan && plan.fecha >= lunes && plan.fecha <= ultimo)
      return ultimo < hoy() && vacia ? 'var(--pasada, 22px)' : 'minmax(0, 1fr)'
    })
    dias.style.gridTemplateRows = altos.join(' ')
    return el('div', { class: 'almanaque' },
      el('div', { class: 'anillas', 'aria-hidden': 'true' }, ...Array.from({ length: 7 }, () => el('i'))),
      el('div', { class: 'semana', 'aria-hidden': 'true' }, ...['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((letra) => el('span', {}, letra))), dias)
  }

  function cajon() {
    const lista = sinFecha().filter((una) => !solo || tipoDe(una) === solo)
    const movida = elegida && pieza(elegida)
    const hueco = movida && proximoHueco(tipoDe(movida))
    const porAprobar = datos().piezas.filter(({ decision, plan }) => plan?.fecha >= hoy() && decision.estado !== 'aprobada').sort((a, b) => a.plan.fecha.localeCompare(b.plan.fecha))[0]
    const guia = movida ? movida.anterior ? `Versión nueva: ${deLaAnterior(movida)}.` : `O toca el día para ${movida.titulo}.` : porAprobar ? `${porAprobar.titulo}, ${corto(porAprobar.plan.fecha).toLowerCase()}: falta el visto bueno.` : lista.length ? 'Arrastra un álbum a su día, o tócalo.' : solo ? `No hay ninguno de la ${solo} sin fecha.` : 'Todo tiene fecha.'
    const sueltas = el('div', { class: 'sueltas' }, ...lista.map((una) => mini(una, 'button', {
      type: 'button', 'aria-pressed': String(una.id === elegida), 'aria-label': `${conTipo(una)}. ${estadoDe(una)}${una.anterior ? `. Versión nueva: ${deLaAnterior(una)}` : ''}`, onclick: () => elegir(una.id === elegida ? null : una.id),
    })))
    return el('section', { class: 'cajon', 'aria-label': 'Sin fecha' }, barca(),
      el('div', { class: 'cajon-cabeza' }, ...(movida ? [
        el('button', { class: 'boton lleno proximo', type: 'button', onclick: () => poner(movida.id, hueco) }, 'DÍA LIBRE', el('span', {}, `${corto(hueco)}${hueco.slice(0, 7) === mes ? '' : ` ${MESES[hueco.slice(5, 7) - 1].slice(0, 3)}`}`)),
        el('button', { class: 'enlace', type: 'button', onclick: () => elegir(null) }, 'cancelar'),
      ] : [
        el('h2', {}, `SIN FECHA ${lista.length || ''}`),
        solo && el('button', { class: 'enlace', type: 'button', onclick: () => filtrar(null) }, 'ver todos'),
      ].filter(Boolean))),
      leyenda(),
      el('p', { class: fallo || aviso || movida || porAprobar ? 'guia-cajon' : 'guia-cajon sobra' }, el('span', { class: fallo && 'aviso', role: 'status' }, fallo || aviso || guia),
        ultimo && !movida && el('button', { class: 'enlace deshacer', type: 'button', onclick: deshacer }, 'deshacer')),
      sueltas)
  }

  /** Qué color es cada tipo. Tocar uno deja en el cajón solo los suyos. */
  function leyenda() {
    return el('div', { class: 'leyenda', role: 'group', 'aria-label': 'Colores de cada tipo. Toca uno para ver solo los suyos' },
      ...tiposDe(datos().piezas).map(([tipo, { nombre, corto: abreviado }]) => el('button', {
        type: 'button', 'data-letra': tipo, 'aria-pressed': String(solo === tipo), 'aria-label': `${tipo}: ${nombre.toLowerCase()}`, onclick: () => filtrar(solo === tipo ? null : tipo),
      }, chapa(tipo), abreviado)))
  }

  function filtrar(tipo) {
    const letra = tipo ?? solo
    solo = tipo
    if (elegida && tipo && tipoDe(pieza(elegida)) !== tipo) elegida = null
    callar()
    pintar()
    nodo.querySelector('.sueltas').scrollLeft = 0
    nodo.querySelector(`[data-letra=${letra}]`).focus({ preventScroll: true })
  }

  /** El primer día sin nada de los que tocan a ese tipo, después de `desde`. */
  function proximoHueco(tipo, desde = hoy()) {
    const dia = aFecha(desde)
    do dia.setUTCDate(dia.getUTCDate() + 1)
    while (delDia(aTexto(dia)).length || !leToca(tipo, aTexto(dia)))
    return aTexto(dia)
  }

  function cabecera() {
    const [a, m] = mes.split('-').map(Number)
    const flecha = (paso, nombre, trazo) => el('button', { class: 'flecha', type: 'button', 'data-paso': paso, 'aria-label': nombre, disabled: paso < 0 && mes <= PRIMER_MES, onclick: () => pasarMes(paso) }, icono(trazo))
    return el('header', { class: 'mes' }, flecha(-1, 'Mes anterior', TRAZO.izquierda),
      el('h1', {}, MESES[m - 1], el('small', {}, String(a))), flecha(1, 'Mes siguiente', TRAZO.derecha))
  }

  function pintar() {
    const lugar = nodo.querySelector('.sueltas')?.scrollLeft
    nodo.replaceChildren(cabecera(), el('div', { class: 'pared' }, hojaDelMes()), cajon())
    nodo.classList.toggle('eligiendo', Boolean(elegida))
    marcarSusDias(elegida)
    const sueltas = nodo.querySelector('.sueltas')
    if (lugar) sueltas.scrollLeft = lugar
    medirCajon()
  }

  /** Al mover un álbum resaltan los días que tocan a su tipo; los demás también valen. */
  function marcarSusDias(id) {
    if (id) nodo.dataset.mueve = tipoDe(pieza(id))
    else delete nodo.dataset.mueve
  }

  /** Si los álbumes no caben, el cajón se desplaza: de lado en vertical y hacia abajo en horizontal. */
  function medirCajon() {
    const sueltas = nodo.querySelector('.sueltas')
    if (!sueltas) return
    const cajonera = sueltas.parentNode
    delete sueltas.dataset.desliza
    delete cajonera.dataset.desliza
    if (getComputedStyle(sueltas).flexWrap === 'nowrap') { if (sueltas.scrollWidth > sueltas.clientWidth + 1) sueltas.dataset.desliza = 'x' }
    else if (cajonera.scrollHeight > cajonera.clientHeight + 1) cajonera.dataset.desliza = 'y'
  }
  new ResizeObserver(medirCajon).observe(nodo)

  /* ---------- Cambios ---------- */

  /** La hoja del mes se arranca hacia arriba, como en un almanaque de pared. */
  function pasarMes(paso) {
    const siguiente = sumarMes(mes, paso)
    if (siguiente < PRIMER_MES) return
    const vieja = nodo.querySelector('.almanaque:not(.vuela)')
    mes = siguiente
    const nueva = hojaDelMes()
    vieja.replaceWith(nueva)
    nodo.querySelector('.mes').replaceWith(cabecera())
    anunciar(nodo.querySelector('h1').textContent)
    if (!arrastre.activo()) nodo.querySelector(`[data-paso="${paso}"]`).focus({ preventScroll: true })
    if (quieto()) return
    vieja.classList.add('vuela')
    vieja.setAttribute('aria-hidden', 'true')
    vieja.inert = true
    nueva.after(vieja)
    const plana = { transform: 'perspective(1400px) rotateX(0deg)', opacity: 1 }
    const arriba = { transform: 'perspective(1400px) rotateX(98deg)', opacity: 1 }
    const opciones = { duration: 520, easing: 'cubic-bezier(.77, 0, .175, 1)' }
    if (paso > 0) vieja.animate([plana, arriba], opciones).finished.finally(() => vieja.remove())
    else {
      nueva.before(vieja)
      nueva.animate([arriba, plana], opciones).finished.finally(() => vieja.remove())
    }
  }

  function callar() { aviso = fallo = ''; ultimo = null }

  function elegir(id) {
    elegida = id
    callar()
    if (dialogo.open) dialogo.close()
    pintar()
    if (id) nodo.querySelector('.proximo')?.focus({ preventScroll: true })
  }

  /** Busca hora: la que tenía, o la primera buena que quede libre ese día. */
  function horaPara(una, fecha) {
    const usadas = delDia(fecha).filter(({ id }) => id !== una.id).map(({ plan }) => plan.hora)
    if (una.plan && !usadas.includes(una.plan.hora)) return una.plan.hora
    return HORAS.find((hora) => !usadas.includes(hora)) ?? HORAS[0]
  }

  function deshacer() {
    const { id, plan } = ultimo
    ultimo = null
    const una = pieza(id)
    if (una) guardar(una, plan, { deshace: true })
  }

  /** Devuelve la portada en su sitio nuevo, sin esperar a que se guarde. */
  function guardar(una, plan, { arrastrada, deshace } = {}) {
    const antes = una.plan
    const diasAntes = { ...datos().dias }
    una.plan = plan
    if (antes?.fecha !== plan?.fecha || antes?.hora !== plan?.hora) for (const p of [antes, plan]) if (p) delete datos().dias[p.fecha]
    elegida = null
    fallo = ''
    aviso = antes?.programada && !plan?.programada && antes.fecha !== plan?.fecha ? 'En TikTok sigue con la fecha de antes. Cámbiala allí también.'
      : plan ? `${una.titulo}, el ${corto(plan.fecha).toLowerCase()} a las ${plan.hora}.` : `${una.titulo}, sin fecha.`
    ultimo = deshace ? null : { id: una.id, plan: antes }
    if (plan) mes = plan.fecha.slice(0, 7)
    const lugar = () => nodo.querySelector(`[data-pieza="${una.id}"]`)
    if (arrastrada || dialogo.open) pintar()
    else conTransicion(pintar, lugar)
    if (dialogo.open) pintarDia(dialogo.dataset.fecha)
    // De uno en uno: si se deshace enseguida, no se adelanta al cambio anterior.
    cola = cola.then(() => guardarPlan(una, plan)).catch((error) => {
      una.plan = antes
      Object.assign(datos().dias, diasAntes)
      ultimo = null
      fallo = error.message
      pintar()
      if (dialogo.open) pintarDia(dialogo.dataset.fecha)
    })
    return arrastrada ? lugar() : null
  }

  function poner(id, fecha, arrastrada) {
    const una = pieza(id)
    if (!una || una.plan?.fecha === fecha) { elegir(null); return nodo.querySelector(`[data-pieza="${id}"]`) }
    const problema = fecha < hoy() ? 'Ese día ya ha pasado.' : delDia(fecha).length >= MAX_POR_DIA ? `Ese día ya tiene ${MAX_POR_DIA}.` : ''
    if (problema) { fallo = problema; pintar(); return null }
    return guardar(una, { fecha, hora: horaPara(una, fecha), programada: false }, { arrastrada })
  }

  function tocarDia(fecha) {
    if (elegida) return poner(elegida, fecha)
    callar()
    pintarDia(fecha)
    dialogo.showModal()
    dialogo.scrollTop = 0
  }

  /* ---------- Un día ---------- */

  function fichaDeDia(una) {
    const { plan, titulo } = una
    const pasado = plan.fecha < hoy()
    const horas = [...new Set([...HORAS, plan.hora])].sort()
    return el('li', { class: 'cita' }, mini(una, 'button', { type: 'button', 'aria-label': `Abrir ${titulo}`, onclick: () => abrir(una.id) }),
      el('div', { class: 'cita-texto' }, el('h3', {}, titulo), el('p', { class: 'de-tipo' }, TIPOS[tipoDe(una)].nombre.toLowerCase()), el('p', {}, estadoDe(una)), una.anterior && el('p', {}, `Versión nueva: ${deLaAnterior(una)}`),
        el('label', { class: 'hora' }, el('span', {}, 'sale a las'), el('select', { disabled: pasado, onchange: ({ target }) => guardar(una, { ...plan, hora: target.value, programada: false }) },
          ...horas.map((hora) => el('option', { selected: hora === plan.hora }, hora))))),
      pasado && una.decision.estado === 'aprobada' && el('div', { class: 'fila' }, el('button', { class: 'boton', type: 'button', onclick: () => elegirDia(una.id) }, '¿NO SALIÓ? DAR OTRO DÍA')),
      !pasado && el('div', { class: 'fila' },
        el('button', { class: 'boton', type: 'button', onclick: () => elegir(una.id) }, 'MOVER'),
        el('button', { class: 'boton', type: 'button', onclick: () => guardar(una, null) }, 'QUITAR'),
        una.decision.estado === 'aprobada' && el('button', { class: plan.programada ? 'boton lleno' : 'boton', type: 'button', 'aria-pressed': String(plan.programada), onclick: () => guardar(una, { ...plan, programada: !plan.programada }) },
          plan.programada && icono(TRAZO.si), 'EN TIKTOK')))
  }

  function pintarDia(fecha) {
    const suyas = delDia(fecha)
    const pasado = fecha < hoy()
    const toca = !pasado && tocaEl(fecha)
    const sueltas = sinFecha().sort((a, b) => (tipoDe(b) === toca) - (tipoDe(a) === toca)) // primero, las del tipo del día
    const listo = datos().dias[fecha]
    const repetida = suyas.find((una, i) => una.plan.hora === suyas[i + 1]?.plan.hora)
    const [semana, resto] = largo(fecha).split(', ')
    dialogo.dataset.fecha = fecha
    dialogo.querySelector('h2').replaceChildren(semana.toUpperCase(), el('small', {}, resto))
    dialogo.querySelector('.cuerpo').replaceChildren(...[
      SENALADAS[fecha] && el('p', { class: 'cinta' }, SENALADAS[fecha]),
      toca && el('p', { class: 'hoy-toca' }, 'toca', chapa(toca), TIPOS[toca].nombre.toLowerCase()),
      suyas.length ? el('ul', { class: 'citas' }, ...suyas.map(fichaDeDia)) : el('p', { class: 'nada' }, pasado ? 'No salió nada.' : 'Todavía no sale nada.'),
      !pasado && repetida && el('p', { class: 'aviso' }, `A las ${repetida.plan.hora} salen dos a la vez.`),
      !pasado && suyas.length < MAX_POR_DIA && sueltas.length > 0 && el('div', {}, el('h3', {}, 'AÑADIR'),
        el('div', { class: 'sueltas' }, ...sueltas.map((una) => mini(una, 'button', { type: 'button', 'aria-label': `Añadir ${conTipo(una)}`, onclick: () => poner(una.id, fecha) })))),
      !pasado && suyas.length > 0 && el('button', { class: listo === undefined ? 'boton ancho' : 'boton lleno ancho', type: 'button', 'aria-pressed': String(listo !== undefined), onclick: () => marcar(fecha, listo === undefined) },
        listo !== undefined && icono(TRAZO.si), listo === undefined ? 'MARCAR DÍA LISTO' : listo ? `DÍA LISTO, POR ${listo.toUpperCase()}` : 'DÍA LISTO'),
      fallo && el('p', { class: 'aviso', role: 'alert' }, fallo),
      !pasado && suyas.length > 0 && el('a', { class: 'enlace tiktok', href: 'https://www.tiktok.com/tiktokstudio/content', target: '_blank', rel: 'noopener noreferrer' }, 'abrir TikTok Studio'),
    ].filter(Boolean))
  }

  /** Elegir día y hora desde el propio álbum, sin pasar por el calendario. */
  function elegirDia(id) {
    const una = pieza(id)
    const tipo = tipoDe(una)
    const antes = una.plan
    const libres = []
    while (libres.length < 4) libres.push(proximoHueco(tipo, libres.at(-1)))
    let fecha = antes && antes.fecha >= hoy() ? antes.fecha : libres[0] // lo que no salió en su día se lleva al próximo libre
    let hora = horaPara(una, fecha)
    let horaTocada = false
    let problema = ''

    const dias = libres.map((dia) => el('button', { class: 'boton', type: 'button', 'data-dia': dia, onclick: () => marcarDia(dia) }, breve(dia).toUpperCase()))
    const otro = el('input', { type: 'date', min: hoy(), required: true, onchange: ({ target }) => (target.value ? marcarDia(target.value) : repasar()) })
    const horas = el('select', { onchange: ({ target }) => { hora = target.value; horaTocada = true; repasar() } },
      ...[...new Set([...HORAS, hora])].sort().map((una) => el('option', {}, una)))
    const nota = el('p', { class: 'nota-dia', role: 'status' })
    const listo = el('button', { class: 'boton lleno ancho', type: 'button', onclick: fijar })

    function marcarDia(dia) {
      fecha = dia
      if (!horaTocada) hora = horaPara(una, fecha)
      repasar()
    }

    /** Lo que ya sale ese día, y si se puede. */
    function repasar(error = '') {
      const suyas = delDia(fecha).filter((otra) => otra.id !== id)
      const toca = tocaEl(fecha)
      problema = fecha < hoy() ? 'Ese día ya ha pasado.' : suyas.length >= MAX_POR_DIA ? `Ese día ya tiene ${MAX_POR_DIA}.` : ''
      for (const dia of dias) dia.setAttribute('aria-pressed', String(dia.dataset.dia === fecha))
      otro.value = fecha
      horas.value = hora
      if (!problema && fecha === hoy() && hora <= ahora()) problema = 'Hoy ya ha pasado esa hora.'
      nota.classList.toggle('aviso', Boolean(error || problema))
      nota.textContent = error || problema
        || (antes?.programada && antes.fecha !== fecha ? 'En TikTok está con la fecha de antes. Habrá que cambiarla allí también.' : '')
        || (suyas.length ? `Ese día ya sale ${suyas.map(({ titulo, plan }) => `${titulo} a las ${plan.hora}`).join(' y ')}.` : '')
        || (toca && !leToca(tipo, fecha) ? `Ese día toca ${TIPOS[toca].nombre.toLowerCase()}, pero está libre.` : 'Ese día está libre.')
      listo.textContent = `SALE EL ${breve(fecha).toUpperCase()}, ${hora}`
      listo.disabled = Boolean(problema)
    }

    async function guardarY(plan) {
      listo.disabled = true
      try {
        await guardarPlan(una, plan)
      } catch (error) {
        return repasar(error.message)
      }
      una.plan = plan
      for (const p of [antes, una.plan]) if (p) delete datos().dias[p.fecha]
      callar()
      dialogo.close()
      pintar()
      alPoner(una)
    }
    function fijar() {
      // Sin cambios, la marca de «En TikTok» se queda como estaba.
      if (antes?.fecha === fecha && antes.hora === hora) { dialogo.close(); return }
      guardarY({ fecha, hora, programada: false })
    }

    delete dialogo.dataset.fecha
    dialogo.querySelector('h2').replaceChildren('¿QUÉ DÍA?', el('small', {}, conTipo(una)))
    dialogo.querySelector('.cuerpo').replaceChildren(...[
      el('p', { class: 'hoy-toca' }, 'próximos días libres de', chapa(tipo)),
      el('div', { class: 'libres', role: 'group', 'aria-label': 'Próximos días libres' }, ...dias),
      el('div', { class: 'fila otro-dia' }, el('label', { class: 'hora' }, el('span', {}, 'otro día'), otro), el('label', { class: 'hora' }, el('span', {}, 'a las'), horas)),
      nota, listo,
      antes && el('button', { class: 'enlace tiktok', type: 'button', onclick: () => guardarY(null) }, 'dejar sin fecha'),
    ].filter(Boolean))
    repasar()
    if (!dialogo.open) dialogo.showModal()
    dialogo.scrollTop = 0
  }

  async function marcar(fecha, listo) {
    const { dias } = datos()
    const antes = dias[fecha]
    try {
      callar()
      dias[fecha] = await guardarDia(fecha, listo)
      if (!listo) delete dias[fecha]
    } catch (error) {
      if (antes === undefined) delete dias[fecha]
      else dias[fecha] = antes
      fallo = error.message
    }
    pintar()
    pintarDia(fecha)
  }

  /* ---------- Arrastrar ---------- */

  const distancia = ({ left, right, top, bottom }, x, y) => Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom))
  const dentro = (elemento, x, y) => elemento && distancia(elemento.getBoundingClientRect(), x, y) === 0

  /** El cajón, o el día con sitio más cercano: no hace falta acertar justo en la casilla. */
  function buscar(x, y, id) {
    const cajonera = nodo.querySelector('.cajon')
    if (dentro(cajonera, x, y)) return { nodo: cajonera, texto: 'SIN FECHA' }
    if (dentro(nodo.querySelector('.mes'), x, y)) return null
    let mejor = null
    let cerca = 48
    for (const dia of nodo.querySelectorAll('.almanaque:not(.vuela) .dia')) {
      const lejos = distancia(dia.getBoundingClientRect(), x, y)
      const suyo = pieza(id)?.plan?.fecha === dia.dataset.fecha
      const cabe = suyo || dia.classList.contains('cabe')
      if (!lejos && !cabe) return null // justo encima de un día pasado o lleno: vuelve y se explica
      if (lejos < cerca && cabe) { cerca = lejos; mejor = dia }
    }
    return mejor && { nodo: mejor, texto: corto(mejor.dataset.fecha) }
  }

  /** Encima de una flecha o pegado al borde de la pantalla, pasa de mes. */
  function borde(x, y) {
    const flecha = [...nodo.querySelectorAll('.mes .flecha:not(:disabled)')].find((una) => distancia(una.getBoundingClientRect(), x, y) < 12)
    if (flecha) return Number(flecha.dataset.paso)
    const { top, bottom } = nodo.querySelector('.pared').getBoundingClientRect()
    if (y < top || y > bottom) return 0
    return x < 9 && mes > PRIMER_MES ? -1 : x > innerWidth - 9 ? 1 : 0
  }

  const arrastre = crearArrastre({
    zonas: [nodo, dialogo],
    quieto,
    buscar,
    borde,
    pasar: pasarMes,
    coger(id) {
      const una = pieza(id)
      if (!una || (una.plan && una.plan.fecha < hoy())) return false
      if (dialogo.open) dialogo.close()
      if (elegida) { elegida = null; nodo.classList.remove('eligiendo') }
      marcarSusDias(id)
      return true
    },
    soltar(id, destino, x, y) {
      const una = pieza(id)
      if (destino?.nodo.dataset.fecha) return poner(id, destino.nodo.dataset.fecha, true)
      if (destino && una.plan) return guardar(una, null, { arrastrada: true })
      const dia = [...nodo.querySelectorAll('.dia')].find((otro) => dentro(otro, x, y))
      callar()
      if (!destino && dia) fallo = dia.classList.contains('pasado') ? 'Ese día ya ha pasado.' : `Ese día ya tiene ${MAX_POR_DIA}.`
      pintar()
      return nodo.querySelector(`[data-pieza="${id}"]`)
    },
  })

  // Con el dedo, deslizar la hoja hacia un lado cambia de mes.
  let toque = null
  nodo.addEventListener('pointerdown', ({ target, pointerType, clientX, clientY }) => {
    toque = pointerType === 'touch' && target.closest('.dias') && !target.closest('[data-pieza]') ? [clientX, clientY] : null
  })
  nodo.addEventListener('pointerup', ({ clientX, clientY }) => {
    if (!toque) return
    const [dx, dy] = [clientX - toque[0], clientY - toque[1]]
    toque = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) pasarMes(dx < 0 ? 1 : -1)
  })

  return { nodo, pintar, elegir, elegirDia }
}
