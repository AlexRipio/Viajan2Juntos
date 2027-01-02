import { fotosDestino as f } from '../../fotosViajes'
import type { Detalle } from '../tipos'
import { puntosEstambul } from './estambul-puntos'

/*
 * Lo que lleva la ficha de cada sitio de Estambul, por el nombre que tiene en la guía.
 * Horarios: The Istanbul Insider (06/12/2026), y la web de cada museo en Pera e Istanbul Modern. «Cuánto tiempo» es orientativo.
 */
const fichas: Record<string, Omit<Detalle, 'en'>> = {
  // Sultanahmet
  'Santa Sofía': {
    texto: 'Fue la iglesia más grande del mundo durante siglos, después mezquita, luego museo y desde 2020 otra vez mezquita. Los turistas suben a la galería superior, justo debajo de la cúpula. Hay obras de refuerzo y verás andamios, pero se sigue entrando.',
    mira: 'El mosaico de la Déesis, en la galería, y los medallones enormes con letras doradas. Lleva hombros y piernas cubiertos; ellas, pañuelo, que en la puerta venden por 1 €.',
    precio: '25 €. Menores de 8 años, gratis', horario: 'Todos los días, de 9:00 a 19:30. Viernes, cerrado de 12:00 a 14:00', tiempo: 'Una hora', llegar: 'Tranvía T1, parada Sultanahmet. Entrada de turistas por el lado este, junto a la fuente de Ahmed III.',
    mapa: 'Ayasofya, Sultanahmet, İstanbul', foto: f['estambul-santa-sofia'],
  },
  'Mezquita Azul': {
    texto: 'Seis minaretes por fuera y miles de azulejos de Iznik por dentro. Es una mezquita en uso, así que entre rezo y rezo se abre a quien quiera mirar. En la entrada prestan pañuelos.',
    mira: 'El patio, que muchos cruzan sin parar. Desde el centro salen las cúpulas en escalera.',
    precio: 'Gratis', horario: 'Cierra a las visitas durante los rezos, entre una hora y hora y media. El viernes, mejor por la tarde', tiempo: '30 a 45 minutos', llegar: 'Enfrente de Santa Sofía, al otro lado de la plaza. Tranvía T1, parada Sultanahmet.',
    mapa: 'Sultanahmet Camii, İstanbul', foto: f['estambul-mezquita-azul'],
  },
  'Cisterna Basílica': {
    texto: 'Un depósito de agua del siglo VI debajo de la ciudad, con 336 columnas y luz tenue. Se recorre por pasarelas, casi a ras del agua.',
    mira: 'Las dos cabezas de Medusa del fondo: una está tumbada y la otra, boca abajo.',
    precio: '2.250 liras, unos 40 €', horario: 'Todos los días, de 9:00 a 18:00', tiempo: '40 minutos', llegar: 'A dos minutos de Santa Sofía. Tranvía T1, parada Sultanahmet.',
    mapa: 'Yerebatan Sarnıcı, İstanbul', foto: f['estambul-cisterna'],
  },
  'Museo de Artes Turcas e Islámicas': {
    texto: 'Alfombras de varios metros, caligrafía y puertas de madera tallada en un palacio del siglo XVI. Suele estar mucho más tranquilo que sus vecinos.',
    mira: 'La terraza, que da al hipódromo y a la Mezquita Azul.',
    precio: '17 €, y 19 € desde abril de 2027', horario: 'En invierno, de 8:30 a 17:30. Última entrada, una hora antes', tiempo: 'Una hora', llegar: 'En la plaza del antiguo hipódromo, frente a la Mezquita Azul.',
    mapa: 'Türk ve İslam Eserleri Müzesi, İstanbul',
  },
  // Topkapi y Gülhane
  'Palacio de Topkapi': {
    texto: 'La casa de los sultanes durante casi cuatro siglos. No es un edificio, sino cuatro patios seguidos con pabellones, cocinas y jardines asomados al Bósforo. La entrada incluye el Harén y Santa Irene.',
    mira: 'El Harén, a primera hora, que es lo que se llena. Termina en el último patio, con las vistas.',
    precio: '3.300 liras en taquilla y 3.800 por internet, unos 59 y 68 €. Menores de 6 años, gratis', horario: 'De 9:00 a 18:00; la taquilla cierra a las 17:00. Martes, cerrado', tiempo: '3 a 4 horas', llegar: 'Tranvía T1, parada Gülhane, o cinco minutos a pie desde Santa Sofía.',
    mapa: 'Topkapı Sarayı, İstanbul', foto: f['estambul-topkapi'],
  },
  'Museo Arqueológico': {
    texto: 'Tres edificios alrededor de un jardín con columnas y sarcófagos sueltos. Bastante menos gente que en el palacio de al lado, y cuesta la cuarta parte.',
    mira: 'El sarcófago de Alejandro y los leones azules de la puerta de Ishtar, traídos de Babilonia.',
    precio: '15 €', horario: 'Hasta el 31 de marzo, de 9:00 a 17:00. Última entrada, 45 minutos antes', tiempo: 'Hora y media', llegar: 'Dentro del parque Gülhane, subiendo la cuesta. Tranvía T1, parada Gülhane.',
    mapa: 'İstanbul Arkeoloji Müzeleri',
  },
  'Parque Gülhane': {
    texto: 'El antiguo jardín del palacio, hoy público. Árboles altos, bancos y vecinos de paseo: lo que hace falta después de tres horas de museo.',
    mira: 'Los tulipanes, en abril.',
    precio: 'Gratis', tiempo: '30 minutos', llegar: 'La puerta está en la misma parada Gülhane del tranvía T1.',
    mapa: 'Gülhane Parkı, İstanbul',
  },
  // Bazares
  'Gran Bazar': {
    texto: 'Unas cuatro mil tiendas en calles cubiertas, agrupadas por oficios: oro, cuero, lámparas, alfombras. Perderse es parte del plan, porque todas las calles acaban en una puerta.',
    mira: 'Los patios de los lados, los «han», donde siguen trabajando los artesanos. Para comprar, pregunta el precio en tres puestos antes de regatear en el cuarto.',
    precio: 'Gratis', horario: 'De lunes a sábado, de 8:30 a 19:00. Domingo y fiestas religiosas, cerrado', tiempo: 'Una o dos horas', llegar: 'Tranvía T1, parada Beyazit.',
    mapa: 'Kapalıçarşı, İstanbul', foto: f['estambul-gran-bazar'],
  },
  'Mezquita de Süleymaniye': {
    texto: 'La levantó el arquitecto Sinan en el siglo XVI en lo alto de una colina. Por dentro es amplia, clara y sin apenas adornos. Muchos la prefieren a la Azul.',
    mira: 'El jardín de atrás: el Cuerno de Oro, la torre de Gálata y el Bósforo de una vez, sin pagar terraza.',
    precio: 'Gratis', horario: 'De 9:00 a 18:00, menos durante los rezos', tiempo: '45 minutos', llegar: 'Metro M2, parada Vezneciler, y diez minutos a pie.',
    mapa: 'Süleymaniye Camii, İstanbul', foto: f['estambul-suleymaniye'],
  },
  'Bazar de las Especias': {
    texto: 'Un pasillo cubierto en forma de ele con azafrán, tés, frutos secos y delicias turcas. Mucho más pequeño que el Gran Bazar: se ve en un rato.',
    mira: 'Las calles de alrededor, donde compran los vecinos. Venden lo mismo y suelen cobrar menos.',
    precio: 'Gratis', horario: 'De 8:00 a 19:30; domingo, desde las 9:30', tiempo: '30 minutos', llegar: 'Tranvía T1, parada Eminönü, cruzando la plaza.',
    mapa: 'Mısır Çarşısı, İstanbul', foto: f['estambul-especias'],
  },
  'Rüstem Pasa': {
    texto: 'Una mezquita pequeña subida encima de unas tiendas, con las paredes forradas de azulejos. Cuesta encontrarla y por eso se está tan bien.',
    mira: 'Los tulipanes de los azulejos: hay decenas de dibujos distintos.',
    precio: 'Gratis', horario: 'Cierra a las visitas durante los rezos', tiempo: '20 minutos', llegar: 'La puerta es una escalera discreta en la calle Hasircilar, a tres minutos del Bazar de las Especias.',
    mapa: 'Rüstem Paşa Camii, İstanbul',
  },
  // Gálata y Karaköy
  'Puente de Gálata': {
    texto: 'Une la ciudad vieja con Karaköy. Arriba, decenas de cañas de pescar; abajo, restaurantes con camareros insistentes.',
    mira: 'El atardecer, cruzando por arriba, con las mezquitas a contraluz.',
    precio: 'Gratis', horario: 'Siempre abierto', tiempo: '15 minutos', llegar: 'Tranvía T1, paradas Eminönü o Karaköy, una a cada lado.',
    mapa: 'Galata Köprüsü, İstanbul', foto: f['estambul-pesca'],
  },
  'Torre de Gálata': {
    texto: 'La torre de los genoveses, del siglo XIV, que se ve desde media ciudad. Arriba hay un balcón estrecho que da la vuelta entera. La vista es buena, aunque en ella falta la propia torre.',
    mira: 'La torre desde la calle Galip Dede o desde el puente, que es gratis.',
    precio: '30 €, y 35 € desde el 01/04/2027', horario: 'De 8:30 a 23:00; última entrada, a las 22:00. Con pase de museos, hasta las 18:14', tiempo: '45 minutos, más la cola', llegar: 'Metro M2, parada Sishane, y cinco minutos cuesta abajo.',
    mapa: 'Galata Kulesi, İstanbul', foto: f['estambul-galata-aves'],
  },
  'Istanbul Modern': {
    texto: 'Arte turco moderno y contemporáneo en un edificio nuevo del muelle, obra de Renzo Piano.',
    mira: 'La terraza, con una lámina de agua y el Bósforo detrás.',
    precio: '1.000 liras, unos 18 €', horario: 'De martes a domingo, de 10:00 a 18:00; viernes, hasta las 20:00. Lunes, cerrado', tiempo: 'Hora y media', llegar: 'Tranvía T1, parada Tophane.',
    mapa: 'İstanbul Modern, İstanbul',
  },
  'Hammam Kiliç Ali Pasa': {
    texto: 'Un baño del siglo XVI restaurado, también de Sinan. Te sientan en una sala de mármol caliente, te frotan y te cubren de espuma.',
    mira: 'La cúpula de la sala de descanso, de las más grandes entre los baños de la ciudad.',
    precio: '4.700 liras, unos 84 €', horario: 'Con reserva. Las mujeres y los hombres van en turnos distintos', tiempo: 'Hora y media', llegar: 'Tranvía T1, parada Tophane, a tres minutos.',
    mapa: 'Kılıç Ali Paşa Hamamı, İstanbul',
  },
  // Istiklal, Taksim y Cihangir
  'Istiklal Caddesi': {
    texto: 'Más de un kilómetro peatonal entre Taksim y Tünel, lleno a cualquier hora, con un tranvía rojo que lo recorre. Lo bueno está en los lados.',
    mira: 'Los pasajes, sobre todo Çiçek Pasaji, y el mercado de pescado que tiene al lado.',
    precio: 'Gratis', horario: 'Siempre abierta', tiempo: 'Una hora de paseo', llegar: 'Metro M2, parada Taksim para empezar por arriba y Sishane para empezar por abajo.',
    mapa: 'İstiklal Caddesi, Beyoğlu, İstanbul', foto: f['estambul-tranvia'],
  },
  'Museo Pera': {
    texto: 'Un museo pequeño en un antiguo hotel, con pintura de la época otomana y buenas exposiciones temporales.',
    mira: '«El entrenador de tortugas», uno de los cuadros más conocidos del país.',
    precio: '450 liras, unos 8 €. Gratis los viernes de 18:00 a 22:00', horario: 'De martes a sábado, de 10:00 a 19:00; viernes, hasta las 22:00; domingo, de 12:00 a 18:00. Lunes, cerrado', tiempo: 'Una hora', llegar: 'Metro M2, parada Sishane, a cinco minutos. Mesrutiyet Caddesi 65.',
    mapa: 'Pera Müzesi, Meşrutiyet Caddesi 65, İstanbul',
  },
  'Cihangir y Çukurcuma': {
    texto: 'Dos barrios en cuesta debajo de Istiklal. Çukurcuma es el de los anticuarios; Cihangir, el de los cafés, las escaleras y los gatos.',
    mira: 'Los huecos entre edificios: al final de muchas calles aparece el Bósforo.',
    precio: 'Gratis', tiempo: 'Dos horas, con desayuno tarde', llegar: 'Diez minutos andando desde Taksim, cuesta abajo. El punto marca Cihangir.',
    mapa: 'Cihangir, Beyoğlu, İstanbul',
  },
  // Balat y Fener
  'Las casas de colores': {
    texto: 'Casas estrechas de dos y tres plantas pintadas de colores, en calles empinadas de adoquín. Son viviendas: mejor no fotografiar hacia dentro.',
    mira: 'Kiremit Caddesi, la más fotografiada, y las escaleras de Merdivenli Yokus. Ve por la mañana.',
    precio: 'Gratis', horario: 'Siempre abierto', tiempo: 'Una hora y media', llegar: 'Tranvía T5 desde Eminönü, parada Fener o Balat.',
    mapa: 'Kiremit Caddesi, Balat, Fatih, İstanbul', foto: f['estambul-balat'],
  },
  'San Salvador de Cora (Kariye)': {
    texto: 'Una iglesia bizantina pequeña, hoy mezquita, con mosaicos y frescos del siglo XIV muy cerca de los ojos. De lo mejor que queda de Bizancio.',
    mira: 'El fresco de la Resurrección, en la capilla lateral.',
    precio: '20 €', horario: 'De 9:00 a 18:00, con pausas en los rezos. Los viernes no admite turistas', tiempo: '45 minutos', llegar: 'En Edirnekapi, a unos quince minutos a pie de Balat, cuesta arriba.',
    mapa: 'Kariye Camii, İstanbul',
  },
  'Iglesia búlgara de San Esteban': {
    texto: 'Parece de piedra y es de hierro. Llegó en piezas por el Danubio y se montó en la orilla del Cuerno de Oro.',
    mira: 'Toca una columna: suena a metal.',
    precio: 'Gratis', horario: 'De 9:00 a 18:00, aproximado', tiempo: '20 minutos', llegar: 'En el paseo de la orilla, entre las paradas Fener y Balat del tranvía T5.',
    mapa: 'Sveti Stefan Kilisesi, Balat, İstanbul',
  },
  'Patriarcado de Constantinopla': {
    texto: 'La sede de la Iglesia ortodoxa está detrás de una puerta sencilla de Fener. Dentro, la iglesia de San Jorge.',
    mira: 'El iconostasio, una pared entera de madera dorada.',
    precio: 'Gratis', horario: 'De 9:00 a 17:00, aproximado', tiempo: '30 minutos', llegar: 'Tranvía T5, parada Fener, a cuatro minutos. Hay control en la entrada.',
    mapa: 'Fener Rum Patrikhanesi, İstanbul',
  },
  // Besiktas
  'Palacio de Dolmabahçe': {
    texto: 'El palacio del siglo XIX con el que los sultanes quisieron parecerse a Versalles: lámparas de cristal, escaleras y mucho dorado a la orilla del Bósforo.',
    mira: 'El salón de ceremonias, al final del recorrido, y la puerta que da al agua.',
    precio: '2.500 liras en taquilla y 2.880 por internet, unos 45 y 51 €', horario: 'De martes a domingo, desde las 9:00; entra antes de las 17:00. Lunes, cerrado', tiempo: '2 a 3 horas', llegar: 'Tranvía T1 hasta Kabatas y diez minutos a pie.',
    mapa: 'Dolmabahçe Sarayı, İstanbul', foto: f['estambul-dolmabahce'],
  },
  'Mercado de Besiktas': {
    texto: 'Puestos de pescado, un águila en la plaza y calles llenas de mesas para desayunar. Ambiente de estudiantes y precios más bajos que en el centro.',
    mira: 'La calle de los desayunos, un fin de semana por la mañana.',
    precio: 'Gratis', tiempo: 'Una hora, comiendo algo', llegar: 'A cinco minutos del embarcadero de Besiktas.',
    mapa: 'Beşiktaş Balık Pazarı, İstanbul',
  },
  'Ortaköy': {
    texto: 'Una plaza pequeña junto al agua, con una mezquita blanca y el puente del Bósforo justo detrás.',
    mira: 'La foto de la mezquita con el puente. Por la tarde la luz le da de lado.',
    precio: 'Gratis', tiempo: 'Una hora', llegar: 'Autobús por la costa o media hora andando desde Besiktas.',
    mapa: 'Ortaköy Camii, İstanbul', foto: f['estambul-ortakoy'],
  },
  // Asia
  'Mercado de Kadiköy': {
    texto: 'Pescaderías, encurtidos, queserías y restaurantes en unas pocas calles. Aquí se viene con hambre y a mediodía.',
    mira: 'Günesli Bahçe, la calle donde están Çiya y Halil Lahmacun.',
    precio: 'Gratis', tiempo: 'Una o dos horas, comiendo', llegar: 'Ferry a Kadiköy y siete minutos a pie.',
    mapa: 'Kadıköy Çarşı, Güneşli Bahçe Sokak, İstanbul', foto: f['estambul-haydarpasa'],
  },
  'Moda': {
    texto: 'El paseo de los vecinos: césped, mar y gente con termos de té al caer la tarde.',
    mira: 'La puesta de sol desde las rocas, con la ciudad vieja al fondo.',
    precio: 'Gratis', horario: 'Siempre abierto', tiempo: 'Una hora y media', llegar: 'Veinte minutos andando desde el embarcadero de Kadiköy.',
    mapa: 'Moda Sahili, Kadıköy, İstanbul',
  },
  'La Torre de la Doncella': {
    texto: 'Una torre en un islote, frente a Üsküdar. Se puede entrar, pero lo mejor es mirarla desde la orilla con un té.',
    mira: 'El atardecer desde los escalones de Salacak, con Santa Sofía detrás de la torre.',
    precio: 'Desde la orilla, gratis. Entrar, unos 30 € más el barco', tiempo: 'Una hora en la orilla', llegar: 'Ferry o Marmaray a Üsküdar y quince minutos a pie por la costa.',
    mapa: 'Kız Kulesi, İstanbul', foto: f['estambul-doncella'],
  },
  'Kuzguncuk': {
    texto: 'Un barrio de casas de madera con un huerto vecinal y una sinagoga cerca de una iglesia y una mezquita.',
    mira: 'Icadiye, la calle principal, con sus cafés, y el huerto.',
    precio: 'Gratis', tiempo: 'Una hora', llegar: 'Un paseo largo desde Üsküdar por la orilla, o unos minutos en autobús.',
    mapa: 'Kuzguncuk, Üsküdar, İstanbul',
  },
  // Fuera de la ciudad
  'Recorrido corto': {
    texto: 'Dos horas de barco sin bajar: palacios, casas de madera y los dos lados del Bósforo. Son barcos normales de la naviera pública, con té.',
    precio: '340 liras, unos 6 €', horario: 'Sale de Eminönü a las 14:40. Horario de invierno, hasta el 27/06/2027', tiempo: '2 horas', llegar: 'Muelle de Eminönü, taquilla de Sehir Hatlari. Tranvía T1, parada Eminönü.',
    mapa: 'Eminönü Boğaz İskelesi, İstanbul', foto: f['estambul-ferry'],
  },
  'Recorrido largo': {
    texto: 'Llega casi al mar Negro y para en Anadolu Kavagi, un pueblo de pescadores con un castillo encima. Hay tiempo para comer y subir.',
    precio: '640 liras ida y vuelta, unos 11,50 €', horario: 'Sale de Eminönü a las 10:35, llega a las 12:25 y vuelve a las 15:00', tiempo: 'Casi todo el día', llegar: 'Sale del mismo muelle de Eminönü. El punto marca Anadolu Kavagi, donde termina.',
    mapa: 'Anadolu Kavağı İskelesi, İstanbul',
  },
  'Büyükada en bicicleta': {
    texto: 'La isla grande, sin coches ni calesas: se va a pie, en bici o en vehículos eléctricos entre pinos y casas de madera. La vuelta entera tiene cuestas.',
    tiempo: 'Medio día', llegar: 'Ferry desde Kabatas o Bostanci. El punto marca el embarcadero.',
    precio: 'Ferry, 151,23 liras por trayecto, unos 2,70 €', mapa: 'Büyükada İskelesi, Adalar, İstanbul',
  },
  'Monasterio de San Jorge': {
    texto: 'En lo más alto de Büyükada. La última subida es a pie y las vistas llegan hasta la ciudad.',
    tiempo: 'Una hora, con la subida', mapa: 'Aya Yorgi Kilisesi, Büyükada, İstanbul',
  },
  // Solo en los planes
  'Ferry de Eminönü a Üsküdar': {
    texto: 'El mejor paseo en barco de la ciudad es un transporte público. En veinte minutos pasas de Europa a Asia con las mezquitas a la espalda.',
    mira: 'Siéntate fuera, en los bancos de popa, y pide un té.',
    precio: '58,52 liras, alrededor de 1 €', horario: 'Salen barcos cada poco, todo el día', tiempo: '20 minutos', llegar: 'Muelle de Üsküdar en Eminönü. Tranvía T1, parada Eminönü. Se paga con la Istanbulkart en el torno.',
    mapa: 'Eminönü Üsküdar İskelesi, İstanbul', foto: f['estambul-ferry'],
  },
}

/** Con su punto; los de comer no llevan más, porque su ficha ya está en «mesas». */
export const sitiosEstambul: Record<string, Detalle> = Object.fromEntries(
  [...new Set([...Object.keys(fichas), ...Object.keys(puntosEstambul)])].map((nombre) => [nombre, { ...fichas[nombre], en: puntosEstambul[nombre] }]),
)
