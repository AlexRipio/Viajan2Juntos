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
  'roma-2026': { gesto: 'quieta', medidas: [1200, 1003], nombre: 'Fontana di Trevi', obra: 'Giovanni Battista Piranesi. Cooper Hewitt, Smithsonian Design Museum. Color añadido por Viajan2Juntos', fecha: '1748-1778', fuente: 'https://collection.cooperhewitt.org/view/objects/asitem/id/72348' },
  'italia-2025': { gesto: 'quieta', medidas: [822, 1200], nombre: 'Vista de Venecia desde un palacio', obra: 'Romolo Achille Liverani y Alessandro Sanquirico, boceto de escenografía. Cooper Hewitt, Smithsonian Design Museum. Color añadido por Viajan2Juntos', fecha: '1832', fuente: 'https://collection.cooperhewitt.org/view/objects/asitem/id/62964' },
  'sri-lanka-2025': { gesto: 'camina', medidas: [1100, 684], nombre: 'Elefante asiático', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'filipinas-2024': { gesto: 'nada', medidas: [1100, 652], nombre: 'Pez payaso', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64172' },
  'marrakech-desierto': { gesto: 'camina', medidas: [1100, 781], nombre: 'Dromedario', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'malaga': { gesto: 'nada', medidas: [1100, 927], nombre: 'Sardinas', obra: 'Georges Cuvier, Le Règne Animal, atlas de peces. Color añadido por Viajan2Juntos', fecha: '1836-1849', fuente: 'https://www.biodiversitylibrary.org/item/135444' },
  'sevilla': { gesto: 'mece', medidas: [816, 1100], nombre: 'Naranjo amargo', obra: 'Franz Eugen Köhler, Köhler’s Medizinal-Pflanzen', fecha: '1887', fuente: 'https://www.biodiversitylibrary.org/item/10836' },
  'asturias-luarca': { gesto: 'camina', medidas: [1100, 671], nombre: 'Oso pardo', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'calpe': { gesto: 'nada', medidas: [903, 1100], nombre: 'Langosta', obra: 'Georges Cuvier, Le Règne Animal, atlas de crustáceos', fecha: '1836-1849', fuente: 'https://www.biodiversitylibrary.org/item/88022' },
  'alajuela-bajos-del-toro': { gesto: 'vuela', medidas: [1100, 744], nombre: 'Colibrí', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'la-fortuna-arenal': { gesto: 'asiente', medidas: [621, 1100], nombre: 'Guacamayo rojo', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'monteverde': { gesto: 'asiente', medidas: [439, 1100], nombre: 'Quetzal', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'santa-teresa': { gesto: 'mece', medidas: [866, 1100], nombre: 'Cocotero', obra: 'Franz Eugen Köhler, Köhler’s Medizinal-Pflanzen', fecha: '1898', fuente: 'https://www.biodiversitylibrary.org/item/10838' },
  'manuel-antonio': { gesto: 'camina', medidas: [1100, 820], nombre: 'Mono capuchino', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'puerto-viejo': { gesto: 'columpia', medidas: [1072, 1100], nombre: 'Perezoso', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
  'albania': { gesto: 'asiente', medidas: [1012, 1200], nombre: 'Pelícano', obra: 'Dictionnaire universel d’histoire naturelle, atlas de Charles d’Orbigny', fecha: '1849', fuente: 'https://www.biodiversitylibrary.org/item/64173' },
}
