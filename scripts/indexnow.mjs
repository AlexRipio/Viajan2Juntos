#!/usr/bin/env node
// Avisa a Bing y a los demás buscadores de IndexNow de las páginas que han cambiado.
//
//   node scripts/indexnow.mjs          las que el mapa del sitio da por cambiadas desde ayer
//   node scripts/indexnow.mjs --todas  todas
//
// Lo lanza cada día .github/workflows/indexnow.yml. La clave es pública por diseño: demuestra
// que el dominio es nuestro porque está en public/, y no da acceso a nada.
const web = 'https://viajan2juntos.es'
const key = '043b4a2b72f30604e8465386f9c6c88f'

const mapa = await (await fetch(`${web}/sitemap.xml`)).text()
const limite = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
const urlList = [...mapa.matchAll(/<url>[\s\S]*?<loc>(.*?)<\/loc>[\s\S]*?<lastmod>(.*?)<\/lastmod>/g)]
  .filter(([, , fecha]) => process.argv.includes('--todas') || fecha >= limite)
  .map(([, url]) => url)
if (!urlList.length) {
  console.log('Nada nuevo que avisar.')
  process.exit()
}

const respuesta = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(web).host, key, keyLocation: `${web}/${key}.txt`, urlList }),
})
console.log(`${urlList.length} páginas enviadas: ${respuesta.status}`)
if (!respuesta.ok) process.exitCode = 1
