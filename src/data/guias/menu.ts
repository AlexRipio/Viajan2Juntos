/** El orden de los apartados, igual en todas las guías y en el móvil (recorrido.ts). Las secciones de cada página van en este mismo orden. */
const orden = [
  ['guia', 'La guía'],
  ['cuando', 'Cuándo ir'],
  ['preparar', 'Preparar'],
  ['precios', 'Precios'],
  ['seguro', 'Seguro'],
  ['reservas', 'Reservas'],
  ['ver', 'Ver, dormir y comer'],
  ['extras', 'Extras'],
  ['dias', 'Día a día'],
  ['mapa', 'Mapa'],
  ['moverse', 'Moverse'],
  ['comer', 'Dónde comer'],
  ['platos', 'Platos'],
  ['trucos', 'Trucos'],
  ['dudas', 'Dudas'],
  ['planificador', 'Tu viaje'],
] as const

type Apartado = (typeof orden)[number][0]

/** Monta el menú de una guía: cada apartado, con el id de su sección. Lo que no tiene, no sale. */
export const menuDeGuia = (ids: Partial<Record<Apartado, string>>, nombres: Partial<Record<Apartado, string>> = {}) =>
  orden.flatMap(([apartado, label]) => (ids[apartado] ? [{ href: `#${ids[apartado]}`, label: nombres[apartado] ?? label }] : []))
