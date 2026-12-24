import { el, icono, suave } from './dom.js'

/**
 * Cómo quedaría una pieza en TikTok: en el feed y en la cuadrícula del perfil.
 * Las dos vistas ofrecen lo mismo que el libro: { nodo, colocar, pasar, asomar, portada, destruir }.
 *
 * TikTok no publica estas medidas. Se usan las de terceros de 2026: las fotos 4:5 se ven
 * enteras con bandas, el texto tapa el cuarto inferior (480 de 1920 px), los botones los
 * 140 px de la derecha, y el perfil recorta las portadas a 3:4 desde el centro.
 */

const CUENTA = 'viajan2juntoss'
export const HUECOS = 9

const TRAZO = {
  corazon: 'M12 21C5 15.5 2 12 2 8.2 2 5.3 4.3 3 7.1 3 9 3 10.9 4 12 5.7 13.1 4 15 3 16.9 3 19.7 3 22 5.3 22 8.2 22 12 19 15.5 12 21z',
  comentario: 'M12 3C6.5 3 2 6.7 2 11.200c0 4.6 4.5 8.2 10 8.200V22c5-2.2 10-6 10-10.800C22 6.7 17.5 3 12 3z',
  guardar: 'M5 2.500h14V22l-7-5-7 5z',
  compartir: 'M13.5 3.5 22.5 12l-9 8.500v-5C8 15.5 4.5 17 1.5 20.5 2 14 6 9 13.5 8.500z',
  lupa: 'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM16 16l5.5 5.5',
  nota: 'M9 18.500V5l11-2v13.500M9 18.500a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16.500a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  rejilla: 'M5 4v16M12 4v16M19 4v16',
  candado: 'M5 11h14v10H5zM8 11V7.500a4 4 0 0 1 8 0V11',
  ver: 'M7 4.500v15L20 12z',
}

const avatar = () => el('img', { class: 'tt-avatar', src: '/estudio/logo.svg', alt: '', crossorigin: '' })

export function crearPublicacion({ laminas, inicial = 0, limpia, texto, etiquetas, alCambiar, quieto }) {
  const ultima = laminas.length - 1
  let actual

  const tira = el('div', { class: 'tt-tira', tabindex: '0', role: 'group', 'aria-roledescription': 'carrusel', 'aria-label': 'Fotos de la publicación' },
    ...laminas.map(({ src, alt }) => el('div', { class: 'tt-foto' }, suave(el('img', { src, alt, draggable: 'false', decoding: 'sync' }), () => !quieto()))))
  const puntos = el('div', { class: 'tt-puntos', 'aria-hidden': 'true' }, ...laminas.map(() => el('i')))
  const pie = el('button', { class: 'tt-texto', type: 'button', 'aria-expanded': 'false' },
    el('span', {}, texto, etiquetas && el('b', {}, ` ${etiquetas}`)), el('em', {}, 'más'))
  pie.addEventListener('click', () => {
    const abierto = nodo.classList.toggle('leyendo')
    pie.setAttribute('aria-expanded', String(abierto))
    pie.lastChild.textContent = abierto ? 'menos' : 'más'
    pie.scrollTop = 0
  })

  const nodo = el('div', { class: limpia ? 'pantalla feed limpia' : 'pantalla feed' }, tira,
    el('div', { class: 'tt-arriba', 'aria-hidden': 'true' }, el('span', {}, 'Siguiendo'), el('b', {}, 'Para ti'), icono(TRAZO.lupa)),
    el('div', { class: 'tt-lado', 'aria-hidden': 'true' }, avatar(),
      ...['corazon', 'comentario', 'guardar', 'compartir'].map((nombre) => icono(TRAZO[nombre])), el('span', { class: 'tt-disco' })),
    el('div', { class: 'tt-pie' }, el('b', {}, CUENTA), pie, el('p', { class: 'tt-sonido' }, icono(TRAZO.nota), 'sonido sin elegir')),
    puntos)

  let ajustando = false // al cambiar de tamaño, el navegador mueve la tira por su cuenta
  function avisar() {
    if (ajustando) return
    const recorrido = tira.scrollWidth - tira.clientWidth
    const avance = recorrido ? Math.min(1, Math.max(0, tira.scrollLeft / recorrido)) : 0
    const n = Math.round(avance * ultima)
    const cambia = n !== actual
    actual = n
    if (cambia) [...puntos.children].forEach((punto, i) => punto.classList.toggle('activo', i === n))
    alCambiar({ visibles: [n], avance, primera: n === 0, final: n === ultima, cambia })
  }
  const llevar = (n, behavior) => tira.scrollTo({ left: n * tira.clientWidth, behavior })
  tira.addEventListener('scroll', avisar, { passive: true })

  // Si cambia el tamaño, se sigue viendo la misma foto.
  const vigia = new ResizeObserver(() => {
    if (actual === undefined) return
    ajustando = true
    llevar(actual, 'instant')
    cancelAnimationFrame(cuadro)
    cuadro = requestAnimationFrame(() => requestAnimationFrame(() => { llevar(actual, 'instant'); ajustando = false; avisar() }))
  })
  let cuadro = 0
  vigia.observe(tira)

  return {
    nodo,
    colocar() { llevar(inicial, 'instant'); avisar() },
    pasar: (paso) => llevar(Math.min(ultima, Math.max(0, actual + paso)), quieto() ? 'instant' : 'smooth'),
    asomar() {},
    portada: () => nodo,
    destruir: () => vigia.disconnect(),
  }
}

/** `rejilla` tiene HUECOS posiciones: la portada de una pieza o null. */
export function crearPerfil({ rejilla, actual, alMover }) {
  const celda = (pieza, i) => {
    if (!pieza && !alMover) return el('div', { class: 'tt-hueco' })
    if (!pieza) {
      const donde = `Poner la portada en la fila ${Math.floor(i / 3) + 1}, columna ${(i % 3) + 1}`
      return el('button', { class: 'tt-hueco', type: 'button', 'aria-label': donde, onclick: () => alMover(i) })
    }
    return el('div', { class: `tt-celda${pieza.id === actual ? ' esta' : ''}` },
      el('img', { src: pieza.src, alt: `Portada de ${pieza.titulo}`, draggable: 'false', decoding: 'sync' }), icono(TRAZO.ver))
  }
  const nodo = el('div', { class: 'pantalla perfil' },
    el('div', { class: 'tt-ficha' }, avatar(), el('b', {}, `@${CUENTA}`),
      el('div', { class: 'tt-cifras', 'aria-hidden': 'true' }, ...['Siguiendo', 'Seguidores', 'Me gusta'].map((nombre) => el('span', {}, el('i'), nombre)))),
    el('div', { class: 'tt-pestanas', 'aria-hidden': 'true' }, ...['rejilla', 'candado', 'guardar', 'corazon'].map((nombre) => icono(TRAZO[nombre]))),
    el('div', { class: 'tt-rejilla' }, ...rejilla.map(celda)))
  return { nodo, colocar() {}, pasar() {}, asomar() {}, portada: () => nodo.querySelector('.esta img'), destruir() {} }
}
