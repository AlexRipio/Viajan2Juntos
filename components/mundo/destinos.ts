import type { V3 } from './gl'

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
/** Animal 3D con esqueleto. pasea: anda en redondo y se para a pastar o a mirar · brinca: salta y descansa · salta: sale del agua en arco · asoma: sube a respirar despacio.
    `ruta`: radios del paseo, o dirección y longitud del salto. */
export type Bicho = { modelo: 'burro' | 'caballo' | 'vaca' | 'bufalo' | 'lobo' | 'rana' | 'delfin' | 'manta' | 'ballena'; en: [number, number]; largo: number; modo: 'pasea' | 'brinca' | 'salta' | 'asoma'; ruta: [number, number]; retraso?: number; para?: number }
export type Bulto = { tipo: 'monte' | 'volcan' | 'cipres' | 'arbol' | 'penon'; en: [number, number]; alto: number; ancho: number; color: string; fruta?: boolean }
export type Destino = { slug: string; lugar: [number, number]; lupa: number; pais: number; suelo: string; figuras: Figura[]; bichos?: Bicho[]; bultos: Bulto[]; nubes?: [number, number][] }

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
    bichos: [{ modelo: 'rana', en: [-.1, -.06], largo: .14, modo: 'brinca', ruta: [.05, .035] }, { modelo: 'delfin', en: [-.3, -.2], largo: .20, modo: 'salta', ruta: [.2, .02], retraso: .1 }],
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
    bichos: [{ modelo: 'burro', en: [.02, -.13], largo: .26, modo: 'pasea', ruta: [.15, .065] }],
    bultos: [monte(.12, .2, .15, .17, '#c98a4d'), monte(-.1, .2, .12, .16, '#c98a4d'), monte(.3, .02, .07, .16, '#eab96c'), monte(-.2, -.12, .05, .13, '#eab96c'), monte(.28, -.2, .06, .15, '#eab96c')],
  },
  {
    slug: 'sevilla', lugar: [-5.95, 37.25], lupa: 9, pais: 3, suelo: '#e2bd62',
    figuras: [
      { lamina: 'sevilla', en: [0, .02], alto: .38, huesos: [{ de: [.47, .72], a: [.47, 0], r: .62, giro: .05, ritmo: 1.5 }] },
    ],
    bichos: [{ modelo: 'caballo', en: [.03, -.07], largo: .29, modo: 'pasea', ruta: [.12, .06] }],
    bultos: [arbol(-.25, .06, .17), arbol(-.31, .01, .15), arbol(.26, .08, .17), arbol(.31, .0, .15), arbol(.2, -.05, .13), arbol(-.18, -.06, .13), arbol(-.14, .18, .14), arbol(.15, .2, .14)],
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
    bichos: [{ modelo: 'delfin', en: [.2, -.2], largo: .24, modo: 'salta', ruta: [.24, .02] }, { modelo: 'delfin', en: [.12, -.25], largo: .20, modo: 'salta', ruta: [.22, .02], retraso: .02 }],
    bultos: [monte(-.08, .16, .17, .15, '#b98f4c'), monte(.2, .17, .2, .17, '#a98247'), monte(-.27, .16, .13, .14, '#b98f4c')],
  },
  {
    slug: 'calpe', lugar: [.12, 38.62], lupa: 11, pais: 3, suelo: '#e2bd62',
    figuras: [{ lamina: 'calpe', en: [.07, -.03], alto: .33 }, palmera(-.17, -.06, .21, .14), palmera(-.25, -.15, .18, .2, true)],
    bichos: [{ modelo: 'delfin', en: [.3, -.16], largo: .22, modo: 'salta', ruta: [-.22, -.05] }, { modelo: 'delfin', en: [.36, -.1], largo: .18, modo: 'salta', ruta: [-.2, -.05], retraso: .03 }],
    bultos: [monte(-.24, .1, .18, .16, '#b98f4c'), monte(-.42, .02, .14, .15, '#a98247'), roble(-.32, -.09, .1)],
  },
  {
    slug: 'asturias-luarca', lugar: [-6.3, 43.25], lupa: 8, pais: 3, suelo: '#86ab4c',
    figuras: [{ lamina: 'asturias-luarca', en: [-.02, .0], alto: .3 }],
    bichos: [{ modelo: 'vaca', en: [-.09, -.13], largo: .25, modo: 'pasea', ruta: [.09, .04] }, { modelo: 'vaca', en: [.18, -.08], largo: .2, modo: 'pasea', ruta: [.05, .03], retraso: .23, para: 9 }],
    bultos: [monte(.34, .08, .24, .16, '#8f9a86'), monte(.46, .0, .17, .15, '#8f9a86'), monte(-.3, -.04, .13, .15, '#64893e'), roble(-.18, .02, .13), roble(-.24, -.14, .14), roble(.32, -.13, .13), roble(.14, .05, .11), roble(-.38, -.13, .12)],
  },
  {
    slug: 'roma-2026', lugar: [12.6, 41.7], lupa: 4.6, pais: 4, suelo: '#e0a856',
    figuras: [{ lamina: 'roma-2026', en: [0, 0], alto: .36 }],
    bichos: [{ modelo: 'lobo', en: [.15, -.1], largo: .2, modo: 'pasea', ruta: [.05, .03] }],
    bultos: [
      { tipo: 'cipres', en: [-.2, .13], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [-.26, .19], alto: .15, ancho: .021, color: '#4d6b34' },
      { tipo: 'cipres', en: [.27, -.12], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [.33, -.16], alto: .14, ancho: .02, color: '#4d6b34' },
      { tipo: 'monte', en: [.06, .17], alto: .13, ancho: .12, color: '#b98a4b' }, { tipo: 'monte', en: [-.08, .24], alto: .11, ancho: .12, color: '#b98a4b' },
      { tipo: 'volcan', en: [.44, -.28], alto: .08, ancho: .07, color: '#8a6a52' },
    ],
  },
  {
    slug: 'italia-2025', lugar: [12.2, 44.9], lupa: 5.5, pais: 4, suelo: '#a5b85a',
    figuras: [{ lamina: 'italia-2025', en: [.06, -.02], alto: .36, modo: 'nada', hunde: .06 }],
    bichos: [{ modelo: 'delfin', en: [.24, -.2], largo: .19, modo: 'salta', ruta: [.2, -.08] }],
    bultos: [monte(-.24, .13, .19, .15, '#d9cdb4'), monte(-.38, .06, .17, .14, '#d9cdb4'), monte(.24, .14, .17, .15, '#d9cdb4'), monte(-.12, .2, .16, .14, '#cbbfa4'), monte(.1, .21, .17, .14, '#cbbfa4'),
      { tipo: 'cipres', en: [-.2, -.09], alto: .15, ancho: .021, color: '#4d6b34' }, { tipo: 'cipres', en: [-.27, -.05], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [-.16, -.17], alto: .13, ancho: .02, color: '#4d6b34' }],
  },
  {
    slug: 'sri-lanka-2025', lugar: [80.75, 7.45], lupa: 12, pais: 5, suelo: '#7fae4e',
    figuras: [{ lamina: 'sri-lanka-2025', en: [0, .02], alto: .3 }, palmera(-.2, .08, .24, .1), palmera(.22, .03, .25, .16, true), palmera(-.18, -.17, .19, .22, true), palmera(-.02, .26, .2, .32)],
    bichos: [{ modelo: 'bufalo', en: [.03, -.12], largo: .22, modo: 'pasea', ruta: [.11, .045] }, { modelo: 'ballena', en: [.36, -.13], largo: .36, modo: 'asoma', ruta: [-.2, -.05] }],
    bultos: [monte(.05, .12, .15, .12, '#5f8f45'), monte(-.08, .15, .11, .11, '#6d9c48')],
  },
  {
    slug: 'filipinas-2024', lugar: [121.8, 11.6], lupa: 5, pais: 6, suelo: '#8bb653',
    figuras: [{ lamina: 'filipinas-2024', en: [-.24, .03], alto: .19, modo: 'nada', hunde: .12 }, palmera(-.03, .22, .2, .1), palmera(.12, -.02, .2, .22), palmera(.24, -.12, .21, .28, true)],
    bichos: [{ modelo: 'manta', en: [-.2, -.16], largo: .30, modo: 'salta', ruta: [.24, .03] }, { modelo: 'delfin', en: [.4, .06], largo: .18, modo: 'salta', ruta: [-.2, .02], retraso: .1 }],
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
