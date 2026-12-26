import type { Plan } from './tipos'

/*
 * Entradas y camas: las de la guía (hotel rural para dos, 65–160 €). Consultado además el 26/12/2026: coche de alquiler en el aeropuerto,
 * Skyscanner (desde 31–52 € al día según la empresa). Las horas que la guía no da y la subida del verano son estimaciones nuestras.
 */
const salto = (horas: number, texto: string) => ({ horas, coche: 0, texto, publico: { horas, precio: 0, texto } })

export const asturias: Plan = {
  aeropuerto: { iata: 'OVD', nombre: 'Asturias' },
  aterriza: 0,
  noches: [2, 10],
  paradas: [
    {
      parada: 'cudillero', nombre: 'Cudillero', zona: 'Cudillero, Asturias', noches: [1, 2], valor: [7, 10.5], gustos: { playa: 0.8, naturaleza: 0.8 },
      dias: [['Los miradores de Cudillero: La Garita, El Pico y La Atalaya.', 0], ['Playa del Silencio y Gueirúa, según la marea, y el cabo Vidio.', 0]],
      camas: { barato: { precio: 65 }, medio: { hotel: 'Hotel Valle Las Luiñas', precio: 88 }, especial: { hotel: 'Gran Hotel Brillante', precio: 138 } },
    },
    {
      parada: 'luarca', nombre: 'Luarca', zona: 'Luarca, Asturias', noches: [1, 4], valor: [7, 11.5, 14, 15.5], gustos: { naturaleza: 0.8, cultura: 0.6, playa: 0.5 },
      dias: [['El puerto, el Cambaral y la Atalaya al atardecer.', 0], ['Ruta del cabo Busto y la ermita de La Regalina, en Cadavedo.', 0], ['Playa de Barayo y Puerto de Vega.', 0], ['Jardín de la Fonte Baixa, con cita, y la subasta del pescado.', 5]],
      camas: { barato: { hotel: 'Hotel Finca Portizuelo', precio: 70 }, medio: { hotel: 'Rural Tres Cabos', precio: 110 }, especial: { precio: 155 } },
    },
    {
      parada: 'oviedo-gijon', nombre: 'Oviedo y Gijón', zona: 'Gijón, Asturias', noches: [1, 2], valor: [6, 8.5], gustos: { cultura: 1 },
      dias: [['Cimavilla, el Elogio del Horizonte y sidra en Gijón.', 0], ['Santa María del Naranco y el centro de Oviedo.', 0]],
      camas: { barato: { precio: 65 }, medio: { hotel: 'Hotel Myro', precio: 94 }, especial: { hotel: 'El Moderne', precio: 180 } },
    },
    {
      parada: 'covadonga', nombre: 'Covadonga', zona: 'Cangas de Onís, Asturias', noches: [1, 3], valor: [6, 12, 14.5], gustos: { naturaleza: 1 },
      dias: [['Cangas de Onís y su puente.', 0], ['Los Lagos en el primer autobús y la Santa Cueva a la vuelta.', 12], ['Gulpiyuri cerca de la pleamar y los bufones de Pría.', 0]],
      camas: { barato: { precio: 65 }, medio: { hotel: 'Hotel Ecos del Sella', precio: 86 }, especial: { precio: 140 } },
    },
  ],
  saltos: {
    'avion>cudillero': salto(0.3, 'Recoges el coche y en un cuarto de hora estás en Cudillero.'),
    'avion>luarca': salto(1, 'Recoges el coche y sigues por la A-8 hasta Luarca, cerca de una hora.'),
    'avion>oviedo-gijon': salto(0.7, 'Recoges el coche y vas a Gijón, unos 40 minutos.'),
    'avion>covadonga': salto(1.7, 'Recoges el coche y vas a Cangas de Onís, algo más de hora y media.'),
    'cudillero>luarca': salto(0.8, 'A Luarca por la A-8, tres cuartos de hora.'),
    'cudillero>oviedo-gijon': salto(0.9, 'A Gijón, cerca de una hora.'),
    'cudillero>covadonga': salto(1.8, 'A Cangas de Onís, cerca de dos horas.'),
    'luarca>oviedo-gijon': salto(1.2, 'A Gijón por la A-8, algo más de una hora.'),
    'luarca>covadonga': salto(2.2, 'A Cangas de Onís, dos horas largas.'),
    'oviedo-gijon>covadonga': salto(1.1, 'A Cangas de Onís, alrededor de una hora.'),
    'cudillero>avion': salto(0.3, 'Al aeropuerto, un cuarto de hora.'),
    'luarca>avion': salto(1, 'Al aeropuerto por la A-8, cerca de una hora.'),
    'oviedo-gijon>avion': salto(0.7, 'Al aeropuerto, unos 40 minutos.'),
    'covadonga>avion': salto(1.7, 'Al aeropuerto, algo más de hora y media. Sal con margen.'),
  },
  medios: { publico: 'en coche de alquiler', coche: 'en coche de alquiler' },
  soloCoche: true,
  porDia: { publico: 45, coche: 45 },
  alta: { meses: [7, 8], por: 1.4 },
  sinAvion: { titulo: 'En tren', texto: 'Hasta Oviedo o Gijón, y allí alquilas el coche', url: 'https://www.renfe.com/es/es' },
  avisos: [
    { meses: [6, 7, 8, 9, 10], texto: 'A los Lagos no se sube en coche casi todo el verano: hay que ir en autobús. Mira el calendario antes de ir.' },
    { meses: [12, 1, 2, 3], texto: 'Es época de temporales y algunas casas rurales cierran. Confirma antes de salir.' },
  ],
  comida: { barato: 25, medio: 40, especial: 60 },
  papeles: [
    { titulo: 'Reserva esto', texto: 'El autobús de los Lagos, las comidas de fin de semana y las casas rurales en verano.' },
    { titulo: 'En la maleta', texto: 'Chubasquero, forro, bañador y zapatillas con agarre. Los cuatro, también en agosto.' },
  ],
}
