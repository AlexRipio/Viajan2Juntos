#!/usr/bin/env node
// Genera la web pública como páginas fijas, para un alojamiento con Apache y sin Node.js.
//
//   node scripts/web-estatica.mjs     deja la web lista para subir en web-publica/
//
// Quedan fuera las partes que necesitan servidor: /estudio, la zona familiar, su editor y /api.
// Los formularios de correo piden /api/newsletter, que hay que ofrecer aparte.
// Las revistas publicadas se copian de la web en marcha (REVISTAS_URL): si no responde, se para
// en vez de publicar una web sin ellas.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const REVISTAS = process.env.REVISTAS_URL ?? 'https://viajan2juntos.vercel.app'
const OBRA = '.estatica'
const SALIDA = 'web-publica'
const SOLO_SERVIDOR = ['app/api', 'app/estudio', 'app/familia', 'app/actualizar', 'app/acceso', 'app/revistas', 'proxy.ts', 'public/estudio']

const enObra = (ruta) => join(OBRA, ruta)
function cambiar(ruta, antes, despues) {
  const texto = readFileSync(enObra(ruta), 'utf8')
  if (!texto.includes(antes)) throw new Error(`${ruta} ha cambiado: no aparece «${antes}»`)
  writeFileSync(enObra(ruta), texto.replace(antes, despues))
}

async function pedir(ruta) {
  const respuesta = await fetch(REVISTAS + ruta, { signal: AbortSignal.timeout(30_000) })
  if (!respuesta.ok) throw new Error(`${respuesta.status} en ${ruta}`)
  return respuesta
}

const revistas = await (await pedir('/revistas')).json()
if (!Array.isArray(revistas) || !revistas.length) throw new Error('La web en marcha no da ninguna revista')

/* Se trabaja sobre una copia de lo que hay en git: el proyecto no se toca. */
rmSync(OBRA, { recursive: true, force: true })
const archivos = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
for (const archivo of archivos) {
  if (!SOLO_SERVIDOR.some((fuera) => archivo === fuera || archivo.startsWith(`${fuera}/`))) cpSync(archivo, enObra(archivo))
}
cambiar('next.config.ts', 'reactStrictMode: true,', "reactStrictMode: true, output: 'export', images: { unoptimized: true },")
// Las dependencias están en la carpeta de arriba.
cambiar('next.config.ts', 'root: process.cwd()', "root: process.cwd() + '/..'")
for (const ruta of ['app/manifest.ts', 'app/robots.ts', 'app/sitemap.ts']) {
  writeFileSync(enObra(ruta), `${readFileSync(enObra(ruta), 'utf8')}\nexport const dynamic = 'force-static'\n`)
}
// Al generar no hay base de datos: las páginas usan la lista que se acaba de pedir.
writeFileSync(
  enObra('data/revistas.ts'),
  `import type { Carrusel } from '@/src/data/carruseles'\n\nconst lista: Carrusel[] = ${JSON.stringify(revistas)}\nexport const carruselesPublicos = async () => lista\n`,
)
execFileSync(process.execPath, ['../node_modules/next/dist/bin/next', 'build'], { cwd: OBRA, stdio: 'inherit' })

for (const { id, version, laminas } of revistas) {
  const carpeta = enObra(`out/revistas/${id}/${version}`)
  mkdirSync(carpeta, { recursive: true })
  await Promise.all(laminas.map(async (_, i) => {
    const lamina = await pedir(`/revistas/${id}/${version}/${i + 1}`)
    if (lamina.headers.get('content-type') !== 'image/webp') throw new Error(`La lámina ${i + 1} de ${id} no es WebP`)
    writeFileSync(`${carpeta}/${i + 1}.webp`, Buffer.from(await lamina.arrayBuffer()))
  }))
}
writeFileSync(enObra('out/revistas/lista.json'), JSON.stringify(revistas))
cpSync('scripts/web-estatica.htaccess', enObra('out/.htaccess'))

rmSync(SALIDA, { recursive: true, force: true })
renameSync(enObra('out'), SALIDA)
rmSync(OBRA, { recursive: true, force: true })
console.log(`Lista en ${SALIDA}/, con ${revistas.length} revista(s)`)
