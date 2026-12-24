import { carruselesPublicos } from '@/data/revistas'

/* Las láminas son imágenes: aquí va lo mismo escrito, para quien no las ve y para los buscadores.
   Sale de la misma regla que las revistas, así que nunca adelanta una guía sin publicar. */
export async function GuiasEnTexto() {
  const carruseles = await carruselesPublicos().catch(() => [])
  if (!carruseles.length) return null
  return (
    <section className="guias-texto" aria-labelledby="guias-texto-titulo">
      <h2 id="guias-texto-titulo">Las guías, en texto</h2>
      {carruseles.map(({ slug, nombre, laminas, precios }) => (
        <details key={slug}>
          <summary>{nombre}</summary>
          <ul>{laminas.map((lamina) => <li key={lamina}>{lamina}</li>)}</ul>
          {precios && <p>Precios vistos el {precios}.</p>}
        </details>
      ))}
    </section>
  )
}
