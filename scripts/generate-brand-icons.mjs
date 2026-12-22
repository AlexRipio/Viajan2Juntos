/* Saca del logo vectorial los PNG que piden las plataformas que no admiten SVG
   (iPhone, manifest, Google e imagen al compartir). Uso: node scripts/generate-brand-icons.mjs */
import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'

const background = '#123f35'
const logo = await readFile('public/brand/logo-v2.svg', 'utf8')
const nombre = await readFile('public/brand/nombre.svg', 'utf8')

/** Incrusta un SVG dentro de otro con el ancho pedido, conservando su proporción. */
function incrusta(svg, x, y, ancho) {
  const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  return { alto: (ancho * h) / w, svg: svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${ancho}" height="${(ancho * h) / w}" `) }
}

function icono(size, escala) {
  const ancho = size * escala
  const alto = incrusta(logo, 0, 0, ancho).alto
  const marca = incrusta(logo, (size - ancho) / 2, (size - alto) / 2, ancho).svg
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="${background}"/>${marca}</svg>`)).png({ compressionLevel: 9 })
}

await Promise.all([
  icono(512, 0.86).toFile('app/icon.png'),
  icono(180, 0.8).toFile('app/apple-icon.png'),
  icono(48, 0.92).toFile('public/favicon-48.png'),
  icono(96, 0.92).toFile('public/favicon-96.png'),
  icono(192, 0.86).toFile('public/icons/icon-192.png'),
  icono(512, 0.86).toFile('public/icons/icon-512.png'),
  icono(512, 0.64).toFile('public/icons/icon-maskable-512.png'),
])

// favicon.ico con los tres tamaños que usan los navegadores.
const tamanos = [16, 32, 48]
const imagenes = await Promise.all(tamanos.map((size) => icono(size, 0.94).toBuffer()))
const cabecera = Buffer.alloc(6 + 16 * tamanos.length)
cabecera.writeUInt16LE(1, 2)
cabecera.writeUInt16LE(tamanos.length, 4)
let desde = cabecera.length
imagenes.forEach((imagen, i) => {
  const o = 6 + 16 * i
  cabecera.writeUInt8(tamanos[i], o)
  cabecera.writeUInt8(tamanos[i], o + 1)
  cabecera.writeUInt16LE(1, o + 4)
  cabecera.writeUInt16LE(32, o + 6)
  cabecera.writeUInt32LE(imagen.length, o + 8)
  cabecera.writeUInt32LE(desde, o + 12)
  desde += imagen.length
})
await writeFile('app/favicon.ico', Buffer.concat([cabecera, ...imagenes]))

// Imagen al compartir: 1200 × 630 al doble de resolución.
const tarjeta = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="2400" height="1260">
  <defs>
    <linearGradient id="fondo" gradientUnits="userSpaceOnUse" x1="180" y1="0" x2="1020" y2="700"><stop offset="0" stop-color="#062a23"/><stop offset=".62" stop-color="#1b463b"/><stop offset="1" stop-color="#d9b93d"/></linearGradient>
    <radialGradient id="luz" gradientUnits="userSpaceOnUse" cx="600" cy="230" r="560"><stop offset="0" stop-color="#fff" stop-opacity=".17"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#fondo)" d="M0 0h1200v630H0z"/><path fill="url(#luz)" d="M0 0h1200v630H0z"/>
  <path d="M76 470C200 430 330 470 440 484S660 480 780 450 1000 412 1124 440" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="3"/>
  <circle cx="164" cy="452" r="7" fill="#f7c948"/><circle cx="990" cy="425" r="7" fill="#f7c948"/>
  ${incrusta(logo, 495, 84, 210).svg}
  ${incrusta(nombre, 220, 290, 760).svg}
  <text x="600" y="548" fill="#f4f1e6" font-family="Arial, Liberation Sans, sans-serif" font-weight="700" font-size="27" letter-spacing="1.6" text-anchor="middle">GUÍA DE VIAJES POR LIBRE</text>
</svg>`
await sharp(Buffer.from(tarjeta)).png({ compressionLevel: 9, palette: false }).toFile('public/brand/social-card.png')

console.log('Iconos de Viajan2Juntos generados.')
