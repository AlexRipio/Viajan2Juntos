/** Dónde aterriza cada plan [longitud, latitud]. Sin su aeropuerto aquí, la ruta empieza en la primera parada. */
export const aeropuertos: Record<string, [number, number]> = {
  CMB: [79.8841, 7.1808],
  MNL: [121.0194, 14.5086],
  RAK: [-8.0363, 31.6069],
  FCO: [12.2508, 41.8003],
  BGY: [9.7042, 45.6739],
  VCE: [12.3519, 45.5053],
  SVQ: [-5.8931, 37.418],
  AGP: [-4.4991, 36.6749],
  ALC: [-0.5582, 38.2822],
  OVD: [-6.0346, 43.5636],
  TIA: [19.7206, 41.4147],
  IST: [28.7519, 41.2753],
  SJO: [-84.2088, 9.9939],
}

/** Paradas de las guías que no tienen ficha en src/data/guias [latitud, longitud]. */
export const sueltas: Record<string, Record<string, [number, number]>> = {
  albania: { tirana: [41.3275, 19.8187], berat: [40.7058, 19.9522], himare: [40.1019, 19.7447], gjirokaster: [40.0758, 20.1389], ksamil: [39.7689, 20.0003] },
  'costa-rica-2026': { alajuela: [9.9672, -84.2627], arenal: [10.4704, -84.6448], monteverde: [10.3165, -84.8247], 'santa-teresa': [9.6425, -85.1665], 'manuel-antonio': [9.4205, -84.1595], 'puerto-viejo': [9.6565, -82.7535] },
}
