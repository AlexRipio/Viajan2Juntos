import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasCalpe: Record<string, FichaMesa> = {
  'Baydal': { en: [38.63962, 0.07066], foto: f['plato-arroz'], pide: 'Un arroz.', direccion: 'Avenida del Port', llegar: 'En el puerto, al pie del Peñón.' },
  'El Faro del Puerto': { en: [38.639881, 0.069459], foto: f['plato-marisco'], pide: 'Marisco o arroz.', direccion: 'Avenida del Port', llegar: 'En el puerto, al pie del Peñón.' },
  'Las Barcas': { en: [38.639701, 0.068859], direccion: 'Avenida del Port', llegar: 'En el puerto, junto a la lonja.' },
  'Taberna del Port': { en: [38.640038, 0.070232], direccion: 'Avenida del Port', llegar: 'En el puerto, al pie del Peñón.' },
  'El Andaluz': { en: [38.644533, 0.049792], direccion: 'Carrer del Pintor Sorolla', llegar: 'Entre el casco antiguo y la playa del Arenal.' },
  'Topacio III': { mapa: 'Topacio III, playa de La Fossa, Calpe' },
  'El Cantal': { en: [38.640308, 0.068776], pide: 'Arroz o pescado.', direccion: 'Avenida del Port', llegar: 'En el puerto, mirando al mar.' },
  'La Llar de Bárbara': { en: [38.644426, 0.044027], direccion: 'Carrer Major 10', llegar: 'En el casco antiguo.' },
  'Lapsus Bistro': { en: [38.644631, 0.043931], direccion: 'Carrer dels Torreons 15', horario: 'De jueves a martes, de 19:00 a 23:00', llegar: 'En el casco antiguo.' },
  'El Arco': { en: [38.644788, 0.044709], direccion: 'Plaça de la Vila 17', llegar: 'En el casco antiguo, en la misma plaza.' },
  'Komfort': {},
}
