import { calpe } from './calpe'
import { malaga } from './malaga'
import { marrakech } from './marrakech'
import { roma } from './roma'
import { sevilla } from './sevilla'
import { sriLanka } from './sri-lanka'
import type { Plan } from './tipos'

/** Guías con planificador al final. */
export const planes: Record<string, Plan> = {
  'sri-lanka-2025': sriLanka,
  'marrakech-desierto': marrakech,
  'roma-2026': roma,
  'sevilla': sevilla,
  'malaga': malaga,
  'calpe': calpe,
}
