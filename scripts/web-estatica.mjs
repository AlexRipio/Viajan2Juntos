#!/usr/bin/env node
// Genera la web entera para un alojamiento con Apache y PHP, sin Node.js: páginas fijas y unos archivos PHP para
// lo que cambia (la app de revisión, las revistas, la zona familiar, el correo y los vuelos). No necesita conexión ni claves.
//
//   node scripts/web-estatica.mjs     deja la web lista para subir en web-publica/
//
// La clave de los vuelos: servidor-php/config.ejemplo.php.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OBRA = '.estatica'
const SALIDA = 'web-publica'
const SOLO_SERVIDOR = ['app/api', 'app/estudio', 'app/familia/acceso', 'app/acceso', 'app/revistas']

const enObra = (ruta) => join(OBRA, ruta)
function cambiar(ruta, antes, despues) {
  const texto = readFileSync(enObra(ruta), 'utf8')
  if (!texto.includes(antes)) throw new Error(`${ruta} ha cambiado: no aparece «${antes}»`)
  writeFileSync(enObra(ruta), texto.replace(antes, despues))
}

/* Se trabaja sobre una copia de lo que hay en git: el proyecto no se toca. */
rmSync(OBRA, { recursive: true, force: true })
const archivos = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
for (const archivo of archivos) {
  if (!SOLO_SERVIDOR.some((fuera) => archivo.startsWith(`${fuera}/`))) cpSync(archivo, enObra(archivo))
}
cambiar('next.config.ts', 'reactStrictMode: true,', "reactStrictMode: true, output: 'export', images: { unoptimized: true },")
// Las dependencias están en la carpeta de arriba.
cambiar('next.config.ts', 'root: process.cwd()', "root: process.cwd() + '/..'")
for (const ruta of ['app/manifest.ts', 'app/robots.ts', 'app/sitemap.ts']) {
  writeFileSync(enObra(ruta), `${readFileSync(enObra(ruta), 'utf8')}\nexport const dynamic = 'force-static'\n`)
}
// Las páginas privadas se generan sin datos y las reparte api/familia.php, que es quien mira si se puede entrar.
const PRIVADAS_APARTE = ['app/familia/page.tsx', 'app/familia/estrasburgo/page.tsx', 'app/actualizar/page.tsx']
rmSync(enObra('app/familia/page.tsx'))
cpSync('servidor-php/paginas/estrasburgo.tsx', enObra('app/familia/estrasburgo/page.tsx'))
cpSync('servidor-php/paginas/actualizar.tsx', enObra('app/actualizar/page.tsx'))
writeFileSync(enObra('data/family-auth.ts'), "export const familyCookieName = ''\nexport const isValidFamilySession = (valor?: string) => valor !== ''\n")
cambiar('data/live-state.ts', 'export async function getLiveState() {', 'export async function getLiveState() {\n  if (Date.now()) return defaultLiveState')
for (const ruta of ['viajes', 'directo', 'costa-rica-2026']) cambiar(`app/familia/${ruta}/page.tsx`, "'force-dynamic'", "'force-static'")
// El alojamiento frena a quien pide mucho en poco tiempo, y adelantar la carga de cada enlace era la mitad de las
// peticiones. Aquí la página siguiente se pide al pulsar.
writeFileSync(enObra('components/enlace-sin-adelantar.tsx'), `
import type { ComponentProps } from 'react'
import Link from 'next/link'

export default function Enlace(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />
}
`)
for (const archivo of archivos.filter((ruta) => /^(app|components)\/.*\.tsx$/.test(ruta) && !PRIVADAS_APARTE.includes(ruta) && !SOLO_SERVIDOR.some((fuera) => ruta.startsWith(`${fuera}/`)))) {
  const texto = readFileSync(enObra(archivo), 'utf8')
  if (texto.includes("from 'next/link'")) writeFileSync(enObra(archivo), texto.replace("from 'next/link'", "from '@/components/enlace-sin-adelantar'"))
}
// Lo que PHP necesita saber de la web sale del propio código, para no escribirlo dos veces.
mkdirSync(enObra('app/datos-php'), { recursive: true })
writeFileSync(enObra('app/datos-php/route.ts'), `
import { salidas } from '@/components/planificador/salidas'
import pistas from '@/public/planifica/aeropuertos.json'
import { origenes } from '@/src/lib/planear'
import { defaultLiveState } from '@/data/live-state'
import { destinos } from '@/data/revistas'

export const dynamic = 'force-static'
export const GET = () => Response.json({
  origenes: Object.fromEntries(salidas.map(([iata]) => [iata, origenes(iata)])),
  aeropuertos: (pistas as unknown[][]).map(([iata]) => iata),
  destinos,
  viaje: defaultLiveState,
})
`)
mkdirSync(enObra('app/datos-estudio'), { recursive: true })
writeFileSync(enObra('app/datos-estudio/route.ts'), `
import { paginaRevision, paginaSinEnlace } from '@/data/estudio-html'

export const dynamic = 'force-static'
export const GET = () => Response.json({
  dentro: paginaRevision().replace(/<html([^>]*)>/, '<html$1 data-sin-voz>'),
  fuera: paginaSinEnlace(),
  version: process.env.VERSION_ESTUDIO,
})
`)
execFileSync(process.execPath, ['../node_modules/next/dist/bin/next', 'build'], { cwd: OBRA, stdio: 'inherit' })

// Los trozos para adelantar la carga ya no los pide nadie.
for (const ruta of readdirSync(enObra('out'), { recursive: true })) {
  if (/(^|[\\/])__next\.[^\\/]*(\.txt)?$/.test(ruta)) rmSync(join(enObra('out'), ruta), { recursive: true, force: true })
}
cpSync('servidor-php/api', enObra('out/api'), { recursive: true })
renameSync(enObra('out/datos-php'), enObra('out/api/_datos.json'))
renameSync(enObra('out/datos-estudio'), enObra('out/api/_estudio.json'))
mkdirSync(enObra('out/api/_privado'))
for (const ruta of ['familia/viajes', 'familia/directo', 'familia/costa-rica-2026', 'familia/estrasburgo', 'actualizar']) {
  renameSync(enObra(`out/${ruta}.html`), enObra(`out/api/_privado/${ruta.split('/').pop()}.html`))
}
for (const ruta of ['familia', 'actualizar', 'actualizar.txt']) rmSync(enObra(`out/${ruta}`), { recursive: true, force: true })
cpSync('servidor-php/web.htaccess', enObra('out/.htaccess'))

rmSync(SALIDA, { recursive: true, force: true })
renameSync(enObra('out'), SALIDA)
rmSync(OBRA, { recursive: true, force: true })
console.log(`Lista en ${SALIDA}/`)
