/* Un color plano por destino. Todos superan 4,5:1 con el texto crema (#f6e9d2). */
export const coloresDestino: Record<string, string> = {
  'costa-rica-2026': '#2f6b3c',
  'roma-2026': '#b04427',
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

export const colorDe = (slug: string) => coloresDestino[slug] ?? '#1d4e89'

/* Las tapas llevan su propia pareja: un fondo vivo y una letra que contrasta al menos 3:1 (titular grande). */
const tapas: Record<string, { fondo: string; letra: string }> = {
  'costa-rica-2026': { fondo: '#2f663f', letra: '#f6e9d2' },
  'roma-2026': { fondo: '#b24637', letra: '#f6e9d2' },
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

export const tapaDe = (slug: string) => tapas[slug] ?? { fondo: colorDe(slug), letra: '#f6e9d2' }
