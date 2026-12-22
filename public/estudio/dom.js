/** Crea un elemento. El texto siempre entra como texto, nunca como HTML. */
export function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta)
  for (const [clave, valor] of Object.entries(atributos)) {
    if (clave.startsWith('on')) nodo.addEventListener(clave.slice(2), valor)
    else if (valor === true) nodo.setAttribute(clave, '')
    else if (valor !== false && valor != null) nodo.setAttribute(clave, valor)
  }
  nodo.append(...hijos.filter((hijo) => hijo != null && hijo !== false))
  return nodo
}

export function icono(trazo) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const linea = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  linea.setAttribute('d', trazo)
  svg.append(linea)
  return svg
}
