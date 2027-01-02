/** Meses en que cada destino apetece menos, y por qué, en dos palabras. Sale de los avisos de su plan (src/data/planes). */
export const flojas: Record<string, { meses: number[]; porque: string }> = {
  'filipinas-2024': { meses: [6, 7, 8, 9, 10], porque: 'Lluvias y tifones' },
  'marrakech-desierto': { meses: [6, 7, 8], porque: 'Pasa de 40 °C' },
  'roma-2026': { meses: [6, 7, 8], porque: 'Calor duro' },
  estambul: { meses: [12, 1, 2], porque: 'Frío y lluvia' },
  sevilla: { meses: [6, 7, 8, 9], porque: 'Muchos días a 40 °C' },
  'asturias-luarca': { meses: [12, 1, 2, 3], porque: 'Temporales' },
  albania: { meses: [11, 12, 1, 2, 3], porque: 'La costa cierra' },
  'costa-rica-2026': { meses: [9, 10], porque: 'Mucha lluvia' },
}
