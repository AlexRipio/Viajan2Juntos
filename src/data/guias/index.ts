import { asturias } from './asturias-luarca'
import { calpe } from './calpe'
import { estambul } from './estambul'
import { filipinas } from './filipinas-2024'
import { italia } from './italia-2025'
import { malaga } from './malaga'
import { marrakech } from './marrakech-desierto'
import { roma } from './roma-2026'
import { sevilla } from './sevilla'
import { sriLanka } from './sri-lanka-2025'
import type { Guia } from './tipos'

/** Guías con la plantilla común. Costa Rica y Albania tienen página propia. */
export const guias: Record<string, Guia> = {
  'roma-2026': roma,
  estambul,
  'italia-2025': italia,
  'sri-lanka-2025': sriLanka,
  'filipinas-2024': filipinas,
  'marrakech-desierto': marrakech,
  malaga,
  sevilla,
  'asturias-luarca': asturias,
  calpe,
}

/** Enlace de Google Maps a un sitio; con la zona delante para no acabar en otra ciudad. */
export const enMapa = (texto: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(texto)}`
