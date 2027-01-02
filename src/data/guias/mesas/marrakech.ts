import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasMarrakech: Record<string, FichaMesa> = {
  'Chez Lamine': { en: [31.626972, -7.987707], pide: 'Cordero asado. Se pide al peso.', llegar: 'En una bocacalle al norte de la plaza Jemaa el-Fna. Hay otro local en la ciudad nueva.', mapa: 'Chez Lamine Hadj, Marrakech' },
  'Best Tanjia': { pide: 'Tanjia.' },
  'Tanjia Secrets': { pide: 'Tanjia.' },
  'Al Fassia': { en: [31.635991, -8.013364], foto: f['plato-tajin'], direccion: 'Boulevard Mohammed Zerktouni 55', horario: 'Cierra los martes', llegar: 'Está en la ciudad nueva, en Guéliz, no en la medina. Ve en taxi.' },
  'Amal': { en: [31.639071, -8.013756], foto: f['plato-cuscus'], pide: 'El cuscús, si vas en viernes.', direccion: 'Rue Allal Ben Ahmed', horario: 'De lunes a sábado, de 12:00 a 15:30', llegar: 'En Guéliz, la ciudad nueva.', mapa: 'Amal Women Training Center, Marrakech' },
}
