/* Un color plano por destino. Todos superan 4,5:1 con el texto crema (#f6e9d2). */
export const coloresDestino: Record<string, string> = {
  'costa-rica-2026': '#2f6b3c',
  'roma-2026': '#b04427',
  estambul: '#323a94',
  'italia-2025': '#1d4e89',
  'sri-lanka-2025': '#ab3560',
  'filipinas-2024': '#14605e',
  'marrakech-desierto': '#4a2f7d',
  malaga: '#b93526',
  sevilla: '#6b2e55',
  'asturias-luarca': '#56611f',
  calpe: '#1c6783',
  'alajuela-bajos-del-toro': '#1d4e89',
  'la-fortuna-arenal': '#ab3560',
  monteverde: '#4a2f7d',
  'santa-teresa': '#b04427',
  'manuel-antonio': '#2f6b3c',
  'puerto-viejo': '#6b2e55',
  albania: '#2b5f75',
}

/* El papel de cada guía en el móvil: un tono claro que recuerda al sitio. Encima van la tinta y, en el menú y los botones, el color de arriba. */
const papeles: Record<string, string> = {
  'costa-rica-2026': '#c0e0ab', // selva
  'roma-2026': '#f6c592', // fachadas al sol
  estambul: '#e6d5ae', // simit y té
  'italia-2025': '#bcd6cf', // agua de los canales
  'sri-lanka-2025': '#f6d671', // azafrán
  'filipinas-2024': '#9fe0d8', // lagunas
  'marrakech-desierto': '#d9c6ef', // la noche del desierto
  malaga: '#aeddf3', // cielo y mar
  sevilla: '#f3bfd3', // buganvilla
  'asturias-luarca': '#d5de98', // prados
  calpe: '#fbc6b8', // Muralla Roja
  albania: '#bccdf5', // mar Jónico
}

export const papelDe = (slug: string) => papeles[slug] ?? '#f6e9d2'

/* Un destino nuevo toma los colores de su propia portada en cuanto se carga. */
const aprendidos = new Map<string, { fondo: string; letra: string }>()

const luz = (rgb: number[]) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0)
const LUZ_CREMA = luz([246, 233, 210])

/** Lee el color plano de la portada y lo oscurece lo justo para que la letra crema llegue a 4,5:1. */
export function aprenderColor(slug: string, portada: HTMLImageElement) {
  if (coloresDestino[slug] || aprendidos.has(slug)) return false
  const lienzo = document.createElement('canvas')
  lienzo.width = lienzo.height = 1
  const pincel = lienzo.getContext('2d')
  if (!pincel) return false
  pincel.drawImage(portada, portada.naturalWidth * 0.02, portada.naturalHeight * 0.3, 4, 4, 0, 0, 1, 1)
  let rgb = [...pincel.getImageData(0, 0, 1, 1).data].slice(0, 3)
  while ((LUZ_CREMA + 0.05) / (luz(rgb) + 0.05) < 4.6) rgb = rgb.map((v) => v * 0.94)
  aprendidos.set(slug, { fondo: `rgb(${rgb.map(Math.round).join(' ')})`, letra: '#f6e9d2' })
  return true
}

export const colorDe = (slug: string) => coloresDestino[slug] ?? aprendidos.get(slug)?.fondo ?? '#1d4e89'

/* Las tapas llevan su propia pareja: un fondo vivo y una letra que contrasta al menos 3:1 (titular grande). */
const tapas: Record<string, { fondo: string; letra: string }> = {
  'costa-rica-2026': { fondo: '#2f663f', letra: '#f6e9d2' },
  'roma-2026': { fondo: '#b24637', letra: '#f6e9d2' },
  estambul: { fondo: '#323a94', letra: '#f6d671' },
  'italia-2025': { fondo: '#2e7e83', letra: '#fff6e4' },
  'sri-lanka-2025': { fondo: '#d69f3c', letra: '#3a1a0e' },
  'filipinas-2024': { fondo: '#d96334', letra: '#fff6e4' },
  'marrakech-desierto': { fondo: '#783993', letra: '#f6e9d2' },
  malaga: { fondo: '#2a9cd1', letra: '#0e2f63' },
  sevilla: { fondo: '#c52d45', letra: '#f6e9d2' },
  'asturias-luarca': { fondo: '#3a7748', letra: '#f6e9d2' },
  calpe: { fondo: '#e7899d', letra: '#5e1236' },
  albania: { fondo: '#184b85', letra: '#f6e9d2' },
}

export const tapaDe = (slug: string) => tapas[slug] ?? aprendidos.get(slug) ?? { fondo: colorDe(slug), letra: '#f6e9d2' }
