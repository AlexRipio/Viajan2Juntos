import { BedDouble, Eye, Lightbulb, Navigation, Utensils } from 'lucide-react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { enMapa } from '@/src/data/guias'
import type { Parada, Sitio } from '@/src/data/guias/tipos'
import { Pestanas } from './pestanas'
import { Plegable } from './plegable'

/** Lo que es una zona, un puesto suelto o un consejo no se puede buscar por su nombre en el mapa. */
const sinFicha = /^(zona|junto|en el|tu pensión|los puestos|el kottu|las carinderias|mercado nocturno|hostal|hotel de|apartamento|barras|puestos|desayuno|la fuente|borgo|città|veronetta|san zeno|cittadella|pueblo|madfouna|plaza)/i

function Sitios({ titulo, icono, sitios, mas, zona }: { titulo: string; icono: React.ReactNode; sitios: Sitio[]; mas?: string; zona: string }) {
  return (
    <div className="parada-sitios">
      <h4>{icono} {titulo}</h4>
      <ul>
        {sitios.map(([nombre, dato, texto]) => (
          <li key={nombre}>
            <a href={enMapa(sinFicha.test(nombre) ? `${titulo === 'Dormir' ? 'hoteles' : 'restaurantes'} ${nombre.replace(/^zona /i, '')} ${zona}` : `${nombre} ${zona}`)} target="_blank" rel="noreferrer" aria-label={`${nombre}: ver en Google Maps`}>{nombre}</a>
            <small>{dato}</small>
            <p>{texto}</p>
          </li>
        ))}
      </ul>
      {mas && <p className="parada-mas">{mas}</p>}
    </div>
  )
}

export function FichaParada({ parada, numero }: { parada: Parada; numero: number }) {
  const { foto } = parada
  const marca = parada.aparte ? '+' : numero
  const caras = [
    {
      nombre: 'Ver',
      icono: <Eye aria-hidden="true" />,
      dentro: (
        <>
          <p className="parada-texto">{parada.texto}</p>
          <div className="parada-ver">
            {parada.ver.map((v) => <div key={v.titulo}><h4>{v.titulo}</h4><p>{v.texto}</p></div>)}
          </div>
          <div className="parada-truco">
            <Lightbulb aria-hidden="true" />
            <div><h4>El truco</h4><p>{parada.truco}</p></div>
          </div>
          <p className="parada-llegar"><Navigation aria-hidden="true" /><span><strong>Cómo llegar.</strong> {parada.llegar}</span></p>
        </>
      ),
    },
    ...(parada.dormir.length || parada.dormirMas ? [{
      nombre: 'Dormir',
      icono: <BedDouble aria-hidden="true" />,
      dentro: <Sitios titulo="Dormir" icono={<BedDouble aria-hidden="true" />} sitios={parada.dormir} mas={parada.dormirMas} zona={parada.buscar} />,
    }] : []),
    ...(parada.comer.length || parada.comerMas ? [{
      nombre: 'Comer',
      icono: <Utensils aria-hidden="true" />,
      dentro: <Sitios titulo="Comer" icono={<Utensils aria-hidden="true" />} sitios={parada.comer} mas={parada.comerMas} zona={parada.buscar} />,
    }] : []),
  ]

  return (
    <Plegable como="article" className="parada" id={parada.id} grupo="paradas" titulo={parada.nombre} resumen={parada.tiempo} marca={<b aria-hidden="true">{marca}</b>}>
      {foto && (
        <figure>
          <FotoViaje image={foto} loading="lazy" sizes="(max-width: 760px) 92vw, 1180px" />
          <figcaption>{foto.location}</figcaption>
        </figure>
      )}
      <div className="parada-cuerpo">
        <header className="parada-cabeza">
          <b aria-hidden="true">{marca}</b>
          <h3>{parada.nombre}</h3>
          <p>{parada.tiempo}</p>
        </header>
        <div className="parada-caras"><Pestanas etiqueta={`Qué quieres saber de ${parada.nombre}`} caras={caras} /></div>
      </div>
    </Plegable>
  )
}
