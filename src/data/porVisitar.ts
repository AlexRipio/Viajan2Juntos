/* Destinos a los que todavía no hemos ido. Aquí no hay recuerdos ni fotos propias: solo datos
   comprobados, cada uno con su fuente y la fecha en que se consultó. */
export type DestinoPorVisitar = {
  slug: string
  country: string
  title: string
  subtitle: string
  aviso: string
  /** Ya tiene su propia guía completa, aunque no hayamos ido. */
  guia?: true
  ver: { titulo: string; texto: string }[]
  antes: { titulo: string; texto: string }[]
  fuentes: { nombre: string; url: string; consulta: string }[]
}

export const porVisitar: DestinoPorVisitar[] = [
  {
    slug: 'albania',
    guia: true,
    country: 'Albania',
    title: 'Albania',
    subtitle: 'Ciudades otomanas, ruinas griegas y un lago compartido',
    aviso: 'Todavía no hemos estado. Esto es lo que hemos reunido para preparar el viaje, con su fuente y su fecha.',
    ver: [
      { titulo: 'Berat', texto: 'En el centro del país. Tiene castillo, la Kala, con iglesias bizantinas y mezquitas de época otomana. Es Patrimonio Mundial junto con Gjirokastra.' },
      { titulo: 'Gjirokastra', texto: 'En el valle del río Drinos, al sur. Conserva casas de dos plantas del siglo XVII, un bazar y una mezquita del XVIII.' },
      { titulo: 'Butrint', texto: 'Ciudad antigua, griega y después romana. Patrimonio Mundial desde 1992.' },
      { titulo: 'Región de Ohrid', texto: 'Un lago que comparte con Macedonia del Norte. La parte albanesa entró en la lista de la UNESCO en 2019.' },
    ],
    antes: [
      { titulo: 'Documentación', texto: 'Con pasaporte español no hace falta visado para turismo de menos de tres meses. Se puede entrar con DNI con tres meses de validez, pero la embajada recomienda llevar también el pasaporte.' },
      { titulo: 'Dinero', texto: 'La moneda es el lek. Sacar efectivo del cajero lleva comisiones.' },
      { titulo: 'Salud', texto: 'La Tarjeta Sanitaria Europea no sirve y no hay convenio con España. Se recomienda un seguro médico y beber agua embotellada.' },
      { titulo: 'Conducir', texto: 'Hace falta el permiso internacional además del español. La tasa de alcohol permitida es cero.' },
    ],
    fuentes: [
      { nombre: 'Ministerio de Asuntos Exteriores, recomendaciones de viaje de Albania', url: 'https://www.exteriores.gob.es/es/ServiciosAlCiudadano/Paginas/Detalle-recomendaciones-de-viaje.aspx?trc=Albania', consulta: '22/12/2026' },
      { nombre: 'UNESCO, Patrimonio Mundial en Albania', url: 'https://whc.unesco.org/fr/etatsparties/AL/', consulta: '22/12/2026' },
    ],
  },
]
