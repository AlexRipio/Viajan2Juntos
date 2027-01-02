import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasAsturias: Record<string, FichaMesa> = {
  'Barómetro': { en: [43.545081, -6.532671], pide: 'Arroz con bogavante o el pescado al horno.', direccion: 'Paseo de Barbacana, Luarca', llegar: 'En el puerto. Se va andando.' },
  'La Montañesa del Muelle': { en: [43.545766, -6.531764], pide: 'Fritura o el pescado del día.', direccion: 'Paseo del Muelle 15, Luarca', llegar: 'En el puerto. Se va andando.' },
  'La Perla Negra': { en: [43.545027, -6.535047], direccion: 'Calle Rivero, Luarca', llegar: 'En el centro, junto al río.' },
  'Villa Blanca': { pide: 'Pixín con salsa de nécoras.', mapa: 'Restaurante Villa Blanca, Luarca' },
  'Sidrería El Duernu': { en: [43.544068, -6.536346], foto: f['plato-cachopo'], pide: 'Sidra y cachopo.', direccion: 'Calle Los Caleros, Luarca', llegar: 'En el centro de Luarca.' },
  'Confitería Cabo Busto': { en: [43.554069, -6.462792], pide: 'Hojaldres y bombones.', llegar: 'En el pueblo de Busto, antes de llegar al faro. Hay que ir en coche.', mapa: 'Confitería Cabo Busto, Busto, Asturias' },
  'Asador Coriu': { en: [43.561161, -6.147663], foto: f['plato-pescado-brasa'], pide: 'Pescado o carne a la brasa.', direccion: 'Calle García de la Concha, Cudillero', llegar: 'En la parte alta del pueblo.', mapa: 'Coríu, Cudillero' },
  'Casa Miguel': { mapa: 'Casa Miguel, Cudillero' },
  'Plaza de la Marina': { pide: 'Curadillo.', mapa: 'Plaza de la Marina, Cudillero' },
  'Tierra Astur, calle Gascona': { en: [43.363908, -5.844178], pide: 'Una tabla de quesos y sidra.', direccion: 'Calle Gascona 1, Oviedo', llegar: 'En la calle de las sidrerías. Tienen otro local en el número 9.', mapa: 'Sidrería Tierra Astur, Calle Gascona 1, Oviedo' },
  'La Corte de Pelayo': { en: [43.36174, -5.847724], foto: f['plato-cachopo'], pide: 'Cachopo.', direccion: 'Calle San Francisco 21, Oviedo', horario: 'De lunes a sábado, de 13:00 a 17:00 y de 20:00 a 24:00. Domingo, solo a mediodía', llegar: 'En el centro de Oviedo, junto al parque de San Francisco.', mapa: 'La Corte de Pelayo, Oviedo' },
  'Cafetería Europa': { pide: 'Pincho de tortilla.', mapa: 'Cafetería Europa, Gijón' },
  'Casa Gerardo': { en: [43.555132, -5.766292], pide: 'Fabada.', direccion: 'Carretera AS-19, Prendes', llegar: 'En coche, entre Gijón y Avilés.', mapa: 'Casa Gerardo, Prendes' },
  'El Molín de Mingo': { en: [43.385233, -5.082019], pide: 'Fabada, tortos o pitu de caleya.', direccion: 'Carretera CO-3, Cangas de Onís', horario: 'De martes a domingo, de 14:00 a 16:30. Viernes y sábado, también de 21:00 a 23:30', llegar: 'En coche, por una carretera estrecha.', mapa: 'El Molín de Mingo, Cangas de Onís' },
}
