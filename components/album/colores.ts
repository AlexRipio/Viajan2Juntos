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
  'costa-rica-2026': { fondo: '#9fdcc0', letra: '#b3261e' },
  'roma-2026': { fondo: '#f6b7c6', letra: '#9c2a1a' },
  'italia-2025': { fondo: '#1f57c3', letra: '#ffd24a' },
  'sri-lanka-2025': { fondo: '#cf2a74', letra: '#ffe27a' },
  'filipinas-2024': { fondo: '#6fd3ea', letra: '#8a1a4a' },
  'marrakech-desierto': { fondo: '#d8431f', letra: '#ffe6a0' },
  malaga: { fondo: '#f78c70', letra: '#1c3a80' },
  sevilla: { fondo: '#a9d6f5', letra: '#b8380f' },
  'asturias-luarca': { fondo: '#bcd45c', letra: '#1f5132' },
  calpe: { fondo: '#0d7f8c', letra: '#fff0cf' },
  albania: { fondo: '#2b76cf', letra: '#fff0cf' },
}

export const tapaDe = (slug: string) => tapas[slug] ?? { fondo: colorDe(slug), letra: '#f6e9d2' }
