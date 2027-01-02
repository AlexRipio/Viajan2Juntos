import { albania } from './albania'
import { asturias } from './asturias'
import { calpe } from './calpe'
import { costaRica } from './costa-rica'
import { estambul } from './estambul'
import { filipinas } from './filipinas'
import { italia } from './italia'
import { malaga } from './malaga'
import { marrakech } from './marrakech'
import { roma } from './roma'
import { sevilla } from './sevilla'
import { sriLanka } from './sri-lanka'
import type { Plan } from './tipos'

/** Guías con planificador al final. */
export const planes: Record<string, Plan> = {
  'sri-lanka-2025': sriLanka,
  'filipinas-2024': filipinas,
  'marrakech-desierto': marrakech,
  'roma-2026': roma,
  estambul,
  'italia-2025': italia,
  'sevilla': sevilla,
  'malaga': malaga,
  'calpe': calpe,
  'asturias-luarca': asturias,
  'albania': albania,
  'costa-rica-2026': costaRica,
}
