import { asturiasMovil } from './asturias'
import { calpeMovil } from './calpe'
import { estambulMovil } from './estambul'
import { filipinasMovil } from './filipinas'
import { italiaMovil } from './italia'
import { malagaMovil } from './malaga'
import { marrakechMovil } from './marrakech'
import { romaMovil } from './roma'
import { sevillaMovil } from './sevilla'
import { sriLankaMovil } from './sri-lanka'
import type { GuiaMovil } from './tipos'

/** Versión de móvil, por pasos, de las guías con plantilla común. Costa Rica y Albania la montan en su página. */
export const guiasMovil: Record<string, GuiaMovil | undefined> = {
  'roma-2026': romaMovil,
  estambul: estambulMovil,
  'italia-2025': italiaMovil,
  'sri-lanka-2025': sriLankaMovil,
  'filipinas-2024': filipinasMovil,
  'marrakech-desierto': marrakechMovil,
  malaga: malagaMovil,
  sevilla: sevillaMovil,
  'asturias-luarca': asturiasMovil,
  calpe: calpeMovil,
}
