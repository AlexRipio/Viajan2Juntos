import type { V3 } from './gl'
import type { Especie, Punto } from './guion'

/* Cada destino es una escena plantada en su sitio real del planeta.
   Las posiciones van en «pasos» este/norte desde el centro de la escena; 1 es el radio del planeta. */
export type Hueso = { de: [number, number]; a: [number, number]; r: number; giro: number; ritmo: number; fase?: number; /** Gesto de pájaro: gira de golpe, se queda mirando y vuelve. */ mira?: true }
export type Figura = {
  lamina: string
  en: [number, number]
  alto: number
  huesos?: Hueso[]
  /** nada: flota y cabecea en el agua; con `ruta`, además la recorre. */
  modo?: 'nada'
  ruta?: [number, number]
  hunde?: number
  retraso?: number
  espejo?: boolean
}
/** Animal 3D con esqueleto. `ruta` es lo que hace y por dónde (guion.ts). `sigue`: a qué otro animal de la lista acompaña, con el mismo reloj y las mismas paradas.
    `retraso`: segundos de ventaja en el recorrido. `foto`: segundo que se ve con las animaciones desactivadas. */
export type Bicho = { modelo: Especie; largo: number; modo: 'tierra' | 'mar' | 'aire'; ruta: Punto[]; retraso?: number; sigue?: number; alto?: number; foto?: number }
export type Bulto = { tipo: 'monte' | 'volcan' | 'cipres' | 'arbol' | 'penon'; en: [number, number]; alto: number; ancho: number; color: string; fruta?: boolean }
export type Destino = { slug: string; lugar: [number, number]; lupa: number; pais: number; suelo: string; figuras: Figura[]; bichos?: Bicho[]; bultos: Bulto[]; nubes?: [number, number][] }

/** Varios de la misma especie en fila o en bandada: el primero marca el reloj y los demás van detrás. */
const fila = (desde: number, cuantos: number, hueco: number, b: Bicho): Bicho[] => Array.from({ length: cuantos }, (_, i) => i ? { ...b, sigue: desde, retraso: (b.retraso ?? 0) - i * hueco, largo: b.largo * (1 - .1 * (i % 3)), alto: b.alto && b.alto + .05 * (i % 2 ? 1 : -1) } : b)

const palmera = (e: number, n: number, alto: number, retraso: number, espejo = false): Figura => ({
  lamina: 'santa-teresa', en: [e, n], alto, retraso, espejo,
  huesos: [
    { de: [.48, 1], a: [.5, .3], r: 1.4, giro: .05, ritmo: 1.1, fase: retraso * 9 },
    { de: [.47, .38], a: [.02, .4], r: .2, giro: .1, ritmo: 1.7, fase: retraso * 7 },
    { de: [.55, .38], a: [.97, .42], r: .22, giro: -.1, ritmo: 1.5, fase: retraso * 5 },
  ],
})
const arbol = (e: number, n: number, alto = .13): Bulto => ({ tipo: 'arbol', en: [e, n], alto, ancho: alto * .36, color: '#4f7f35', fruta: true })
const roble = (e: number, n: number, alto = .13): Bulto => ({ ...arbol(e, n, alto), color: '#5d8636', fruta: false })
const monte = (e: number, n: number, alto: number, ancho: number, color: string): Bulto => ({ tipo: 'monte', en: [e, n], alto, ancho, color })

/* En orden de oeste a este: cada paso a la derecha avanza hacia el este hasta dar la vuelta al mundo. */
export const destinos: Destino[] = [
  {
    slug: 'costa-rica-2026', lugar: [-84.15, 9.75], lupa: 11, pais: 1, suelo: '#7fae4e',
    figuras: [
      {
        lamina: 'costa-rica-2026', en: [.07, -.06], alto: .43,
        huesos: [
          { de: [.5, .4], a: [.93, .16], r: .5, giro: .13, ritmo: .62, mira: true },
          { de: [.38, .62], a: [.27, 1], r: .16, giro: .16, ritmo: .45, fase: 3, mira: true },
          { de: [.36, .55], a: [.08, .3], r: .22, giro: .06, ritmo: 1.1, fase: 1 },
          { de: [.66, .66], a: [.92, .85], r: .2, giro: .07, ritmo: 1.4, fase: 2 },
        ],
      },
      palmera(-.36, .12, .27, .12), palmera(-.27, .02, .22, .2, true), palmera(.36, -.2, .26, .26), palmera(.45, -.13, .2, .32, true),
    ],
    bichos: [
      { modelo: 'rana', largo: .13, modo: 'tierra', ruta: [[-.1, .0, 'quieto', 2.2], [-.045, -.03, 'quieto', 1.6], [.01, -.065, 'quieto', 2.4], [-.04, -.02, 'quieto', 1.4]], foto: 1 },
      { modelo: 'cocodrilo', largo: .2, modo: 'tierra', ruta: [[.15, -.175, 'bosteza', 5], [.1, -.15], [.1, -.115], [.15, -.13, 'quieto', 5]] },
      ...fila(2, 3, .55, { modelo: 'delfin', largo: .19, modo: 'mar', ruta: [[-.1, -.2, 'salta'], [-.28, -.17], [-.42, -.24], [-.3, -.33, 'salta'], [-.08, -.34]], retraso: 1.2 }),
    ],
    bultos: [
      { tipo: 'volcan', en: [-.17, .17], alto: .21, ancho: .16, color: '#8a6a52' },
      { tipo: 'monte', en: [.02, .15], alto: .12, ancho: .13, color: '#5f8f45' },
      { tipo: 'monte', en: [.17, .03], alto: .13, ancho: .13, color: '#5f8f45' },
      { tipo: 'monte', en: [.27, -.07], alto: .1, ancho: .11, color: '#6d9c48' },
    ],
  },
  {
    slug: 'marrakech-desierto', lugar: [-7.4, 31.6], lupa: 6, pais: 2, suelo: '#e3a85e',
    figuras: [{ lamina: 'marrakech-desierto', en: [.02, .02], alto: .33 }, palmera(-.27, .09, .24, .1), palmera(-.2, .17, .19, .2, true), palmera(.33, .1, .22, .26)],
    bichos: [
      { modelo: 'camello', largo: .27, modo: 'tierra', ruta: [[.05, -.1, 'mira', 4.6], [-.03, -.17], [-.12, -.2, 'tumba', 13.3], [-.1, -.3], [.04, -.32, 'mira', 4.6], [.13, -.2]], retraso: 1.5, foto: 1 },
      { modelo: 'camello', largo: .23, modo: 'tierra', sigue: 0, ruta: [[.2, -.09, 'quieto', 4.6], [.15, -.1], [.15, -.115, 'tumba', 13.3], [.17, -.2], [.25, -.27, 'quieto', 4.6], [.28, -.17]] },
      { modelo: 'burro', largo: .16, modo: 'tierra', ruta: [[-.17, -.05, 'come', 6], [-.12, -.075], [-.08, -.05, 'quieto', 3.3], [-.13, -.03]] },
    ],
    bultos: [monte(.12, .2, .15, .17, '#c98a4d'), monte(-.1, .2, .12, .16, '#c98a4d'), monte(.3, .02, .07, .16, '#eab96c'), monte(-.24, .0, .05, .1, '#eab96c'), monte(.4, -.2, .06, .14, '#eab96c')],
  },
  {
    slug: 'sevilla', lugar: [-5.95, 37.25], lupa: 9, pais: 3, suelo: '#e2bd62',
    figuras: [
      { lamina: 'sevilla', en: [0, .02], alto: .38, huesos: [{ de: [.47, .72], a: [.47, 0], r: .62, giro: .05, ritmo: 1.5 }] },
    ],
    bichos: [
      { modelo: 'caballo', largo: .26, modo: 'tierra', ruta: [[-.05, -.07, 'come', 6], [.02, -.115], [.12, -.065], [.27, -.05, 'quieto', 2.6, 'corre'], [.2, -.015], [.06, -.03], [-.06, -.02]], retraso: 4.5 },
      ...fila(1, 2, 1.3, { modelo: 'halcon', largo: .15, modo: 'aire', alto: .42, ruta: [[-.3, .05], [-.05, -.12], [.2, -.05], [.36, .1], [.1, .2], [-.12, .12]] }),
    ],
    bultos: [arbol(-.25, .06, .17), arbol(-.31, .01, .15), arbol(.27, .1, .17), arbol(.36, .06, .15), arbol(.43, .0, .13), arbol(-.18, -.06, .13), arbol(-.14, .18, .14), arbol(.15, .2, .14)],
  },
  {
    slug: 'malaga', lugar: [-4.3, 36.75], lupa: 9, pais: 3, suelo: '#e2bd62',
    figuras: [
      {
        lamina: 'malaga', en: [0, -.04], alto: .33,
        huesos: [{ de: [.62, .64], a: [.66, .24], r: .13, giro: .13, ritmo: 6.3 }, { de: [.6, .6], a: [.57, .4], r: .08, giro: -.16, ritmo: 8.9, fase: 1 }],
      },
      palmera(-.24, .04, .25, .1), palmera(.24, .05, .27, .16, true), palmera(-.36, .0, .19, .28, true),
    ],
    bichos: [
      { modelo: 'cabra', largo: .14, modo: 'tierra', ruta: [[-.15, -.03, 'come', 5.8], [-.21, -.045], [-.29, -.035, 'quieto', 3], [-.22, -.01]] },
      ...fila(1, 2, .5, { modelo: 'delfin', largo: .17, modo: 'mar', ruta: [[.06, -.11, 'salta'], [.2, -.14], [.34, -.13, 'salta'], [.44, -.08], [.3, -.085], [.15, -.09]], retraso: 3.4 }),
      ...fila(3, 3, .7, { modelo: 'gaviota', largo: .075, modo: 'aire', alto: .33, ruta: [[-.2, .0], [.05, -.14], [.3, -.1], [.32, .06], [.08, .1], [-.05, .02]] }),
    ],
    bultos: [monte(-.08, .16, .17, .15, '#b98f4c'), monte(.2, .17, .2, .17, '#a98247'), monte(-.27, .16, .13, .14, '#b98f4c')],
  },
  {
    slug: 'calpe', lugar: [.12, 38.62], lupa: 11, pais: 3, suelo: '#e2bd62',
    figuras: [{ lamina: 'calpe', en: [.07, -.03], alto: .33 }, palmera(-.17, -.06, .21, .14), palmera(-.25, -.15, .18, .2, true)],
    bichos: [
      { modelo: 'cabra', largo: .13, modo: 'tierra', ruta: [[-.2, -.13, 'come', 5.8], [-.28, -.17], [-.36, -.23, 'quieto', 3], [-.33, -.17], [-.26, -.13]] },
      ...fila(1, 3, .5, { modelo: 'delfin', largo: .19, modo: 'mar', ruta: [[.12, -.15, 'salta'], [-.04, -.21], [.05, -.27], [.27, -.24, 'salta'], [.42, -.16], [.3, -.1]], retraso: 1.5 }),
      ...fila(4, 3, .8, { modelo: 'gaviota', largo: .075, modo: 'aire', alto: .36, ruta: [[-.12, .02], [.05, -.16], [.27, -.1], [.33, .06], [.14, .14], [-.03, .1]] }),
    ],
    bultos: [monte(-.24, .1, .18, .16, '#b98f4c'), monte(-.42, .02, .14, .15, '#a98247'), roble(-.32, -.09, .1)],
  },
  {
    slug: 'asturias-luarca', lugar: [-6.3, 43.25], lupa: 8, pais: 3, suelo: '#86ab4c',
    figuras: [{ lamina: 'asturias-luarca', en: [-.02, .0], alto: .3 }],
    bichos: [
      { modelo: 'vaca', largo: .22, modo: 'tierra', ruta: [[-.05, -.1, 'come', 6], [.02, -.16], [.0, -.24, 'quieto', 3.4], [-.07, -.24], [-.1, -.16]], retraso: 1 },
      { modelo: 'vaca', largo: .12, modo: 'tierra', sigue: 0, ruta: [[.11, -.08, 'come', 6], [.14, -.13], [.13, -.21, 'come', 3.4], [.08, -.27], [.09, -.17]] },
      { modelo: 'ciervo', largo: .19, modo: 'tierra', ruta: [[.26, -.11, 'come', 7, 'corre'], [.36, -.22], [.28, -.34, 'quieto', 3.3], [.22, -.3], [.24, -.19]], retraso: 3 },
      ...fila(3, 2, .9, { modelo: 'gaviota', largo: .07, modo: 'aire', alto: .33, ruta: [[-.36, -.05], [-.12, -.12], [.12, -.06], [.2, .1], [-.05, .14], [-.28, .1]] }),
    ],
    bultos: [monte(.34, .08, .24, .16, '#8f9a86'), monte(.46, .0, .17, .15, '#8f9a86'), monte(-.3, -.04, .13, .15, '#64893e'), roble(-.18, .02, .13), roble(-.24, -.14, .14), roble(.32, -.13, .13), roble(.14, .05, .11), roble(-.38, -.13, .12)],
  },
  {
    slug: 'roma-2026', lugar: [12.6, 41.7], lupa: 4.6, pais: 4, suelo: '#e0a856',
    figuras: [{ lamina: 'roma-2026', en: [0, 0], alto: .36 }],
    bichos: [
      { modelo: 'lobo', largo: .16, modo: 'tierra', ruta: [[.08, -.035, 'olfatea', 4], [.13, -.065], [.195, -.105, 'quieto', 3.3], [.21, -.075], [.14, -.03]], retraso: 1 },
      { modelo: 'lobo', largo: .075, modo: 'tierra', sigue: 0, ruta: [[.155, -.07, 'quieto', 4], [.205, -.1], [.265, -.14, 'olfatea', 3.3], [.285, -.11], [.215, -.06]] },
      { modelo: 'lobo', largo: .07, modo: 'tierra', sigue: 0, ruta: [[.01, -.015, 'olfatea', 4], [.06, -.045], [.12, -.085, 'quieto', 3.3], [.14, -.055], [.07, -.01]] },
      ...fila(3, 2, .5, { modelo: 'delfin', largo: .15, modo: 'mar', ruta: [[-.04, -.13, 'salta'], [-.1, -.1], [-.13, -.17], [-.04, -.21], [.05, -.21, 'salta']], retraso: 1 }),
      ...fila(5, 2, 1, { modelo: 'gaviota', largo: .07, modo: 'aire', alto: .4, ruta: [[-.22, .0], [.0, -.13], [.24, -.04], [.26, .12], [.0, .16], [-.18, .1]] }),
    ],
    bultos: [
      { tipo: 'cipres', en: [-.2, .13], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [-.26, .19], alto: .15, ancho: .021, color: '#4d6b34' },
      { tipo: 'cipres', en: [.36, -.12], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [.4, -.17], alto: .14, ancho: .02, color: '#4d6b34' },
      { tipo: 'monte', en: [.06, .17], alto: .13, ancho: .12, color: '#b98a4b' }, { tipo: 'monte', en: [-.08, .24], alto: .11, ancho: .12, color: '#b98a4b' },
      { tipo: 'volcan', en: [.44, -.28], alto: .08, ancho: .07, color: '#8a6a52' },
    ],
  },
  {
    slug: 'italia-2025', lugar: [12.2, 44.9], lupa: 5.5, pais: 4, suelo: '#a5b85a',
    figuras: [{ lamina: 'italia-2025', en: [.06, -.02], alto: .36, modo: 'nada', hunde: .06 }],
    bichos: [
      { modelo: 'ciervo', largo: .18, modo: 'tierra', ruta: [[-.1, -.03, 'come', 7], [-.05, -.07], [.02, -.13, 'quieto', 3.3, 'corre'], [.0, -.08], [-.05, -.03]], retraso: 1 },
      { modelo: 'zorro', largo: .13, modo: 'tierra', ruta: [[.11, -.2, 'come', 5], [.18, -.25], [.25, -.3, 'quieto', 3.3, 'corre'], [.21, -.25], [.14, -.19]] },
      { modelo: 'delfin', largo: .14, modo: 'mar', ruta: [[.17, -.1, 'salta'], [.25, -.15], [.34, -.22, 'salta'], [.32, -.17], [.22, -.08], [.15, -.06]], retraso: .5 },
      ...fila(3, 3, .8, { modelo: 'gaviota', largo: .07, modo: 'aire', alto: .36, ruta: [[-.18, .0], [.02, -.14], [.26, -.1], [.32, .06], [.1, .12], [-.08, .1]] }),
    ],
    bultos: [monte(-.24, .13, .19, .15, '#d9cdb4'), monte(-.38, .06, .17, .14, '#d9cdb4'), monte(.24, .14, .17, .15, '#d9cdb4'), monte(-.12, .2, .16, .14, '#cbbfa4'), monte(.1, .21, .17, .14, '#cbbfa4'),
      { tipo: 'cipres', en: [-.2, -.09], alto: .15, ancho: .021, color: '#4d6b34' }, { tipo: 'cipres', en: [-.27, -.05], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [-.16, -.17], alto: .13, ancho: .02, color: '#4d6b34' }],
  },
  {
    slug: 'albania', lugar: [19.95, 40.35], lupa: 8, pais: 7, suelo: '#a9b55c',
    figuras: [{ lamina: 'albania', en: [-.17, -.13], alto: .27, modo: 'nada', hunde: .1 }],
    bichos: [
      { modelo: 'cabra', largo: .14, modo: 'tierra', ruta: [[.13, -.07, 'come', 5.8], [.19, -.1], [.25, -.07, 'quieto', 3], [.19, -.03]] },
      { modelo: 'burro', largo: .17, modo: 'tierra', ruta: [[.07, .06, 'come', 6], [.12, .03], [.17, .06, 'quieto', 3.3], [.11, .09]], retraso: 2 },
      ...fila(2, 2, .5, { modelo: 'delfin', largo: .16, modo: 'mar', ruta: [[-.3, .02, 'salta'], [-.36, -.08], [-.34, -.2, 'salta'], [-.44, -.12], [-.4, .02]], retraso: 1.5 }),
      ...fila(4, 3, .8, { modelo: 'gaviota', largo: .07, modo: 'aire', alto: .36, ruta: [[-.3, .0], [-.05, -.16], [.2, -.08], [.24, .1], [.0, .16], [-.2, .1]] }),
    ],
    bultos: [monte(.06, .19, .17, .14, '#8f9a86'), monte(.2, .17, .22, .16, '#8f9a86'), monte(.3, .06, .16, .14, '#a59a72'), { tipo: 'cipres', en: [.03, -.03], alto: .14, ancho: .021, color: '#4d6b34' }, { tipo: 'cipres', en: [.0, .04], alto: .16, ancho: .023, color: '#4d6b34' }, roble(.1, -.15, .1), roble(.29, -.04, .11)],
  },
  {
    slug: 'estambul', lugar: [29, 41.05], lupa: 8, pais: 8, suelo: '#d9b566',
    figuras: [{ lamina: 'estambul', en: [0, 0], alto: .33 }],
    bichos: [
      ...fila(0, 3, .5, { modelo: 'delfin', largo: .15, modo: 'mar', ruta: [[-.02, .2, 'salta'], [.1, .24], [.2, .21, 'salta'], [.14, .29], [.0, .29]], retraso: 1.4 }),
      ...fila(3, 4, .7, { modelo: 'gaviota', largo: .075, modo: 'aire', alto: .38, ruta: [[-.28, .0], [-.02, -.14], [.24, -.06], [.27, .1], [.02, .16], [-.2, .1]] }),
    ],
    bultos: [{ tipo: 'cipres', en: [-.27, .03], alto: .16, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [.28, .0], alto: .15, ancho: .022, color: '#4d6b34' }, monte(.34, -.1, .12, .14, '#b98f4c')],
  },
  {
    slug: 'sri-lanka-2025', lugar: [80.75, 7.45], lupa: 12, pais: 5, suelo: '#7fae4e',
    figuras: [{ lamina: 'sri-lanka-2025', en: [0, .02], alto: .3 }, palmera(-.2, .08, .24, .1), palmera(.22, .03, .25, .16, true), palmera(-.18, -.17, .19, .22, true), palmera(-.02, .26, .2, .32)],
    bichos: [
      { modelo: 'elefante', largo: .235, modo: 'tierra', ruta: [[.09, -.085, 'come', 3.4], [.13, -.16], [.07, -.235, 'ducha', 5.5], [.0, -.225], [-.02, -.155, 'orejas', 3.4], [.02, -.09]], retraso: 1.2, foto: 1 },
      { modelo: 'elefantito', largo: .125, modo: 'tierra', sigue: 0, ruta: [[-.05, -.09, 'orejas', 3.4], [-.01, -.12], [.03, -.13, 'orejas', 5.5], [.09, -.12], [.13, -.17, 'come', 3.4], [.06, -.25], [-.04, -.2]] },
      { modelo: 'pavo', largo: .13, modo: 'tierra', ruta: [[-.14, -.07, 'cola', 6], [-.165, -.12], [-.14, -.17, 'quieto', 2.6], [-.13, -.12]], foto: 0 },
      { modelo: 'ballena', largo: .38, modo: 'mar', ruta: [[.42, -.14, 'sopla'], [.36, -.3], [.12, -.42], [-.1, -.42, 'sopla'], [.0, -.52], [.3, -.48], [.5, -.3]], retraso: -3 },
    ],
    bultos: [monte(.05, .12, .15, .12, '#5f8f45'), monte(-.08, .15, .11, .11, '#6d9c48')],
  },
  {
    slug: 'filipinas-2024', lugar: [121.8, 11.6], lupa: 5, pais: 6, suelo: '#8bb653',
    figuras: [{ lamina: 'filipinas-2024', en: [-.24, .03], alto: .19, modo: 'nada', hunde: .12 }, palmera(-.03, .22, .2, .1), palmera(.12, -.02, .2, .22), palmera(.24, -.12, .21, .28, true)],
    bichos: [
      { modelo: 'manta', largo: .26, modo: 'mar', ruta: [[-.34, -.07, 'salta'], [-.37, -.17], [-.46, -.2], [-.52, -.11], [-.44, -.03]], retraso: -1 },
      ...fila(1, 5, .5, { modelo: 'pezrayas', largo: .085, modo: 'mar', ruta: [[-.08, -.14, 'salta'], [-.14, -.17], [-.2, -.24, 'salta'], [-.15, -.29], [-.04, -.24, 'salta'], [-.02, -.18]], retraso: 2 }),
      ...fila(6, 2, .5, { modelo: 'delfin', largo: .17, modo: 'mar', ruta: [[.42, -.05, 'salta'], [.36, .05], [.46, .1], [.56, .0], [.5, -.14, 'salta']] }),
      { modelo: 'bufalo', largo: .13, modo: 'tierra', ruta: [[.17, -.32, 'come', 6], [.22, -.36], [.29, -.34, 'quieto', 3.3], [.24, -.31]] },
    ],
    bultos: [
      { tipo: 'volcan', en: [.11, .1], alto: .13, ancho: .085, color: '#8a6a52' },
      { tipo: 'monte', en: [-.02, .36], alto: .1, ancho: .09, color: '#679247' },
      { tipo: 'monte', en: [.25, -.24], alto: .08, ancho: .08, color: '#679247' },
    ],
  },
]

export const nubes: { en: V3; tam: number }[] = [
  { en: [-.62, 1.17, -.3], tam: .085 }, { en: [.62, 1.14, -.32], tam: .1 }, { en: [1.08, 1.04, -.3], tam: .075 }, { en: [-1.1, 1.05, -.25], tam: .08 },
]
