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
