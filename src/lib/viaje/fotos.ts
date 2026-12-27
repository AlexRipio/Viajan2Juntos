import type { Foto } from './vista'

/* Las fotos se piden a Wikimedia desde el navegador, solo las que se van a ver, y salen siempre con su autor y su licencia. */

const vistas = new Map<number, Foto | null>()
const texto = (html = '') => new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim().replace(/\s+/g, ' ') ?? ''
const pedir = async (host: string, datos: Record<string, string>) => (await fetch(`https://${host}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...datos })}`, { signal: AbortSignal.timeout(8000) })).json()

type Ficha = { claims?: { P18?: { mainsnak: { datavalue?: { value: string } } }[] }; sitelinks?: { eswiki?: { title: string } } }
type Imagen = { title: string; imageinfo?: { thumburl: string; descriptionurl: string; extmetadata?: Record<string, { value: string }> }[] }

export async function fotosDe(sitios: { qid: number; nombre: string }[]): Promise<Map<number, Foto>> {
  const faltan = sitios.filter((s) => !vistas.has(s.qid)).slice(0, 40)
  if (faltan.length) {
    const { entities } = await pedir('www.wikidata.org', { action: 'wbgetentities', ids: faltan.map((s) => `Q${s.qid}`).join('|'), props: 'claims|sitelinks', sitefilter: 'eswiki' }) as { entities: Record<string, Ficha> }
    const archivo = (qid: number) => entities[`Q${qid}`]?.claims?.P18?.[0]?.mainsnak.datavalue?.value
    const archivos = [...new Set(faltan.flatMap((s) => archivo(s.qid) ?? []))]
    const imagenes = new Map<string, Imagen>()
    if (archivos.length) {
      const { query } = await pedir('commons.wikimedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName', iiurlwidth: '500', titles: archivos.map((a) => `File:${a}`).join('|') }) as { query: { pages: Imagen[]; normalized?: { from: string; to: string }[] } }
      for (const p of query.pages) imagenes.set(p.title.replace(/^File:/, ''), p)
    }
    for (const { qid, nombre } of faltan) {
      const i = imagenes.get(archivo(qid)?.replaceAll('_', ' ') ?? '')?.imageinfo?.[0]
      const wiki = entities[`Q${qid}`]?.sitelinks?.eswiki?.title
      vistas.set(qid, i ? {
        src: i.thumburl, alt: nombre, ficha: i.descriptionurl, autor: texto(i.extmetadata?.Artist?.value).slice(0, 60) || 'Autor en la ficha', licencia: i.extmetadata?.LicenseShortName?.value,
        wiki: wiki && `https://es.wikipedia.org/wiki/${encodeURIComponent(wiki.replaceAll(' ', '_'))}`,
      } : null)
    }
  }
  return new Map(sitios.flatMap(({ qid }) => { const f = vistas.get(qid); return f ? [[qid, f] as const] : [] }))
}
