import { fotosDestino as f } from '../fotosViajes'
import { conMesas } from './mesas/montar'
import { mesasCalpe } from './mesas/calpe'
import { sitiosCalpe } from './sitios/calpe'
import type { Guia } from './tipos'

export const calpe: Guia = conMesas({
  titulo: 'Guía de Calpe: Peñón de Ifach, calas, arroces y trucos',
  descripcion: 'Calpe en 2, 3 o 4 días: cómo reservar el Peñón de Ifach, calas, Muralla Roja, arroces junto a la lonja, dónde dormir y excursiones a Altea y las Fuentes del Algar.',
  revisado: '2027-01-02',
  entradilla: 'Una roca de 332 metros, dos playas a los lados y flamencos detrás de los apartamentos.',
  intro: [
    'De lejos, Calpe es una fila de torres. Acércate. Entre los edificios hay unas salinas con flamencos, unas piscinas romanas en las que te puedes bañar y un casco antiguo pequeño que se ve en una hora y se cena en dos.',
    'El Peñón necesita reserva y ganas de madrugar. Lo demás se improvisa: cala por la mañana, arroz a mediodía y paseo cuando baja el sol. Si vienes fuera de julio y agosto, mejor.',
  ],
  lema: { before: 'En Calpe todo se mide por el Peñón: si lo ves limpio,', accent: 'hay día;', after: 'si lleva sombrero, hay arroz.' },
  datos: [['Tiempo ideal', '2 o 3 días'], ['Mejor época', 'Abril a junio, septiembre y octubre'], ['Reserva sí o sí', 'La subida al Peñón. Es gratis'], ['Cómo llegar', 'Aeropuerto de Alicante; el TRAM para en Calpe']],
  sitios: sitiosCalpe,
  paradas: [
    {
      id: 'penon', nombre: 'Peñón de Ifach', tiempo: 'Una mañana', en: [38.6336, 0.0744], buscar: 'Peñón de Ifach, Calpe', foto: f['calpe-penon'],
      texto: 'Un parque natural que cabe en una roca. La primera parte es un paseo entre pinos. Después del túnel es otra cosa: piedra pulida, cadenas y tramos con caída.',
      ver: [
        { titulo: 'Hasta el túnel', texto: 'Unos 20 o 30 minutos por un camino cómodo. Vistas de sobra a las dos playas. Para ir con niños o si tienes vértigo, este es el plan.' },
        { titulo: 'Hasta la cumbre', texto: 'De dos horas y media a tres, ida y vuelta. Entran 300 personas al día, con reserva gratuita y nominal en la web del parque. Se abre unos 9 o 10 días antes. El parque desaconseja a los menores pasar del túnel.' },
        { titulo: 'Qué llevar', texto: 'DNI, reserva descargada, bota o zapatilla con suela que agarre y litro y medio de agua por persona. No hay fuentes.' },
      ],
      truco: 'La roca está tan pisada que resbala como un mármol. Unas zapatillas viejas de correr son peor idea que unas botas feas. Y si ha llovido, déjalo para mañana.',
      llegar: 'Andando desde el puerto. El aparcamiento de abajo es pequeño y se llena pronto.',
      dormir: [
        ['Hotel RF Ifach', 'zona del puerto', 'A los pies del parque y cerca de los restaurantes.'],
        ['Porto Calpe', 'zona del puerto, sencillo', 'Piscina y aparcamiento gratuito en las inmediaciones.'],
      ],
      comer: [
        ['Baydal', 'frente a la lonja', 'Arroces y pescado. Abre todos los días.'],
        ['El Faro del Puerto', 'explanada del puerto', 'Marisco y arroz con los barcos delante. Reserva el fin de semana.'],
        ['Las Barcas', 'junto a la lonja', 'Ve a media tarde y verás el movimiento del puerto.'],
        ['Taberna del Port', 'más informal', 'Para picar algo sin comprometerte con un arroz.'],
      ],
    },
    {
      id: 'playas', nombre: 'Playas, Baños de la Reina y salinas', tiempo: '1 día', en: [38.6412, 0.0566], buscar: 'Baños de la Reina, Calpe', foto: f['calpe-playa'],
      texto: 'Dos arenales largos separados por la roca y, entre medias, el rincón más curioso del pueblo.',
      ver: [
        { titulo: 'Baños de la Reina', texto: 'Piscinas cuadradas talladas en la piedra a la orilla del mar. Eran viveros romanos de pescado, con sus canales. Hoy la gente se baña dentro. Lleva gafas de bucear.' },
        { titulo: 'Las salinas', texto: 'Una laguna en pleno centro, con flamencos buena parte del año. El paseo de alrededor es llano y se hace en media hora larga.' },
        { titulo: 'Arenal-Bol o La Fossa', texto: 'El Arenal tiene ambiente, paseo y atardecer. La Fossa, al otro lado, es más familiar, con el Peñón encima y sol de mañana.' },
      ],
      truco: 'Los flamencos se acercan más al paseo a primera hora, antes de que haya perros y corredores. Con el Peñón de fondo es la foto de Calpe que nadie espera.',
      llegar: 'El paseo marítimo une el puerto y el Arenal en unos dos kilómetros.',
      dormir: [
        ['Hotel Bahía Calpe', 'Arenal, 4 estrellas', 'Primera línea.'],
        ['Gran Hotel Sol y Mar', 'solo adultos', 'Frente al mar y a un paso del casco antiguo.'],
        ['AR Roca Esmeralda', 'La Fossa', 'Grande, con piscina y spa. Cómodo para familias.'],
      ],
      dormirMas: 'También hay muchos apartamentos: Amatista en el Arenal o Calpe Beach II cerca del puerto. En invierno bajan mucho.',
      comer: [
        ['El Andaluz', 'zona Arenal', 'Arrocería y tapas. Cierra los lunes.'],
        ['Topacio III', 'La Fossa', 'Tapas y platos combinados después de la playa.'],
        ['El Cantal', 'con vistas', 'Arroz y pescado mirando al mar.'],
      ],
    },
    {
      id: 'casco-antiguo', nombre: 'Casco antiguo', tiempo: 'Una tarde', en: [38.6447, 0.0445], buscar: 'Casco antiguo de Calpe', foto: f['calpe-puerto'],
      texto: 'Cuatro calles en cuesta, murales, restos de muralla y una torre. Pequeño y con más encanto de noche.',
      ver: [
        { titulo: 'Calle Puchalt', texto: 'La escalera pintada con la bandera. Pasa pronto si la quieres sin gente.' },
        { titulo: 'Torreón de la Peça', texto: 'Parte de la muralla que defendía el pueblo de los piratas. Dentro hay un museo de coleccionismo, gratis.' },
        { titulo: 'Plaza de la Villa', texto: 'Iglesia, terrazas y mosaicos. El punto de partida para cenar.' },
      ],
      truco: 'Duerme aquí si vienes en verano: estás a un cuarto de hora a pie de la playa y por la noche corre algo de aire.',
      llegar: 'La estación del TRAM queda a unos 2,5 km y es cuesta arriba a la vuelta. Mejor taxi con maletas.',
      dormir: [],
      comer: [
        ['La Llar de Bárbara', 'tapas', 'En la calle Mayor. Cierra los miércoles.'],
        ['Lapsus Bistro', 'reserva', 'Pocas mesas y cocina con ganas. Cierra los miércoles.'],
        ['El Arco', 'mediterráneo e italiano', 'En la plaza de la Villa. Cierra los martes.'],
        ['Komfort', 'Bib Gourmand', 'La distinción Michelin a la buena relación entre calidad y precio.'],
      ],
      comerMas: 'Para celebrar algo, Calpe tiene tres restaurantes con estrella: Audrey’s, Beat y Orobianco.',
    },
    {
      id: 'manzanera', nombre: 'Muralla Roja y calas', tiempo: 'Media jornada', en: [38.6318, 0.0147], buscar: 'La Manzanera, Calpe', foto: f['calpe-muralla-roja'],
      texto: 'Al sur la costa se rompe en calas pequeñas. Encima está el edificio más famoso de Bofill, que es una casa de vecinos.',
      ver: [
        { titulo: 'La Muralla Roja', texto: 'Privada. No se puede entrar si no te alojas dentro, y los vecinos están cansados de que se cuelen. Se ve bien desde el camino de la cala y desde el agua.' },
        { titulo: 'Xanadú', texto: 'El edificio verde de al lado, del mismo arquitecto. Quiso que se pareciera al Peñón.' },
        { titulo: 'Cala de la Manzanera y Les Urques', texto: 'Roca, agua muy clara y poca arena. Escarpines y tubo.' },
        { titulo: 'Morro de Toix', texto: 'Mirador en el otro extremo de la bahía, en coche. Atardecer con el Peñón enfrente.' },
      ],
      truco: 'La mejor vista de la Muralla Roja es desde un kayak. Sales del Arenal, pasas por debajo del acantilado y de paso te bañas en calas sin camino.',
      llegar: 'En coche o a pie desde el Arenal, algo menos de una hora por la costa.',
      dormir: [], comer: [],
    },
    {
      id: 'alrededores', aparte: true, nombre: 'Altea, Guadalest y Fuentes del Algar', tiempo: '1 día', en: [38.5989, -0.0514], buscar: 'Altea, Alicante', fotoMovil: f['altea-iglesia'],
      texto: 'Tres pueblos y un río en un radio de media hora. Con coche los juntas en un día.',
      ver: [
        { titulo: 'Fuentes del Algar', texto: 'Cascadas y pozas heladas. Unos 5 € de mediados de junio a mediados de octubre, y 4 € el resto. En invierno cierran pronto, sobre las 15:30.' },
        { titulo: 'Altea', texto: 'Cuestas blancas, buganvillas y una cúpula azul. Sube al atardecer y quédate a cenar.' },
        { titulo: 'Guadalest', texto: 'Un castillo sobre una peña y un embalse turquesa. Ve antes de las 11:00 o después de las 17:00, cuando se van los autocares.' },
        { titulo: 'Moraira', texto: 'Más al norte. Puerto pequeño y mercado de los viernes.' },
      ],
      truco: 'En las Fuentes del Algar no te pongas crema antes de bañarte: es un humedal protegido. Y mete escarpines, que la piedra resbala.',
      llegar: 'Altea tiene parada de TRAM. A Guadalest y al Algar, coche.',
      dormir: [], comer: [],
    },
  ],
  rutas: [
    { nombre: '3 días', para: 'Peñón, mar y pueblos', dias: [['Día 1', 'Salinas, Baños de la Reina y casco antiguo.'], ['Día 2', 'Peñón a primera hora, arroz en el puerto y siesta en La Fossa.'], ['Día 3', 'Fuentes del Algar, Guadalest y atardecer en Altea.']] },
    { nombre: '2 días', para: 'Fin de semana', dias: [['Sábado', 'Calas, kayak y cena en el casco antiguo.'], ['Domingo', 'Peñón temprano y arroz con reserva.']] },
    { nombre: 'Plan de invierno', para: 'Que existe', dias: [['Mañana', 'Peñón sin calor o ruta a Oltà, la sierra de detrás.'], ['Tarde', 'Flamencos, lonja y puchero de pulpo.']] },
  ],
  platos: [
    { nombre: 'Arròs del senyoret', texto: 'Arroz con el marisco ya pelado, para no mancharte. Mínimo dos personas.' },
    { nombre: 'Llauna de Calp', texto: 'Pescado al horno en bandeja, con patata, ajo y pimentón. El plato del pueblo.' },
    { nombre: 'Arroz a banda', texto: 'Cocido en caldo de pescado, con alioli.' },
    { nombre: 'Putxero de polp', texto: 'Cocido de pulpo seco. De invierno.' },
    { nombre: 'Arròs amb fessols i naps', texto: 'Arroz caldoso con alubias y nabos.' },
    { nombre: 'Gamba de Calpe', texto: 'A la plancha y con sal. Pregunta el precio antes.' },
    { nombre: 'Coca', texto: 'De verdura, de atún o de tomate. Desayuno de horno.' },
  ],
  trucos: [
    { titulo: 'Busca el sello Peix de Calp', texto: 'Indica que el pescado se ha desembarcado en este puerto. Lo verás en cartas y pescaderías.' },
    { titulo: 'La subasta, por la tarde', texto: 'Los barcos vuelven y la lonja subasta. Se puede mirar, pero no comprar.' },
    { titulo: 'El arroz se encarga', texto: 'Llama por la mañana, di cuántos sois y a qué hora. Te sientas y llega.' },
    { titulo: 'El Peñón se cierra', texto: 'En días de riesgo de incendio no dejan subir. Pasó en julio y agosto de 2026. Mira los avisos del parque la noche antes.' },
    { titulo: 'La reserva se libera', texto: 'Hay quien la anula en el último momento. Si no queda sitio, vuelve a mirar la tarde anterior.' },
    { titulo: 'El trenet', texto: 'La línea 9 del TRAM une Benidorm, Altea, Calpe y Dénia, entre viaductos y túneles junto al mar. Para seguir hasta Alicante se cambia en Benidorm. Pasa cada una o dos horas: mira el horario.' },
    { titulo: 'Oltà, la vista al revés', texto: 'Todo el mundo sube al Peñón para ver Calpe. Desde la sierra de Oltà ves Calpe con el Peñón, sin cupo ni reserva.' },
  ],
  historias: [
    { titulo: 'La cuerda del Peñón', texto: 'Durante siglos, para llegar arriba había que trepar por una soga. El túnel se abrió en 1918 y acabó con el problema.' },
    { titulo: 'Los baños de una reina que no existió', texto: 'La leyenda habla de una reina mora que se bañaba aquí. La realidad huele peor: eran criaderos de pescado.' },
    { titulo: 'Moros, cristianos y una mujer', texto: 'En octubre las fiestas recuerdan un ataque pirata. En la historia del pueblo sale Caragol, el vecino que cerró la puerta de la muralla a tiempo.' },
  ],
  moverse: [
    { titulo: 'Sin coche', texto: 'El pueblo se hace a pie y el TRAM llega a Altea, Benidorm y Dénia. Desde Alicante capital, con transbordo en Benidorm.' },
    { titulo: 'Con coche', texto: 'Útil para las calas del sur, el interior y Moraira. En agosto, aparca lejos y anda.' },
  ],
  cuando: [
    { titulo: 'Abril a junio', texto: 'El mejor momento para el Peñón. El agua, fresca hasta finales de mayo.' },
    { titulo: 'Julio y agosto', texto: 'Playa llena y calor. Subida solo a primera hora y cenas con reserva.' },
    { titulo: 'Septiembre y octubre', texto: 'Mar templado, precios más bajos y fiestas. Alguna tormenta fuerte.' },
    { titulo: 'Invierno', texto: 'Suave y tranquilo. Muchos restaurantes cierran unas semanas en enero.' },
  ],
  presupuesto: { nota: 'No hemos encontrado precios actuales de hotel que se puedan contrastar, así que no damos cifra: cambian mucho entre invierno y agosto.', filas: [['Subir al Peñón', 'gratis, con reserva'], ['Baños de la Reina y salinas', 'gratis'], ['Torreón de la Peça', 'gratis'], ['Fuentes del Algar', '4 € en baja, 5 € en alta'], ['TRAM', 'según zonas; se compra en la máquina']] },
  preparar: [
    { titulo: 'La reserva del Peñón', texto: 'Una por persona y día, también para niños. Se hace en la web de parques naturales de la Generalitat Valenciana, la única oficial.' },
    { titulo: 'Qué meter', texto: 'Bota con suela, escarpines, gafas de bucear y una chaqueta fina para el viento de la cumbre.' },
    { titulo: 'Con perro', texto: 'Las fuentes no coinciden sobre si pueden entrar atados al parque. Pregúntalo antes en el centro de visitantes: 965 693 300.' },
  ],
  evitar: ['Subir con sandalias. Después del túnel la roca no perdona.', 'Colarte en la Muralla Roja.', 'Pagar a quien vende la reserva del Peñón. Es gratuita.', 'Empezar la subida a mediodía en verano.', 'Dar de comer a las gaviotas de la cumbre.'],
  dudas: [
    { pregunta: '¿Hay que reservar para subir al Peñón de Ifach?', respuesta: 'Sí, para pasar del túnel. Es gratis, hay 300 plazas al día y se abre unos 9 o 10 días antes. Hasta el túnel se puede pasear.' },
    { pregunta: '¿Es difícil?', respuesta: 'Hasta el túnel, no. Después hay cadenas, roca resbaladiza y tramos expuestos. Hace falta algo de forma física y no tener vértigo.' },
    { pregunta: '¿Se puede visitar la Muralla Roja?', respuesta: 'Por dentro no, salvo que te alojes en ella. Es una comunidad de vecinos. Se ve desde fuera.' },
    { pregunta: '¿Se puede ir sin coche?', respuesta: 'Sí, si te basta con Calpe, Altea y Benidorm. Para Guadalest y el Algar, coche o excursión.' },
  ],
  fuentes: [
    { nombre: 'Parque Natural del Penyal d’Ifac', url: 'https://parquesnaturales.gva.es/es/web/pn-penyal-d-ifac', que: 'Reserva y avisos', fecha: 'Mira el aviso del día', oficial: true },
    { nombre: 'Clubrent: Peñón de Ifach', url: 'https://clubrent.es/penon-de-ifach', que: 'Cupo, plazos y cierres de 2026', fecha: '04/12/2026' },
    { nombre: 'Siguiendo la senda', url: 'https://siguiendolasenda.es/penon-de-ifach/', que: 'Tiempos y equipo', fecha: '2026' },
    { nombre: 'Tribuna Viajera', url: 'https://tribunaviajera.com/2026/11/25/gastronomia/rutas/donde-comer-en-calpe-18192/', que: 'Arroces y lonja', fecha: '25/11/2026' },
    { nombre: 'Clubrent: dónde comer', url: 'https://clubrent.es/donde-comer-calpe', que: 'Restaurantes y días de cierre', fecha: 'Diciembre de 2026' },
    { nombre: 'Vamos Alicante', url: 'https://vamosalicante.com/tram/guia-completa', que: 'Línea 9 del TRAM', fecha: '2026' },
    { nombre: 'Transfer4u', url: 'https://transfer4u.es/en/fuentes-del-algar-what-to-see-prices-opening-hours-and-how-to-get-there/', que: 'Fuentes del Algar', fecha: '17/08/2026' },
    { nombre: 'Imanes de viaje', url: 'https://imanesdeviaje.com/que-ver-en-calpe/', que: 'Calas y casco antiguo', fecha: '30/08/2023' },
    { nombre: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', que: 'El punto de cada sitio y los horarios de los restaurantes', fecha: 'Consultado el 02/01/2027' },
  ],
}, {
  titulo: 'Restaurantes en Calpe',
  texto: 'Arroz junto a la lonja, tapas en el casco antiguo y dos sitios cerca de la playa.',
  nota: 'Los horarios son los que constan en OpenStreetMap y cambian con la temporada: confírmalos antes de ir. Los sitios sin número no los hemos podido situar con seguridad; su botón abre la búsqueda en Google Maps.',
}, mesasCalpe)
