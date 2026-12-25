/* Maquetación de las revistas. Todo el contenido sale de lo ya publicado en la web:
   aquí solo se reparte en páginas de 360 x 504 unidades. */
import { brand, trips, type Trip } from '@/data/site'
import { rutaCarrusel, type Carrusel } from '@/src/data/carruseles'
import { colorDe, tapaDe } from '@/components/album/colores'
import { rutaLamina } from '@/components/album/dibujos'
import { costaRicaGuides } from '@/src/data/costaRicaGuides'
import { fotosLocales } from '@/src/data/fotosLocales'
import { images, type TripImage } from '@/src/data/images'
import { fotosBanco } from '@/src/data/fotosGuia'
import { laminas } from '@/src/data/laminas'
import { fotosViajes } from '@/src/data/fotosViajes'
import { guias } from '@/src/data/guias'
import type { Apunte, Sitio } from '@/src/data/guias/tipos'
import { fichas, type Ficha } from '@/src/data/fichas'
import type { Pagina } from './libro'

const W = 360
const H = 504
const M = 27 // margen
const PIE = H - 52 // hasta dónde baja el texto
const CREMA = '#f6e9d2'
const TINTA = '#3a1a0e'
const SOL = '#efb23e'
const titular = (px: number) => `900 ${px}px Londrina, Impact, sans-serif`
const mano = (px: number) => `700 ${px}px Caveat, cursive`
const letra = (px: number, peso = 480) => `${peso} ${px}px Shantell, 'Trebuchet MS', sans-serif`

type Pincel = CanvasRenderingContext2D
type Bloque = { tipo: 'nota' | 'titulo' | 'subtitulo' | 'entrada' | 'texto' | 'punto' | 'dato'; texto: string; etiqueta?: string }
type Linea = { y: number; x: number; texto: string; fuente: string; color: string }

let regla: Pincel | null = null
function medidor() {
  regla ??= document.createElement('canvas').getContext('2d')!
  return regla
}

function partir(texto: string, fuente: string, ancho: number, primera = ancho) {
  const p = medidor()
  p.font = fuente
  const lineas: string[] = []
  let linea = ''
  for (const palabra of texto.split(/\s+/)) {
    const prueba = linea ? `${linea} ${palabra}` : palabra
    if (linea && p.measureText(prueba).width > (lineas.length ? ancho : primera)) {
      lineas.push(linea)
      linea = palabra
    } else linea = prueba
  }
  if (linea) lineas.push(linea)
  return lineas
}

/** El cuerpo de letra más grande con el que el texto cabe en la caja. */
function ajustar(texto: string, ancho: number, alto: number, max: number, min: number, interlinea = 0.94) {
  for (let px = max; px > min; px -= 2) {
    const lineas = partir(texto, titular(px), ancho)
    medidor().font = titular(px)
    if (lineas.length * px * interlinea <= alto && lineas.every((l) => medidor().measureText(l).width <= ancho)) return { px, lineas }
  }
  return { px: min, lineas: partir(texto, titular(min), ancho) }
}

export function crearPaginas(slug: string, avisar: (n: number) => void, carrusel?: Carrusel): Pagina[] {
  const viaje = trips.find((trip) => trip.slug === slug)
  if (!viaje && !carrusel) return []
  const paginas: Pagina[] = []
  const imagenes = new Map<string, HTMLImageElement>()

  /** Pide la imagen la primera vez que hace falta y repinta la página cuando llega. */
  function imagen(ruta: string, n: number) {
    let img = imagenes.get(ruta)
    if (!img) {
      img = new Image()
      img.decoding = 'async'
      img.src = ruta
      imagenes.set(ruta, img)
    }
    if (!img.complete) for (const aviso of ['load', 'error']) img.addEventListener(aviso, () => avisar(n), { once: true })
    return img.complete && img.naturalWidth ? img : null
  }

  function estampar(p: Pincel, zona: string, n: number, x: number, y: number, ancho: number, alto: number, ancla = 0.5) {
    const lamina = laminas[zona]
    const img = lamina && imagen(rutaLamina(zona, 1200), n)
    if (!img) return
    const k = Math.min(ancho / img.naturalWidth, alto / img.naturalHeight)
    const w = img.naturalWidth * k
    const h = img.naturalHeight * k
    p.drawImage(img, x + (ancho - w) / 2, y + (alto - h) * ancla, w, h)
  }

  function folio(p: Pincel, n: number, color: string) {
    p.fillStyle = color
    p.font = titular(18)
    p.textAlign = n % 2 ? 'left' : 'right'
    p.fillText(String(n + 1), n % 2 ? M : W - M, H - 22)
    p.font = mano(19)
    p.textAlign = n % 2 ? 'right' : 'left'
    p.fillText(brand.name, n % 2 ? W - M : M, H - 22)
    p.textAlign = 'left'
  }

  const poner = (texto: string, pintar: (p: Pincel, n: number) => void) => {
    const n = paginas.length
    paginas.push({ texto, pintar: (p) => { p.save(); pintar(p, n); p.restore() } })
  }

  function tapa(trip: Pick<Trip, 'slug' | 'country' | 'subtitle' | 'year'>) {
    const { fondo, letra } = tapaDe(trip.slug)
    poner(`Portada. ${trip.country}. ${trip.subtitle}`, (p, n) => {
      p.fillStyle = fondo
      p.fillRect(0, 0, W, H)
      p.textAlign = 'center'
      p.fillStyle = letra
      p.font = mano(27)
      p.fillText(brand.name, W / 2 + 5, 42)
      const { px, lineas } = ajustar(trip.country.toLocaleUpperCase('es'), W - 56, 180, 112, 40, 0.86)
      p.font = titular(px)
      // Una tilde en la primera línea necesita aire para no tocar la firma.
      let y = /[ÁÉÍÓÚ]/.test(lineas[0]) ? 50 + px * 0.16 : 50
      for (const linea of lineas) { y += px * 0.86; p.fillText(linea, W / 2 + 5, y) }
      if (trip.year) {
        p.font = titular(34)
        p.textAlign = 'right'
        y += 38
        p.fillText(trip.year, W - 32, y)
      }
      estampar(p, trip.slug, n, 32, y + 14, W - 56, H - y - 42, 0.6)
      // Doblez de la tapa junto al lomo.
      p.fillStyle = 'rgba(40, 14, 4, .2)'
      p.fillRect(0, 0, 13, H)
      p.fillStyle = 'rgba(255, 244, 220, .16)'
      p.fillRect(13, 0, 1.6, H)
    })
  }

  function contratapa(trip: { slug: string }) {
    poner(`Contraportada. ${brand.tagline}`, (p) => {
      const { fondo, letra } = tapaDe(trip.slug)
      p.fillStyle = fondo
      p.fillRect(0, 0, W, H)
      p.textAlign = 'center'
      p.fillStyle = letra
      p.font = titular(38)
      p.fillText(brand.name, W / 2, 235)
      p.font = mano(27)
      partir(brand.tagline, mano(27), 260).forEach((l, i) => p.fillText(l, W / 2, 270 + i * 29))
      p.fillStyle = 'rgba(40, 14, 4, .2)'
      p.fillRect(W - 13, 0, 13, H)
    })
  }

  function foto(image: TripImage, titulo: string, zona = slug, rotulo: 'abajo' | 'arriba' = 'abajo') {
    const local = fotosLocales[image.id]
    const ruta = local ? `/fotos/${image.id}-1600.webp` : image.url.replace('width=2600', 'width=1280')
    poner(`Foto: ${image.alt}`, (p, n) => {
      const fondo = colorDe(zona)
      p.fillStyle = fondo
      p.fillRect(0, 0, W, H)
      const img = imagen(ruta, n)
      if (img) {
        const k = Math.max(W / img.naturalWidth, H / img.naturalHeight)
        const w = img.naturalWidth * k
        const h = img.naturalHeight * k
        p.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
        const velo = rotulo === 'abajo' ? p.createLinearGradient(0, H * 0.45, 0, H) : p.createLinearGradient(0, H * 0.5, 0, 0)
        velo.addColorStop(0, 'rgba(30, 12, 6, 0)')
        velo.addColorStop(1, 'rgba(30, 12, 6, .82)')
        p.fillStyle = velo
        p.fillRect(0, 0, W, H)
      }
      const pie = partir(image.alt, mano(24), W - 2 * M)
      const { px, lineas } = ajustar(titulo, W - 2 * M, 100, 56, 28, 0.92)
      let y = rotulo === 'abajo' ? H - 30 - (pie.length - 1) * 25 : 42 + lineas.length * px * 0.92 + 14
      p.fillStyle = CREMA
      p.font = mano(24)
      pie.forEach((l, i) => p.fillText(l, M, y + i * 25))
      p.font = titular(px)
      y -= 32
      for (const l of [...lineas].reverse()) { p.fillText(l, M, y); y -= px * 0.92 }
    })
  }

  function frase({ before, accent, after }: { before: string; accent: string; after: string }, zona = slug) {
    const entera = `${before} ${accent} ${after}`
    const { px, lineas } = ajustar(entera, W - 2 * M, 330, 50, 26, 1.02)
    const alto = lineas.length * px * 1.02
    poner(entera, (p, n) => {
      p.fillStyle = colorDe(zona)
      p.fillRect(0, 0, W, H)
      p.font = titular(px)
      const espacio = p.measureText(' ').width
      const desde = before.split(/\s+/).length
      const hasta = desde + accent.split(/\s+/).length
      let k = 0
      let y = (PIE - alto) / 2
      for (const linea of lineas) {
        let x = M
        y += px * 1.02
        for (const palabra of linea.split(' ')) {
          p.fillStyle = k >= desde && k < hasta ? SOL : CREMA
          p.fillText(palabra, x, y)
          x += p.measureText(palabra).width + espacio
          k++
        }
      }
      folio(p, n, CREMA)
    })
  }

  function laminaSuelta(zona: string, titulo: string) {
    poner(`Ilustración de ${titulo}`, (p, n) => {
      const { px, lineas } = ajustar(titulo, W - 2 * M, 110, 64, 28, 0.9)
      estampar(p, zona, n, 36, 40, W - 72, H - 130 - lineas.length * px * 0.9)
      p.fillStyle = colorDe(zona)
      p.font = titular(px)
      p.textAlign = 'center'
      let y = H - 64 - (lineas.length - 1) * px * 0.9
      for (const l of lineas) { p.fillText(l, W / 2, y); y += px * 0.9 }
      folio(p, n, colorDe(zona))
    })
  }

  /** Reparte los bloques en tantas páginas de papel como hagan falta. */
  function repartir(bloques: Bloque[], color: string, k: number) {
    const hojas: { lineas: Linea[]; oido: string[] }[] = [{ lineas: [], oido: [] }]
    let y = 34
    const ancho = W - 2 * M
    const nueva = () => { hojas.push({ lineas: [], oido: [] }); y = 34 }
    const cabe = (alto: number) => { if (y + alto > PIE && y > 60) nueva() }
    const escribir = (lineas: string[], fuente: string, alto: number, tono: string, sangria = 0) => {
      for (const [i, l] of lineas.entries()) {
        // Ni una línea sola al principio de la página siguiente.
        const viuda = i > 0 && i === lineas.length - 2 && y + alto * 2 > PIE
        if (y + alto > PIE || viuda) nueva()
        y += alto
        hojas[hojas.length - 1].lineas.push({ y, x: M + sangria, texto: l, fuente, color: tono })
      }
    }
    for (const b of bloques) {
      if (b.tipo === 'nota') {
        escribir(partir(b.texto, mano(26), ancho), mano(26), 26, color)
        y += 2
      } else if (b.tipo === 'titulo') {
        const { px, lineas } = ajustar(b.texto, ancho, 176, 46, 28, 0.98)
        escribir(lineas, titular(px), px * 0.98, color)
        y += 12
      } else if (b.tipo === 'subtitulo') {
        const lineas = partir(b.texto, titular(26), ancho)
        cabe(lineas.length * 27 + 84)
        y += y > 40 ? 8 : 0
        escribir(lineas, titular(26), 27, color)
        y += 2
      } else if (b.tipo === 'dato') {
        cabe(58)
        escribir([b.etiqueta ?? ''], mano(23), 23, color)
        escribir(partir(b.texto, titular(25), ancho), titular(25), 26, TINTA)
        y += 9
      } else if (b.tipo === 'punto') {
        const lineas = partir(b.texto, letra(18 * k), ancho - 20)
        cabe(lineas.length * 24.5 * k)
        hojas[hojas.length - 1].lineas.push({ y: y + 24.5 * k, x: M, texto: '•', fuente: titular(26), color })
        escribir(lineas, letra(18 * k), 24.5 * k, TINTA, 20)
        y += 8
      } else {
        const [fuente, alto] = b.tipo === 'entrada' ? [letra(19 * k, 600), 26.5 * k] : [letra(18.4 * k), 25.5 * k]
        cabe(alto * 3)
        escribir(partir(b.texto, fuente, ancho), fuente, alto, TINTA)
        y += 11
      }
      hojas[hojas.length - 1].oido.push([b.etiqueta, b.texto].filter(Boolean).join(': '))
    }
    return hojas
  }

  function texto(bloques: Bloque[], zona = slug) {
    const color = colorDe(zona)
    // Antes que dejar un par de líneas solas en otra página, la letra se ajusta un pelo.
    let hojas = repartir(bloques, color, 1)
    for (const k of [0.97, 0.94]) {
      if (hojas.length === 1 || hojas[hojas.length - 1].lineas.length > 4) break
      hojas = repartir(bloques, color, k)
    }
    for (const { lineas, oido } of hojas) {
      poner(oido.join('. '), (p, n) => {
        for (const l of lineas) {
          p.fillStyle = l.color
          p.font = l.fuente
          p.fillText(l.texto, l.x, l.y)
        }
        folio(p, n, color)
      })
    }
  }

  function costaRica(trip: Trip) {
    foto(trip.image, trip.title)
    texto([
      { tipo: 'nota', texto: 'Nuestra guía para viajar por libre' },
      { tipo: 'titulo', texto: trip.subtitle },
      { tipo: 'entrada', texto: 'Lo que vimos, lo que aprendimos y la ruta que volveríamos a hacer.' },
      { tipo: 'dato', etiqueta: 'Cuándo', texto: trip.dates ?? '' },
      { tipo: 'dato', etiqueta: 'Duración', texto: `${trip.duration} · ${trip.bases}` },
    ])
    frase({ before: 'Costa Rica se disfruta mejor cuando eliges', accent: 'menos lugares', after: 'y les das mucho más tiempo.' })
    texto([
      { tipo: 'titulo', texto: trip.bases },
      ...costaRicaGuides.map((guia): Bloque => ({ tipo: 'dato', etiqueta: guia.stay, texto: guia.title })),
    ])
    const fotos: Record<string, TripImage[]> = {
      'alajuela-bajos-del-toro': [fotosBanco.laPazCascada],
      'la-fortuna-arenal': [fotosBanco.fortunaCatarata],
      monteverde: [images.personalSenderismoMonteverde],
      'santa-teresa': [images.personalSantaTeresaBeach],
      'manuel-antonio': [images.personalMonkeyManuelAntonio, images.personalManuelAntonioSunset],
      'puerto-viejo': [fotosBanco.puertoViejoAire, images.puntaUva],
    }
    for (const guia of costaRicaGuides) {
      const zona = guia.slug
      const [primera, segunda] = fotos[zona] ?? []
      if (primera) foto(primera, guia.title, zona, zona === 'santa-teresa' ? 'arriba' : 'abajo')
      else laminaSuelta(zona, guia.title)
      texto([
        { tipo: 'nota', texto: guia.stay },
        { tipo: 'titulo', texto: guia.title },
        { tipo: 'entrada', texto: guia.subtitle },
        { tipo: 'texto', texto: guia.intro },
      ], zona)
      if (segunda) foto(segunda, guia.title, zona)
      texto([
        { tipo: 'nota', texto: guia.bestFor },
        ...guia.essentials.flatMap((e): Bloque[] => [{ tipo: 'subtitulo', texto: e.title }, { tipo: 'texto', texto: e.text }]),
      ], zona)
      texto([{ tipo: 'titulo', texto: 'Consejos' }, ...guia.advice.map((a): Bloque => ({ tipo: 'punto', texto: a }))], zona)
    }
  }

  function presenta(trip: Trip) {
    foto(trip.image, trip.title)
    texto([
      { tipo: 'nota', texto: trip.territory },
      { tipo: 'titulo', texto: trip.subtitle },
      { tipo: 'dato', etiqueta: 'Dónde', texto: trip.bases },
      ...(trip.duration ? [{ tipo: 'dato', etiqueta: 'Cuánto tiempo', texto: trip.duration } as Bloque] : []),
    ])
  }

  /** Guías con plantilla común: la misma ficha que la página web, repartida en papel. */
  function diario(trip: Trip) {
    const g = guias[trip.slug]
    const { franja, doble, galeria, cierre } = fotosViajes[trip.slug]
    const usadas = new Set([trip.image.id, ...g.paradas.flatMap((x) => x.foto?.id ?? [])])
    const libres = [franja, ...doble, ...galeria, cierre].filter(({ id }) => !usadas.has(id) && usadas.add(id))
    const apuntes = (lista: Apunte[]) => lista.flatMap((x): Bloque[] => [{ tipo: 'subtitulo', texto: x.titulo }, { tipo: 'texto', texto: x.texto }])
    const sitios = (lista: Sitio[]) => lista.map(([nombre, dato, texto]): Bloque => ({ tipo: 'punto', texto: `${nombre} (${dato}). ${texto}` }))
    const respiro = () => { const f = libres.shift(); if (f) foto(f, f.location) }

    presenta(trip)
    texto([{ tipo: 'titulo', texto: g.entradilla }, ...g.intro.map((t): Bloque => ({ tipo: 'texto', texto: t }))])
    frase(g.lema)
    texto([{ tipo: 'titulo', texto: g.rutas[0].nombre }, { tipo: 'nota', texto: g.rutas[0].para }, ...g.rutas[0].dias.map(([cuando, plan]): Bloque => ({ tipo: 'punto', texto: `${cuando}. ${plan}` }))])
    for (const x of g.paradas) {
      if (x.foto) foto(x.foto, x.nombre)
      texto([{ tipo: 'nota', texto: x.tiempo }, { tipo: 'titulo', texto: x.nombre }, { tipo: 'entrada', texto: x.texto }, ...apuntes(x.ver), { tipo: 'subtitulo', texto: 'El truco' }, { tipo: 'texto', texto: x.truco }])
      if (x.dormir.length || x.comer.length) texto([
        ...(x.dormir.length ? [{ tipo: 'titulo', texto: 'Dormir' } as Bloque, ...sitios(x.dormir)] : []),
        ...(x.comer.length ? [{ tipo: 'titulo', texto: 'Comer' } as Bloque, ...sitios(x.comer)] : []),
      ])
    }
    respiro()
    texto([{ tipo: 'titulo', texto: 'Lo que hay que probar' }, ...g.platos.map((x): Bloque => ({ tipo: 'punto', texto: `${x.nombre}. ${x.texto}` }))])
    respiro()
    texto([{ tipo: 'titulo', texto: 'Trucos que casi nadie cuenta' }, ...apuntes(g.trucos)])
    respiro()
    texto([{ tipo: 'titulo', texto: 'Historias que se vienen contigo' }, ...apuntes(g.historias)])
    texto([{ tipo: 'titulo', texto: 'Cuándo ir' }, ...apuntes(g.cuando)])
    texto([{ tipo: 'titulo', texto: 'Antes de salir' }, ...apuntes(g.preparar), { tipo: 'texto', texto: `Precios y requisitos revisados el ${g.revisado.split('-').reverse().join('/')}. Las fuentes están en la página de la guía.` }])
    respiro()
  }

  function ficha(trip: Trip, { ver, antes, fuentes }: Ficha) {
    presenta(trip)
    const bloques = (f: Ficha['ver']) => f.flatMap((x): Bloque[] => [{ tipo: 'subtitulo', texto: x.titulo }, { tipo: 'texto', texto: x.texto }])
    texto([{ tipo: 'titulo', texto: 'Qué ver' }, ...bloques(ver)])
    texto([{ tipo: 'titulo', texto: 'Antes de ir' }, ...bloques(antes)])
    texto([{ tipo: 'titulo', texto: 'De dónde sale' }, ...fuentes.map((f): Bloque => ({ tipo: 'punto', texto: `${f.nombre}. Consultado el ${f.consulta}.` })), { tipo: 'texto', texto: 'Los requisitos cambian: míralos otra vez antes de comprar el vuelo.' }])
  }

  // Con carrusel, la revista es el carrusel: cada lámina ocupa su página entera.
  if (carrusel) {
    const alto = W * 1.25
    carrusel.laminas.forEach((alt, i) => {
      const ruta = rutaCarrusel(carrusel, i)
      poner(alt, (p, n) => {
        const img = imagen(ruta, n)
        if (img) return p.drawImage(img, 0, 0, W, H)
        // Mientras llega, o si no llega, la página dice lo mismo con letras: nunca queda en blanco.
        p.fillStyle = colorDe(slug)
        p.fillRect(0, 0, W, H)
        const { px, lineas } = ajustar(imagenes.get(ruta)?.complete ? alt : 'Un momento…', W - 2 * M, alto - 2 * M, 40, 20, 1.04)
        p.scale(1, H / alto)
        p.fillStyle = CREMA
        p.font = titular(px)
        lineas.forEach((l, k) => p.fillText(l, M, (alto - lineas.length * px * 1.04) / 2 + (k + 0.8) * px * 1.04))
      })
      // Se piden todas al abrir: al pasar la página ya están.
      imagen(ruta, i)
    })
    return paginas
  }
  if (viaje) {
    tapa(viaje)
    if (slug === 'costa-rica-2026') costaRica(viaje)
    else if (fichas[slug]) ficha(viaje, fichas[slug])
    else diario(viaje)
  }
  // La contraportada va siempre detrás de una hoja: si falta una página, la llena la lámina del destino.
  if (paginas.length % 2 === 0) laminaSuelta(slug, viaje!.country)
  contratapa({ slug })
  return paginas
}
