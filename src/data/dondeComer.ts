import { fotosDestino as f } from './fotosViajes'
import type { TripImage } from './images'
import { sitiosLisboa } from './guias/sitios/lisboa'
import type { Apunte, Detalle, Fuente, Guia } from './guias/tipos'

/* Páginas cortas de dónde comer en ciudades que aún no tienen guía entera. Al publicar la guía, esto pasa a su sección «mesas». */
export type DondeComer = {
  ciudad: string
  pais: string
  titulo: string
  descripcion: string
  /** AAAA-MM-DD. */
  publicado: string
  revisado: string
  entradilla: string
  foto: TripImage
  color: string
  mesas: NonNullable<Guia['mesas']>
  /** El punto de cada sitio, por su nombre. */
  sitios?: Record<string, Detalle>
  consejos: Apunte[]
  fuentes: Fuente[]
}

export const dondeComer: Record<string, DondeComer> = {
  lisboa: {
    ciudad: 'Lisboa', pais: 'Portugal',
    titulo: 'Dónde comer en Lisboa: 10 sitios con mapa y precio',
    descripcion: 'Dónde comer en Lisboa: pastel de nata, arroz de marisco, gambas al ajillo, ceviche, tarta de chocolate y ginjinha, con dirección, mapa, precio y horario.',
    publicado: '2027-01-02', revisado: '2027-01-02',
    entradilla: 'Del primer pastel de nata a la última ginjinha, con dirección, mapa, precio y horario.',
    foto: f['lisboa-tranvia'], color: '#1c6783',
    sitios: sitiosLisboa,
    mesas: {
      titulo: 'Diez sitios, del café a la cena',
      texto: 'Los seis primeros resumen la ciudad en seis antojos. Los otros cuatro completan los días con tascas y un clásico de Belém. Toca un número del mapa y vas a su ficha.',
      grupos: [
        {
          nombre: 'Los seis antojos',
          sitios: [
            {
              nombre: 'Manteigaria', zona: 'Chiado', foto: f['plato-nata'],
              texto: 'Pasteles de nata que salen del horno por tandas, a la vista. Se comen en la barra, todavía calientes.',
              pide: 'Un pastel de nata con canela y un café. Cuenta con repetir.',
              direccion: 'Rua do Loreto 2, 1200-242 Lisboa', precio: 'De 1,30 a 1,50 € cada uno (de mayo a diciembre de 2026)', horario: 'Todos los días, de 8:00 a 24:00',
              llegar: 'Metro Baixa-Chiado, salida a Largo do Chiado, y tres minutos andando. Está junto a la plaza de Camões.',
              mapa: 'Manteigaria, Rua do Loreto 2, Lisboa',
            },
            {
              nombre: 'Uma Marisqueira', zona: 'Baixa', foto: f['plato-arroz-marisco'],
              texto: 'Un comedor sencillo que se ha hecho conocido por un plato. Lo sirven en la olla, caldoso y con mucho marisco.',
              pide: 'El arroz de marisco. Viene en una olla para compartir y se cobra por persona.',
              direccion: 'Rua dos Sapateiros 177, 1100-577 Lisboa', precio: '19,90 € por persona (mayo de 2026)', horario: 'Todos los días, de 10:00 a 22:30. Alguna ficha antigua dice que el domingo cierra: llama antes si vas ese día',
              llegar: 'Metro Rossio o Baixa-Chiado, a menos de cinco minutos. Suele haber cola a las horas de comer.',
              mapa: 'Uma Marisqueira, Rua dos Sapateiros 177, Lisboa',
            },
            {
              nombre: 'Cervejaria Ramiro', zona: 'Intendente', foto: f['plato-gambas-ajillo'],
              texto: 'Marisquería de mesas corridas y ruido. El marisco se cobra al peso, así que la cuenta depende de lo que te animes a pedir.',
              pide: 'Gambas al ajillo y almejas à Bulhão Pato. Se termina con un prego, el bocadillo de ternera, que aquí hace de postre.',
              direccion: 'Avenida Almirante Reis 1 H, 1150-007 Lisboa', precio: '14,44 € las gambas al ajillo y 7,20 € el prego (octubre de 2026). Una comida completa ronda los 40 a 65 € por persona', horario: 'De martes a sábado, de 12:00 a 24:00; domingo, hasta las 23:00. Lunes, cerrado',
              llegar: 'Metro Intendente, a dos minutos. Ve a las 12:00 o reserva en su web: piden 25 € por persona, que se descuentan de la cuenta.',
              mapa: 'Cervejaria Ramiro, Avenida Almirante Reis 1, Lisboa',
            },
            {
              nombre: 'A Cevicheria', zona: 'Príncipe Real', foto: f['plato-ceviche'],
              texto: 'Local pequeño del chef Kiko Martins, con un pulpo enorme colgado del techo. Cocina peruana con pescado portugués.',
              pide: 'El ceviche de corvina, que es el clásico de la carta.',
              direccion: 'Rua Dom Pedro V 129, 1250-096 Lisboa', precio: '23 € el ceviche de corvina (octubre de 2026)', horario: 'Todos los días, de 12:00 a 23:00',
              llegar: 'Metro Rato y unos diez minutos andando, o cuesta arriba desde Chiado. Para dos personas no suelen coger reservas: apúntate en la puerta.',
              mapa: 'A Cevicheria, Rua Dom Pedro V 129, Lisboa',
            },
            {
              nombre: 'Landeau Chocolate', zona: 'LX Factory', foto: f['plato-tarta-chocolate'],
              texto: 'Hacen una tarta de chocolate y poco más. Por fuera parece normal; por dentro lleva capas de texturas distintas.',
              pide: 'Una porción para dos, que es densa, y un café.',
              direccion: 'LX Factory, Rua Rodrigues de Faria 103, 1300-501 Lisboa. Hay otra en Rua das Flores 70, en Chiado', precio: 'Entre 5 y 5,50 € la porción (orientativo, 2026)', horario: 'De 12:00 a 19:00, según las fichas consultadas. Confírmalo si vas a última hora',
              llegar: 'Tranvía 15E, parada Calvário, y cinco minutos andando. Los fines de semana hay cola.',
              mapa: 'Landeau Chocolate, LX Factory, Rua Rodrigues de Faria 103, Lisboa',
            },
            {
              nombre: 'A Ginjinha', zona: 'junto a Rossio', foto: f['lisboa-ginjinha'],
              texto: 'Un mostrador diminuto donde solo se sirve licor de guindas. Se bebe de pie, en la plaza.',
              pide: 'Una ginjinha «com elas», con guindas en el vaso, o «sem elas», sin ellas.',
              direccion: 'Largo de São Domingos 8, 1100-201 Lisboa', precio: 'De 1,50 a 2 € el vasito (de octubre a diciembre de 2026)', horario: 'Todos los días, desde las 9:00 o 10:00 hasta las 22:00',
              llegar: 'Metro Rossio, a un minuto. Lleva monedas.',
              mapa: 'A Ginjinha, Largo de São Domingos 8, Lisboa',
            },
          ],
        },
        {
          nombre: 'Cuatro más para completar los días',
          sitios: [
            { nombre: 'As Bifanas do Afonso', zona: 'Baixa', texto: 'Ventanilla y barra para un bocadillo de cerdo en su salsa. Comida rápida de la de siempre.', pide: 'Una bifana con mostaza y una cerveza pequeña.', direccion: 'Rua da Madalena 146, Lisboa', precio: 'De 2,50 a 4 € (diciembre de 2026)', horario: 'Entre semana, hasta las 18:30; sábado, hasta el mediodía. Domingo, cerrado', llegar: 'A cinco minutos del metro Rossio, camino de Alfama.', mapa: 'As Bifanas do Afonso, Rua da Madalena 146, Lisboa' },
            { nombre: 'Zé da Mouraria', zona: 'Mouraria', texto: 'Casa de comidas de barrio, con raciones grandes y mesas que se comparten.', pide: 'El bacalao del día. Antes de pedir un plato por cabeza, pregunta el tamaño.', direccion: 'Rua João do Outeiro 24, Lisboa', precio: 'Entre 10 y 12 € por persona (orientativo, 2026)', horario: 'Solo comidas. Domingo, cerrado', llegar: 'Metro Martim Moniz, a tres minutos.', mapa: 'Zé da Mouraria, Rua João do Outeiro 24, Lisboa' },
            { nombre: 'O Velho Eurico', zona: 'Mouraria', texto: 'Tasca joven con recetas portuguesas de siempre. Se llena, así que conviene reservar.', pide: 'Bacalhau à Brás y dos o tres petiscos para compartir.', direccion: 'Largo de São Cristóvão 3, Lisboa', precio: 'Petiscos de 6 a 14 € y principales de hasta 22 € (diciembre de 2026)', horario: 'De martes a sábado, de 12:00 a 15:00 y de 19:30 a 22:30', llegar: 'Metro Rossio o Martim Moniz, y cinco minutos cuesta arriba.', mapa: 'O Velho Eurico, Largo de São Cristóvão 3, Lisboa' },
            { nombre: 'Pastéis de Belém', zona: 'Belém', texto: 'La pastelería que hizo famosa la receta, al lado del monasterio de los Jerónimos. Aquí no los llaman de nata, sino de Belém.', pide: 'Media docena, con canela y azúcar. La cola de dentro, la de sentarse, suele ir más rápida de lo que parece.', direccion: 'Rua de Belém 84 a 92, Lisboa', precio: 'De 1,30 a 1,60 € cada uno (de octubre a diciembre de 2026)', horario: 'Todos los días, de 8:00 a 21:00', llegar: 'Tranvía 15E desde Praça da Figueira o Praça do Comércio, parada Mosteiro dos Jerónimos.', mapa: 'Pastéis de Belém, Rua de Belém 84, Lisboa' },
          ],
        },
      ],
      nota: 'Las fotos son de los platos, no de cada local, salvo la de A Ginjinha. Precios y horarios son los últimos que se han encontrado publicados. Selección hecha con guías y cartas: ningún sitio ha pagado por salir aquí y los enlaces no son de afiliado.',
    },
    consejos: [
      { titulo: 'El pan y las aceitunas se pagan', texto: 'Es el «couvert». Lo dejan en la mesa sin preguntar y, si lo comes, va a la cuenta. Si no lo quieres, dilo al sentarte y se lo llevan.' },
      { titulo: 'Pregunta por la media ración', texto: 'En las tascas muchos platos existen en «meia dose». Con una entera comen dos.' },
      { titulo: 'El marisco va al peso', texto: 'Pide que te digan el precio por kilo y cuánto pesa la pieza antes de que entre en la cocina.' },
      { titulo: 'Muévete en metro y tranvía', texto: 'El billete sencillo de metro y Carris cuesta 2 € desde el 01/01/2027. Con saldo «zapping» en la tarjeta, cada viaje sale a 1,79 €.' },
    ],
    fuentes: [
      { nombre: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', que: 'Mapa y punto de cada sitio', fecha: 'Consultado el 02/01/2027' },
      { nombre: 'NiT: Uma', url: 'https://www.nit.pt/comida/restaurantes/este-arroz-de-marisco-lisboeta-e-considerado-o-melhor-do-mundo-vende-400-pratos-por-dia', que: 'Arroz de marisco: precio y horario', fecha: '30/05/2026' },
      { nombre: 'Citorah', url: 'https://citorah.com/lisbon/guides/where-to-eat-lisbon-2026', que: 'Ramiro, A Cevicheria, O Velho Eurico y Pastéis de Belém', fecha: '22/10/2026' },
      { nombre: 'Map and Camera', url: 'https://mapandcamera.com/lisbon-food-guide-to-the-must-try-dishes/', que: 'Bifanas, Zé da Mouraria, pasteles y ginjinha', fecha: '31/12/2026' },
      { nombre: 'Lisbon Tourism', url: 'https://www.lisbontourism.org/best-restaurants-lisbon/', que: 'Precios por restaurante', fecha: '27/12/2026' },
      { nombre: 'Yellow Cab Tours', url: 'https://yellowcabtttours.pt/es/blog/what-to-eat-in-lisbon/', que: 'Manteigaria y A Ginjinha', fecha: '28/10/2026' },
      { nombre: 'Mes Prestiges: Manteigaria', url: 'https://mesprestiges.com/es/lisboa/places/manteigaria-chiado', que: 'Dirección y horario', fecha: 'Mayo de 2026' },
      { nombre: 'Mes Prestiges: Ramiro', url: 'https://mesprestiges.com/es/lisboa/places/cervejaria-ramiro', que: 'Carta con precios', fecha: '09/06/2026' },
      { nombre: 'Time Out: A Cevicheria', url: 'https://www.timeout.pt/lisboa/pt/restaurantes/a-cevicheria', que: 'Dirección y horario', fecha: '11/06/2026' },
      { nombre: 'The Portugal Guides', url: 'https://www.theportugalguides.com/es/gastronomia/lisbon-restaurants/', que: 'Landeau y Zé da Mouraria: precios orientativos', fecha: '2026, sin día' },
      { nombre: 'Restaurant Guru: Landeau', url: 'https://restaurantguru.com/Landeau-Lisbon', que: 'Horario', fecha: '04/12/2026' },
      { nombre: 'Ekonomista', url: 'https://www.e-konomista.pt/transportes-2027-passes-bilhetes/', que: 'Precio del transporte en 2027', fecha: '28/12/2026' },
    ],
  },
}
