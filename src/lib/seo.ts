import type { Metadata } from 'next'
import { authors, defaultSocialImage, siteName, siteUrl } from '@/src/data/siteSeo'

/* Identificadores fijos: así todas las páginas hablan de la misma web, la misma marca y las mismas personas. */
export const idWeb = `${siteUrl}/#website`
export const idMarca = `${siteUrl}/#publisher`

export const personas = authors.map(({ name, url }) => ({
  '@type': 'Person',
  '@id': `${url}#${name.toLowerCase()}`,
  name,
  url,
}))

type Pagina = { titulo: string; descripcion: string; ruta: string; imagen?: { url: string; alt: string }; robots?: Metadata['robots'] }
type Articulo = Pagina & { publicado: string; revisado: string }

/** Una fecha sin hora se declara a mediodía de Madrid, con su huso de verano o de invierno. */
export function conHora(fecha: string) {
  const huso = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', timeZoneName: 'longOffset' })
    .formatToParts(new Date(`${fecha}T11:00:00Z`))
    .find(({ type }) => type === 'timeZoneName')!.value.replace('GMT', '')
  return `${fecha}T12:00:00${huso}`
}

const imagenPorDefecto = { url: defaultSocialImage, alt: 'Logo de Viajan2Juntos' }

/** Título, descripción, dirección canónica y tarjeta para compartir, siempre de la propia página. */
export function metaPagina(pagina: Pagina | Articulo): Metadata {
  const { titulo, descripcion, ruta, imagen = imagenPorDefecto, robots } = pagina
  const comun = { url: ruta, title: titulo, description: descripcion, siteName, locale: 'es_ES', images: [imagen] }
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    ...(robots && { robots }),
    openGraph:
      'publicado' in pagina
        ? {
            ...comun,
            type: 'article',
            publishedTime: conHora(pagina.publicado),
            modifiedTime: conHora(pagina.revisado),
            authors: authors.map(({ url }) => url),
          }
        : { ...comun, type: 'website' },
  }
}

const absoluta = (ruta: string) => new URL(ruta, siteUrl).href

/** Datos estructurados de una guía. `sobre` es el lugar del que habla. */
export function articulo({
  titulo, descripcion, ruta, publicado, revisado, imagenes, sobre, fuentes,
}: {
  titulo: string
  descripcion: string
  ruta: string
  publicado: string
  revisado: string
  imagenes: string[]
  sobre?: Record<string, unknown>
  fuentes?: string[]
}) {
  const url = absoluta(ruta)
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: titulo,
    description: descripcion,
    image: imagenes.map(absoluta),
    datePublished: conHora(publicado),
    dateModified: conHora(revisado),
    inLanguage: 'es-ES',
    isAccessibleForFree: true,
    author: personas,
    publisher: { '@id': idMarca, '@type': 'Organization', name: siteName, url: siteUrl },
    isPartOf: { '@id': idWeb },
    ...(sobre && { about: sobre }),
    ...(fuentes && { citation: fuentes }),
  }
}

/** Migas de pan: cada par es [nombre, ruta] y el primero es siempre la portada. */
export function migas(...pasos: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [['Inicio', '/'] as [string, string], ...pasos].map(([name, ruta], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absoluta(ruta),
    })),
  }
}

export function preguntas(lista: { question: string; answer: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: lista.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}

export const grafo = (...nodos: Record<string, unknown>[]) => ({ '@context': 'https://schema.org', '@graph': nodos })
