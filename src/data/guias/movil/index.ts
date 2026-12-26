import { sriLankaMovil } from './sri-lanka'
import type { GuiaMovil } from './tipos'

/** Guías con la versión de móvil por pasos y carpetas. De momento, la de prueba. */
export const guiasMovil: Record<string, GuiaMovil | undefined> = { 'sri-lanka-2025': sriLankaMovil }
