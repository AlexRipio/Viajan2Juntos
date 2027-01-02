/* Láminas recortadas de libros y archivos de dominio público (Biodiversity Heritage Library y Smithsonian Open Access)
   y, con `ia`, ilustraciones encargadas a una IA por Alex. */
export type Lamina = {
  /** Movimiento de conjunto; las clases anima-* están en album.css. */
  gesto: 'asiente' | 'quieta' | 'camina' | 'nada' | 'mece' | 'vuela' | 'columpia'
  medidas: [number, number]
  nombre: string
  obra: string
  fecha: string
  fuente?: string
  /** Ilustración generada con IA: se dice en /creditos. */
  ia?: true
}

export const laminas: Record<string, Lamina> = {
  'costa-rica-2026': { gesto: 'asiente', medidas: [931, 878], nombre: 'Tucán pico iris', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'roma-2026': { gesto: 'quieta', medidas: [1032, 800], nombre: 'Coliseo', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  estambul: { gesto: 'quieta', medidas: [1200, 707], nombre: 'Mezquita y ferry del Bósforo', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'italia-2025': { gesto: 'nada', medidas: [972, 663], nombre: 'Góndola veneciana', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'sri-lanka-2025': { gesto: 'quieta', medidas: [1083, 694], nombre: 'Tren entre colinas de té', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'filipinas-2024': { gesto: 'nada', medidas: [1028, 488], nombre: 'Bangka filipina', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'marrakech-desierto': { gesto: 'quieta', medidas: [893, 788], nombre: 'Puerta de herradura y farol', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'malaga': { gesto: 'nada', medidas: [1048, 782], nombre: 'Espeto de sardinas en una barca', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'sevilla': { gesto: 'mece', medidas: [1038, 805], nombre: 'Abanico y rama de naranjo', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'asturias-luarca': { gesto: 'quieta', medidas: [881, 827], nombre: 'Hórreo asturiano', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'calpe': { gesto: 'quieta', medidas: [1078, 759], nombre: 'Peñón de Ifach', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
  'alajuela-bajos-del-toro': { gesto: 'vuela', medidas: [1100, 744], nombre: 'Colibrí', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'la-fortuna-arenal': { gesto: 'asiente', medidas: [621, 1100], nombre: 'Guacamayo rojo', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'monteverde': { gesto: 'asiente', medidas: [439, 1100], nombre: 'Quetzal', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'santa-teresa': { gesto: 'mece', medidas: [866, 1100], nombre: 'Cocotero', obra: 'Franz Eugen Köhler, Köhler’s Medizinal-Pflanzen', fecha: '1898', fuente: 'https://www.biodiversitylibrary.org/item/10838' },
  'manuel-antonio': { gesto: 'camina', medidas: [1100, 820], nombre: 'Mono capuchino', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'puerto-viejo': { gesto: 'columpia', medidas: [1072, 1100], nombre: 'Perezoso', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'albania': { gesto: 'nada', medidas: [958, 792], nombre: 'Barca con sombrilla de paja', obra: 'Ilustración generada con IA (ChatGPT) para Viajan2Juntos', fecha: '2026', ia: true },
}
