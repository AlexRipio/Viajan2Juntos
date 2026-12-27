#!/usr/bin/env node
// Genera la web pública para un alojamiento con Apache y PHP, sin Node.js: páginas fijas y tres archivos PHP
// (revistas, formularios de correo y precios de vuelos). No necesita conexión ni claves.
//
//   node scripts/web-estatica.mjs     deja la web lista para subir en web-publica/
//
// Quedan fuera /estudio, la zona familiar y su editor. Las claves del servidor: servidor-php/config.ejemplo.php.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OBRA = '.estatica'
const SALIDA = 'web-publica'
const SOLO_SERVIDOR = ['app/api', 'app/estudio', 'app/familia', 'app/actualizar', 'app/acceso', 'app/revistas']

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
// Lo que PHP necesita saber de la web sale del propio código, para no escribirlo dos veces.
mkdirSync(enObra('app/datos-php'), { recursive: true })
writeFileSync(enObra('app/datos-php/route.ts'), `
import { salidas } from '@/components/planificador/salidas'
import { destinos } from '@/data/revistas'
import pistas from '@/public/planifica/aeropuertos.json'
import { origenes } from '@/src/lib/planear'

export const dynamic = 'force-static'
export const GET = () => Response.json({
  destinos,
  origenes: Object.fromEntries(salidas.map(([iata]) => [iata, origenes(iata)])),
  aeropuertos: (pistas as unknown[][]).map(([iata]) => iata),
})
`)
execFileSync(process.execPath, ['../node_modules/next/dist/bin/next', 'build'], { cwd: OBRA, stdio: 'inherit' })

rmSync(enObra('out/estudio'), { recursive: true, force: true })
cpSync('servidor-php/api', enObra('out/api'), { recursive: true })
renameSync(enObra('out/datos-php'), enObra('out/api/_datos.json'))
cpSync('servidor-php/web.htaccess', enObra('out/.htaccess'))

rmSync(SALIDA, { recursive: true, force: true })
renameSync(enObra('out'), SALIDA)
rmSync(OBRA, { recursive: true, force: true })
console.log(`Lista en ${SALIDA}/`)
