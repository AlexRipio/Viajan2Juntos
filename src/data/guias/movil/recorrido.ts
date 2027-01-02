import type { Capitulo } from './tipos'

/** Un paso ya colocado en el recorrido. */
export type Paso = Omit<Capitulo, 'foto' | 'corto'> & {
  foto?: Capitulo['foto']
  fase: string
  /** Su nombre en el menú de arriba. */
  corto: string
  /** Lo que lleva hasta aquí desde el paso anterior. */
  puente?: string
}

type Sitio = { ids: string[]; fase: string; corto: string; puente?: string }

const decide = 'Primero, decide'
const reserva = 'Luego, reserva'
const alli = 'Y una vez allí'
const repaso = 'Antes de cerrar la maleta'

/** El orden en que se organiza un viaje, igual en todas las guías. `puente` es lo que lleva hasta el paso desde el anterior. */
const orden: Sitio[] = [
  { ids: ['antes'], fase: decide, corto: 'Fechas' },
  { ids: ['visitar'], fase: decide, corto: 'Qué ver', puente: 'Ya tienes fechas. Mira qué te espera.' },
  { ids: ['ruta', 'la-ruta'], fase: decide, corto: 'Ruta', puente: 'Ya sabes qué quieres ver. Toca repartir los días.' },
  { ids: ['dormir'], fase: reserva, corto: 'Dormir', puente: 'Con la ruta hecha, busca dónde dormir.' },
  { ids: ['moverte'], fase: reserva, corto: 'Moverte', puente: 'La cama está. Falta ir de un sitio a otro.' },
  { ids: ['comer', 'a-la-mesa'], fase: alli, corto: 'Comer', puente: 'Lo importante está cerrado. Ahora, a comer.' },
  { ids: ['consejos'], fase: alli, corto: 'Trucos', puente: 'Con la tripa llena, los detalles.' },
  { ids: ['preguntas'], fase: repaso, corto: 'Dudas', puente: '¿Te queda alguna pregunta?' },
]

const montaElTuyo: Paso = {
  id: 'tu-viaje', fase: repaso, titulo: 'Monta tu viaje', corto: 'Tu viaje', frase: 'Vuelos, ruta y hoteles con tus fechas',
  relato: 'Ya conoces el destino. Pon tus fechas y te preparamos el plan.', puente: 'Ya lo sabes todo. Ahora, el tuyo.',
  partes: [{ id: 'planificador', nombre: 'Monta tu viaje' }],
}

/** Coloca los pasos de una guía en ese orden y cierra con el planificador. */
export function recorrido(capitulos: Capitulo[]): Paso[] {
  const colocados = orden.flatMap(({ ids, fase, corto, puente }) => {
    const paso = capitulos.find(({ id }) => ids.includes(id))
    return paso ? [{ ...paso, fase, puente, corto: paso.corto ?? corto }] : []
  })
  if (colocados.length !== capitulos.length) throw new Error('Guía de móvil: hay un paso que no está en el recorrido')
  return [...colocados, montaElTuyo]
}

/** Qué hay detrás de cada apartado, por el id de su sección. */
export const queHay: Record<string, string> = {
  cuando: 'Qué tiempo hace en cada época',
  clima: 'Temperatura, mar y lluvia, mes a mes',
  esencial: 'Lo que cambia el viaje antes de pagarlo',
  preparar: 'Documentos, salud y lo que hay que dejar listo',
  presupuesto: 'Cuánto cuesta cada cosa',
  cuentas: 'Lo que salen el vuelo y siete noches',
  seguro: 'Qué cubre y cuándo hace falta',
  rutas: 'Rutas para copiar y cambiar',
  ruta: 'La semana entera, con horarios',
  itinerarios: 'Rutas de 10, 15 o 20 días',
  diario: 'La que hicimos nosotros, día a día',
  paradas: 'Cada parada, con todo lo suyo',
  mapa: 'La ruta, punto a punto',
  'mapa-ruta': 'La ruta, punto a punto',
  historia: 'El destino, en dos minutos',
  empezar: 'El destino, en dos minutos',
  moverse: 'Autobuses, taxis y coche',
  vuelta: 'Dos maneras de llegar al avión',
  trucos: 'Lo que casi nadie cuenta',
  historias: 'Lo que se viene contigo a casa',
  experiencia: 'Lo que pagamos y lo que aprendimos',
  'diario-visual': 'El viaje, en nuestras fotos',
  planes: 'Lo que cuestan y dónde se reservan',
  'visitar-zonas': 'Todos los sitios, barrio a barrio',
  'donde-comer': 'Dirección, mapa, precio y qué pedir',
  'platos-carpetas': 'Lo que hay que probar',
  restaurantes: 'Los de cada zona, en corto',
  fuentes: 'De dónde sale cada dato, con su fecha',
}
