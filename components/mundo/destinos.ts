import type { V3 } from './gl'

/* Cada destino es una escena plantada en su sitio real del planeta.
   Las posiciones van en «pasos» este/norte desde el centro de la escena; 1 es el radio del planeta. */
export type Hueso = { de: [number, number]; a: [number, number]; r: number; giro: number; ritmo: number; fase?: number }
export type Figura = {
  lamina: string
  en: [number, number]
  alto: number
  trozo?: [number, number, number, number]
  huesos?: Hueso[]
  /** posada: de pie en el suelo · camina: va y viene por `ruta` · nada: metida en el agua, recorre `ruta` · vuela: en el aire · salta: sale del agua y vuelve a caer */
  modo?: 'posada' | 'camina' | 'nada' | 'vuela' | 'salta'
  ruta?: [number, number]
  altura?: number
  hunde?: number
  retraso?: number
  /** Agua dibujada en la lámina: 1, cae y corre; 2, solo ondea. */
  corre?: 1 | 2
  espejo?: boolean
}
export type Bulto = { tipo: 'monte' | 'volcan' | 'cipres' | 'arbol' | 'penon'; en: [number, number]; alto: number; ancho: number; color: string; fruta?: boolean }
export type Destino = { slug: string; lugar: [number, number]; lupa: number; pais: number; suelo: string; figuras: Figura[]; bultos: Bulto[]; nubes?: [number, number][] }

const palmera = (e: number, n: number, alto: number, retraso: number, espejo = false): Figura => ({
  lamina: 'santa-teresa', en: [e, n], alto, retraso, espejo,
  huesos: [
    { de: [.48, 1], a: [.5, .3], r: 1.4, giro: .05, ritmo: 1.1, fase: retraso * 9 },
    { de: [.47, .38], a: [.02, .4], r: .2, giro: .1, ritmo: 1.7, fase: retraso * 7 },
    { de: [.55, .38], a: [.97, .42], r: .22, giro: -.1, ritmo: 1.5, fase: retraso * 5 },
  ],
})
const sardina = (e: number, n: number, retraso: number, espejo = false, alto = .075): Figura => ({
  lamina: 'malaga', en: [e, n], alto, trozo: [.1, .005, .9, .305], modo: 'salta', ruta: [.2, 0], altura: .14 + alto * .8, retraso, espejo,
  huesos: [{ de: [.45, .5], a: [1, .4], r: .5, giro: .28, ritmo: 13 }, { de: [.45, .5], a: [0, .6], r: .5, giro: -.12, ritmo: 13 }],
})

/* Una pata: gira desde la cadera; las del mismo lado van a destiempo. */
const pata = (x: number, y: number, pie: number, r: number, fase: number): Hueso => ({ de: [x, y], a: [pie, 1], r, giro: .2, ritmo: 3.4, fase })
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
          { de: [.5, .33], a: [.02, .06], r: .3, giro: .09, ritmo: 1.3 },
          { de: [.86, .55], a: [.97, .87], r: .13, giro: .09, ritmo: 2.1 },
          { de: [.42, .72], a: [.14, .5], r: .2, giro: .06, ritmo: 1.1, fase: 1 },
          { de: [.62, .25], a: [.72, .03], r: .2, giro: .07, ritmo: 1.4, fase: 2 },
        ],
      },
      {
        lamina: 'alajuela-bajos-del-toro', en: [.24, .1], alto: .15, modo: 'vuela', ruta: [.1, .05], altura: .3, retraso: .3,
        huesos: [
          { de: [.42, .5], a: [.48, .02], r: .16, giro: .42, ritmo: 34 },
          { de: [.46, .54], a: [.98, .2], r: .17, giro: -.42, ritmo: 34 },
          { de: [.55, .62], a: [.92, .55], r: .13, giro: .1, ritmo: 3 },
        ],
      },
      palmera(-.36, .12, .27, .12), palmera(-.27, .02, .22, .2, true), palmera(.36, -.2, .26, .26), palmera(.45, -.13, .2, .32, true),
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
    figuras: [
      {
        lamina: 'marrakech-desierto', en: [.04, -.07], alto: .33, modo: 'camina', ruta: [.1, 0], espejo: true,
        huesos: [
          { de: [.7, .32], a: [.95, .1], r: .3, giro: .07, ritmo: 1.7 },
          pata(.56, .5, .56, .13, 0), pata(.13, .5, .15, .1, 1.6), pata(.06, .52, .04, .06, 3.2),
        ],
      },
      palmera(-.21, .07, .24, .1), palmera(-.14, .15, .19, .2, true), palmera(.33, .1, .22, .26),
    ],
    bultos: [monte(.12, .2, .15, .17, '#c98a4d'), monte(-.1, .2, .12, .16, '#c98a4d'), monte(.3, .02, .07, .16, '#eab96c'), monte(-.2, -.12, .05, .13, '#eab96c'), monte(.28, -.2, .06, .15, '#eab96c')],
  },
  {
    slug: 'sevilla', lugar: [-5.95, 37.25], lupa: 9, pais: 3, suelo: '#e2bd62',
    figuras: [
      {
        lamina: 'sevilla', en: [0, -.03], alto: .42,
        huesos: [
          { de: [.46, .6], a: [.5, .02], r: .5, giro: .07, ritmo: 1.2 }, { de: [.4, .3], a: [.02, .22], r: .2, giro: .09, ritmo: 1.9, fase: 1 },
          { de: [.6, .3], a: [.96, .2], r: .2, giro: -.09, ritmo: 1.6 }, { de: [.45, .45], a: [.04, .45], r: .14, giro: .08, ritmo: 2.1, fase: 2 },
        ],
      },
    ],
    bultos: [arbol(-.25, .06, .17), arbol(-.31, .01, .15), arbol(.26, .08, .17), arbol(.31, .0, .15), arbol(.2, -.05, .13), arbol(-.18, -.06, .13), arbol(-.14, .18, .14), arbol(.15, .2, .14)],
  },
  {
    slug: 'malaga', lugar: [-4.3, 36.75], lupa: 9, pais: 3, suelo: '#e2bd62',
    figuras: [sardina(-.02, -.12, .05, false, .15), sardina(.24, -.16, .17, true, .13), sardina(-.27, -.17, .11, true, .12), palmera(-.2, .02, .25, .1), palmera(.1, .05, .27, .16, true), palmera(.28, .03, .22, .22), palmera(-.36, .0, .19, .28, true)],
    bultos: [monte(-.08, .16, .17, .15, '#b98f4c'), monte(.2, .17, .2, .17, '#a98247'), monte(-.27, .16, .13, .14, '#b98f4c')],
  },
  {
    slug: 'calpe', lugar: [.12, 38.62], lupa: 11, pais: 3, suelo: '#e2bd62',
    figuras: [
      {
        lamina: 'calpe', en: [.25, -.1], alto: .36, modo: 'nada', ruta: [.05, .02], hunde: .36,
        huesos: [
          { de: [.36, .24], a: [.02, .95], r: .16, giro: .16, ritmo: 1.6 }, { de: [.64, .24], a: [.98, .95], r: .16, giro: -.16, ritmo: 1.6 },
          { de: [.42, .4], a: [.02, .32], r: .1, giro: .16, ritmo: 2.7, fase: 1 }, { de: [.58, .4], a: [.98, .32], r: .1, giro: -.16, ritmo: 2.7 },
          { de: [.45, .2], a: [.32, 0], r: .1, giro: .14, ritmo: 2.2 }, { de: [.55, .2], a: [.68, 0], r: .1, giro: -.14, ritmo: 2.2, fase: 1 },
        ],
      },
      palmera(-.13, -.06, .21, .14), palmera(-.21, -.15, .18, .2, true), sardina(.05, -.27, .3), sardina(.42, .08, .42, true),
    ],
    bultos: [{ tipo: 'penon', en: [-.01, .0], alto: .25, ancho: .13, color: '#c7a886' }, monte(-.24, .1, .18, .16, '#b98f4c'), monte(-.42, .02, .14, .15, '#a98247'), roble(-.32, -.09, .1)],
  },
  {
    slug: 'asturias-luarca', lugar: [-6.3, 43.25], lupa: 8, pais: 3, suelo: '#86ab4c',
    figuras: [
      {
        lamina: 'asturias-luarca', en: [0, -.08], alto: .29, modo: 'camina', ruta: [.11, .01],
        huesos: [{ de: [.27, .3], a: [.02, .25], r: .34, giro: .08, ritmo: 1.5 }, pata(.34, .6, .3, .11, 0), pata(.47, .62, .47, .07, 3.1), pata(.69, .62, .7, .08, 1.5), pata(.89, .6, .9, .1, 4.6)],
      },
      sardina(-.42, .1, .2), sardina(.44, .16, .5, true),
    ],
    bultos: [monte(.28, .0, .22, .16, '#8f9a86'), monte(.42, -.03, .17, .15, '#8f9a86'), monte(-.3, -.04, .13, .15, '#64893e'), roble(-.18, .02, .13), roble(-.24, -.14, .14), roble(.2, -.16, .13), roble(.14, .05, .11), roble(-.38, -.13, .12)],
  },
  {
    slug: 'roma-2026', lugar: [12.6, 41.7], lupa: 4.6, pais: 4, suelo: '#e0a856',
    figuras: [{ lamina: 'roma-2026', en: [0, -.02], alto: .38, corre: 1 }, sardina(-.4, -.1, .3), sardina(.42, -.3, .5, true)],
    bultos: [
      { tipo: 'cipres', en: [-.2, .13], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [-.26, .19], alto: .15, ancho: .021, color: '#4d6b34' },
      { tipo: 'cipres', en: [.27, -.12], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [.33, -.16], alto: .14, ancho: .02, color: '#4d6b34' },
      { tipo: 'monte', en: [.06, .17], alto: .13, ancho: .12, color: '#b98a4b' }, { tipo: 'monte', en: [-.08, .24], alto: .11, ancho: .12, color: '#b98a4b' },
      { tipo: 'volcan', en: [.44, -.28], alto: .08, ancho: .07, color: '#8a6a52' },
    ],
  },
  {
    slug: 'italia-2025', lugar: [12.2, 44.9], lupa: 5.5, pais: 4, suelo: '#a5b85a',
    figuras: [
      { lamina: 'italia-2025', en: [0, -.01], alto: .45, corre: 2, huesos: [{ de: [.36, .36], a: [.22, .74], r: .12, giro: .06, ritmo: 1.3 }, { de: [.66, .36], a: [.8, .74], r: .12, giro: -.06, ritmo: 1.3 }] },
      sardina(.24, -.2, .3), sardina(-.2, -.24, .5, true),
    ],
    bultos: [monte(-.24, .13, .19, .15, '#d9cdb4'), monte(-.38, .06, .17, .14, '#d9cdb4'), monte(.24, .14, .17, .15, '#d9cdb4'), monte(-.12, .2, .16, .14, '#cbbfa4'), monte(.1, .21, .17, .14, '#cbbfa4'),
      { tipo: 'cipres', en: [-.2, -.09], alto: .15, ancho: .021, color: '#4d6b34' }, { tipo: 'cipres', en: [-.27, -.05], alto: .17, ancho: .023, color: '#4d6b34' }, { tipo: 'cipres', en: [-.16, -.17], alto: .13, ancho: .02, color: '#4d6b34' }],
  },
  {
    slug: 'sri-lanka-2025', lugar: [80.75, 7.45], lupa: 12, pais: 5, suelo: '#7fae4e',
    figuras: [
      {
        lamina: 'sri-lanka-2025', en: [0, -.05], alto: .3, modo: 'camina', ruta: [.07, .01],
        huesos: [
          { de: [.17, .42], a: [.03, .1], r: .2, giro: .22, ritmo: 1.5 }, pata(.36, .55, .3, .1, 0), pata(.48, .6, .49, .07, 3.1), pata(.78, .62, .77, .08, 1.5), pata(.86, .6, .96, .1, 4.6),
          { de: [.88, .32], a: [.98, .62], r: .09, giro: .3, ritmo: 2.3 },
        ],
      },
      palmera(-.2, .08, .24, .1), palmera(.22, .03, .25, .16, true), palmera(-.18, -.17, .19, .22, true), palmera(.23, -.17, .21, .28), palmera(-.02, .26, .2, .32),
      sardina(-.42, -.02, .3), sardina(.44, -.06, .5, true),
    ],
    bultos: [monte(.05, .12, .15, .12, '#5f8f45'), monte(-.08, .15, .11, .11, '#6d9c48')],
  },
  {
    slug: 'filipinas-2024', lugar: [121.8, 11.6], lupa: 5, pais: 6, suelo: '#8bb653',
    figuras: [
      {
        lamina: 'filipinas-2024', en: [-.31, .07], alto: .155, modo: 'nada', ruta: [.08, .03], hunde: .3,
        huesos: [
          { de: [.17, .5], a: [.42, .95], r: .3, giro: .5, ritmo: 1.9 },
          { de: [.82, .7], a: [.87, .92], r: .2, giro: .4, ritmo: 1.9, fase: 1.4 },
          { de: [.22, .32], a: [.02, .28], r: .3, giro: .13, ritmo: 1.9, fase: .8 },
        ],
      },
      palmera(-.03, .22, .2, .1), palmera(.12, -.02, .2, .22), palmera(.24, -.12, .21, .28, true),
      sardina(.4, .04, .4), sardina(.36, -.16, .55, true),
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
