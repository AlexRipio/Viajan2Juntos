import type { TripImage } from '../../images'
import type { Guia } from '../tipos'
import { buscarEnBooking } from './booking'
import type { Capitulo, Enlace, GuiaMovil } from './tipos'

type Paso = { foto: TripImage; frase: string; relato: string; titulo?: string }

type Montaje = {
  pasos: { antes: Paso; ruta: Paso; visitar: Paso; dormir: Paso; comer: Paso; moverte: Paso; consejos: Paso; preguntas: Paso }
  /** Por parada: el título que tiene en «ver», cómo se busca en Google Maps y su foto. Los consejos se quedan en la ficha de la parada. */
  visitar: Record<string, [titulo: string, mapa: string, foto?: TripImage][]>
  /** Carpetas de platos. El primero con foto da la portada. */
  platos: Record<string, [plato: string, foto?: TripImage, aviso?: string][]>
  /** Dónde se busca el alojamiento de cada parada. */
  dormirEn: Record<string, string>
  /** Alojamientos que en la ficha son una zona o citan varios hoteles: qué hoteles enlazar o, si es una zona, qué buscar. */
  hoteles?: Record<string, string[] | string>
  sinRestaurantes?: string[]
}

const tituloDe = { antes: 'Fechas y papeles', ruta: 'La ruta', visitar: 'Qué visitar', dormir: 'Dónde dormir', comer: 'Qué comer', moverte: 'Moverte', consejos: 'Trucos', preguntas: 'Dudas' }

const partesDe: Record<keyof Montaje['pasos'], Capitulo['partes']> = {
  antes: [{ id: 'cuando', nombre: 'Cuándo ir' }, { id: 'preparar', nombre: 'Papeles' }, { id: 'presupuesto', nombre: 'Precios' }, { id: 'seguro', nombre: 'Seguro de viaje' }],
  ruta: [{ id: 'rutas', nombre: 'Día a día' }, { id: 'paradas', nombre: 'Paradas' }, { id: 'mapa', nombre: 'Mapa' }, { id: 'historia', nombre: 'Lo básico' }],
  visitar: [{ id: 'visitar-zonas', nombre: 'Qué visitar' }],
  dormir: [{ id: 'dormir-zonas', nombre: 'Dónde dormir', alias: ['donde-dormir'] }],
  comer: [{ id: 'platos-carpetas', nombre: 'Platos', alias: ['platos'] }, { id: 'restaurantes', nombre: 'Restaurantes' }],
  moverte: [{ id: 'moverse', nombre: 'Moverte' }],
  consejos: [{ id: 'trucos', nombre: 'Trucos' }, { id: 'historias', nombre: 'Historias' }],
  preguntas: [{ id: 'dudas', nombre: 'Dudas' }, { id: 'fuentes', nombre: 'Fuentes' }],
}

const busca = <T,>(lista: T[], es: (cosa: T) => boolean, que: string): T => {
  const cosa = lista.find(es)
  if (!cosa) throw new Error(`Guía de móvil: no existe «${que}» en la ficha`)
  return cosa
}

const enId = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** Monta la versión de móvil con los textos de la ficha, para no escribir nada dos veces. Si un nombre no coincide, la web no compila. */
export function montar(guia: Guia, m: Montaje): GuiaMovil {
  const ids = Object.keys(partesDe) as (keyof Montaje['pasos'])[]

  const booking: Record<string, Enlace[]> = {}
  for (const parada of guia.paradas) {
    for (const [nombre] of parada.dormir) {
      const ciudad = m.dormirEn[parada.id]
      if (!ciudad) throw new Error(`Guía de móvil: falta dónde buscar hotel en «${parada.id}»`)
      const hoteles = m.hoteles?.[nombre]
      booking[nombre] = Array.isArray(hoteles)
        ? hoteles.map((hotel) => buscarEnBooking(`${hotel}, ${ciudad}`, `${hotel} en Booking`))
        : [buscarEnBooking(hoteles ?? `${nombre}, ${ciudad}`)]
    }
  }

  const sueltos = guia.platos.filter(({ nombre }) => !Object.values(m.platos).flat().some(([plato]) => plato === nombre))
  if (sueltos.length) throw new Error(`Guía de móvil: platos sin carpeta: ${sueltos.map(({ nombre }) => nombre).join(', ')}`)

  // Las secciones que solo tienen algunas guías.
  const extras: Partial<typeof partesDe> = {
    ...(guia.reservas && { visitar: [{ id: 'planes', nombre: 'Planes y reservas' }] }),
    ...(guia.mesas && { comer: [{ id: 'donde-comer', nombre: 'Restaurantes', alias: ['restaurantes'] }] }),
  }

  return {
    capitulos: ids.map((id) => ({ id, titulo: tituloDe[id], partes: [...(extras[id] ?? []), ...partesDe[id].filter((p) => p.id !== 'restaurantes' || !guia.mesas)], ...m.pasos[id] })),
    visitar: Object.entries(m.visitar).map(([id, lugares]) => {
      const parada = busca(guia.paradas, (p) => p.id === id, id)
      return {
        id: `visitar-${id}`,
        nombre: parada.nombre,
        foto: (parada.fotoMovil ?? parada.foto)!,
        paradas: [id],
        lugares: lugares.map(([titulo, mapa, foto]) => ({ nombre: titulo, mapa, foto, texto: busca(parada.ver, (v) => v.titulo === titulo, titulo).texto })),
      }
    }),
    platos: Object.entries(m.platos).map(([nombre, platos]) => ({
      id: `comer-${enId(nombre)}`,
      nombre,
      platos: platos.map(([plato, foto, aviso]) => ({ nombre: busca(guia.platos, (p) => p.nombre === plato, plato).nombre, foto, aviso })),
    })),
    booking,
    sinRestaurantes: [...guia.paradas.filter((p) => !p.comer.length).map((p) => p.id), ...(m.sinRestaurantes ?? [])],
  }
}
