/* Saca del logo vectorial los PNG que piden las plataformas que no admiten SVG
   (iPhone, manifest y Google). Uso: node scripts/generate-brand-icons.mjs */
import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'

const background = '#123f35'
const logo = await readFile('public/brand/logo-v2.svg', 'utf8')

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

console.log('Iconos de Viajan2Juntos generados.')
