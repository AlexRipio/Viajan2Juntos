import { fotosDestino as f } from '../../fotosViajes'
import { estambul } from '../estambul'
import { montar } from './montar'

export const estambulMovil = montar(estambul, {
  pasos: {
    antes: { foto: f['estambul-te'], frase: 'Cuándo ir, papeles y dinero', relato: 'Basta con el DNI si le quedan seis meses. Las entradas han subido: mira las cuentas antes de elegir.' },
    ruta: { foto: f['estambul-suleymaniye-barcos'], frase: '3, 4 o 5 días, uno a uno', relato: 'Un barrio por la mañana, otro por la tarde y un ferry en medio. Así se aguantan las cuestas.' },
    visitar: { foto: f['estambul-mezquita-azul'], frase: 'Seis planes con enlace y cada barrio', relato: 'Qué cuesta, qué es gratis y dónde se compra cada entrada.' },
    dormir: { foto: f['estambul-balat-cuesta'], frase: 'Hoteles por barrio, con su enlace', relato: 'Elige barrio primero y hotel después. Los precios se mueven: míralos con tus fechas.' },
    comer: { foto: f['plato-desayuno-turco'], frase: '16 sitios con dirección y mapa', relato: 'Del desayuno que llena la mesa al último café. Con precio, horario y qué pedir en cada sitio.' },
    moverte: { foto: f['estambul-tranvia'], frase: 'Aeropuerto, tranvía y ferris', relato: 'Una tarjeta vale para todo, también para los barcos.' },
    consejos: { foto: f['estambul-gato'], frase: 'Lo que casi nadie cuenta', relato: 'Para pagar menos, evitar los timos y saber a qué hora ir.' },
    preguntas: { foto: f['estambul-galata-aves'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de comprar el vuelo.' },
  },
  visitar: {
    sultanahmet: [
      ['Santa Sofía', 'Ayasofya, İstanbul', f['estambul-santa-sofia']],
      ['Mezquita Azul', 'Sultanahmet Camii, İstanbul', f['estambul-mezquita-azul']],
      ['Cisterna Basílica', 'Yerebatan Sarnıcı, İstanbul', f['estambul-cisterna']],
      ['Museo de Artes Turcas e Islámicas', 'Türk ve İslam Eserleri Müzesi, İstanbul'],
    ],
    topkapi: [
      ['Palacio de Topkapi', 'Topkapı Sarayı, İstanbul', f['estambul-topkapi']],
      ['Museo Arqueológico', 'İstanbul Arkeoloji Müzeleri'],
      ['Parque Gülhane', 'Gülhane Parkı, İstanbul'],
    ],
    bazares: [
      ['Gran Bazar', 'Kapalıçarşı, İstanbul', f['estambul-gran-bazar']],
      ['Mezquita de Süleymaniye', 'Süleymaniye Camii, İstanbul', f['estambul-suleymaniye']],
      ['Bazar de las Especias', 'Mısır Çarşısı, İstanbul', f['estambul-especias']],
      ['Rüstem Pasa', 'Rüstem Paşa Camii, İstanbul'],
    ],
    karakoy: [
      ['Puente de Gálata', 'Galata Köprüsü, İstanbul', f['estambul-pesca']],
      ['Torre de Gálata', 'Galata Kulesi, İstanbul', f['estambul-galata-aves']],
      ['Istanbul Modern', 'Istanbul Modern, İstanbul'],
      ['Hammam Kiliç Ali Pasa', 'Kılıç Ali Paşa Hamamı, İstanbul'],
    ],
    beyoglu: [
      ['Istiklal Caddesi', 'İstiklal Caddesi, İstanbul', f['estambul-tranvia']],
      ['Museo Pera', 'Pera Müzesi, İstanbul'],
      ['Cihangir y Çukurcuma', 'Cihangir, İstanbul'],
    ],
    balat: [
      ['Las casas de colores', 'Kiremit Caddesi, Balat, İstanbul', f['estambul-balat']],
      ['San Salvador de Cora (Kariye)', 'Kariye Camii, İstanbul'],
      ['Iglesia búlgara de San Esteban', 'Sveti Stefan Kilisesi, Balat, İstanbul'],
      ['Patriarcado de Constantinopla', 'Fener Rum Patrikhanesi, İstanbul'],
    ],
    besiktas: [
      ['Palacio de Dolmabahçe', 'Dolmabahçe Sarayı, İstanbul', f['estambul-dolmabahce']],
      ['Mercado de Besiktas', 'Beşiktaş Çarşı, İstanbul'],
      ['Ortaköy', 'Ortaköy Camii, İstanbul', f['estambul-ortakoy']],
    ],
    asia: [
      ['Mercado de Kadiköy', 'Kadıköy Çarşı, İstanbul', f['estambul-haydarpasa']],
      ['Moda', 'Moda Sahili, Kadıköy, İstanbul'],
      ['La Torre de la Doncella', 'Kız Kulesi, İstanbul', f['estambul-doncella']],
      ['Kuzguncuk', 'Kuzguncuk, İstanbul'],
    ],
  },
  platos: {
    'Para desayunar': [
      ['Desayuno turco', f['plato-desayuno-turco']],
      ['Menemen'],
      ['Simit', f['plato-simit']],
    ],
    'Brasas y masas': [
      ['Adana kebap', f['plato-adana']],
      ['Döner', f['plato-doner']],
      ['Iskender'],
      ['Lahmacun', f['plato-lahmacun']],
    ],
    'En la calle': [
      ['Balik ekmek', f['estambul-pesca'], 'En la foto, el puente de Gálata, donde se vende'],
      ['Kumpir'],
      ['Midye dolma'],
    ],
    'Dulce y café': [
      ['Baklava', f['plato-baklava']],
      ['Künefe'],
      ['Café turco', f['plato-cafe-turco']],
    ],
  },
  dormirEn: { sultanahmet: 'Estambul', topkapi: 'Estambul', karakoy: 'Estambul', beyoglu: 'Estambul', asia: 'Estambul' },
})
