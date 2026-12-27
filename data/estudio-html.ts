import { NextResponse } from 'next/server'

const cabeza = (dentro = false) => `<!DOCTYPE html>
<html lang="es"${dentro ? ' data-dentro' : ''}>
<head>
<meta charset="utf-8">
<title>Viajan2Juntos</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="theme-color" content="#c9603f">
<link rel="icon" href="/estudio/icono.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="/estudio/icono-180.png">${dentro ? '\n<link rel="manifest" href="/estudio/app.webmanifest">' : ''}
<link rel="preload" href="/estudio/londrina.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/estudio/caveat.woff2" as="font" type="font/woff2" crossorigin>
${dentro ? '<link rel="preload" href="/estudio/logo.svg" as="image" crossorigin>\n' : ''}<link rel="stylesheet" href="/estudio/estudio.css">
<script src="/estudio/enlace.js"></script>
</head>`

/** Barca con sombrilla, en grupos para poder animarla. */
export const barca = `<svg class="barca" viewBox="60 60 680 600" aria-hidden="true">
<g class="barca-cuerpo">
<rect x="393" y="150" width="14" height="350" rx="5" fill="#6B3A22"/>
<g class="sombrilla">
<path d="M150 300 Q400 60 650 300 Z" fill="#E2A845"/>
<path fill="#E2A845" d="M150 300l20 46 20-46zM190 300l20 52 20-52zM230 300l20 44 20-44zM270 300l20 54 20-54zM310 300l20 46 20-46zM350 300l20 52 20-52zM390 300l20 44 20-44zM430 300l20 54 20-54zM470 300l20 46 20-46zM510 300l20 52 20-52zM550 300l20 44 20-44zM590 300l20 54 20-54z"/>
<path fill="#C98A2E" opacity=".7" d="M190 300l10 34 10-34zM270 300l10 38 10-38zM350 300l10 36 10-36zM430 300l10 38 10-38zM510 300l10 36 10-36zM590 300l10 38 10-38z"/>
<g fill="none" stroke="#C98A2E" stroke-width="5" stroke-linecap="round"><path d="M150 300Q400 120 650 300M190 268Q400 100 610 268M400 92L250 300M400 92L320 300M400 92V300M400 92L480 300M400 92L550 300"/></g>
<circle cx="400" cy="90" r="14" fill="#6B3A22"/>
</g>
<path d="M175 500Q400 470 625 500Z" fill="#B85A3A"/>
<rect x="300" y="482" width="200" height="16" rx="4" fill="#6B3A22"/>
<path d="M470 470l70-6 10 36-74 4z" fill="#F6E9D2"/>
<path d="M482 468l6 34M500 467l5 34M518 465l5 35" stroke="#C9603F" stroke-width="5"/>
<path d="M150 500H650Q640 545 600 600 580 625 540 630H260Q220 625 200 600 160 545 150 500Z" fill="#1E6F73"/>
<path d="M168 545Q400 560 632 545M190 590Q400 602 610 590" fill="none" stroke="#165A5E" stroke-width="5"/>
<path d="M150 500H650L644 526H156Z" fill="#F6E9D2"/>
<path d="M156 526H644L640 540H160Z" fill="#8E3B24"/>
<g class="remo remo-i"><path d="M200 505L95 610" stroke="#6B3A22" stroke-width="10" stroke-linecap="round"/><ellipse cx="82" cy="626" rx="18" ry="38" transform="rotate(45 82 626)" fill="#6B3A22"/></g>
<g class="remo remo-d"><path d="M600 505L705 610" stroke="#6B3A22" stroke-width="10" stroke-linecap="round"/><ellipse cx="718" cy="626" rx="18" ry="38" transform="rotate(-45 718 626)" fill="#6B3A22"/></g>
<circle cx="200" cy="505" r="8" fill="#F6E9D2"/><circle cx="600" cy="505" r="8" fill="#F6E9D2"/>
</g>
</svg>`

const ola = (clase: string) =>
  `<svg class="ola ${clase}" viewBox="0 0 2400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30${' q75 -34 150 0 t150 0'.repeat(8)} V60 H0Z"/></svg>`

const entrada =
  `<div id="entrada" class="entrada llena" aria-hidden="true">${ola('frente')}<div class="vaso"><div class="agua">${ola('frente')}</div></div></div>`

/** Lo que ve quien llega sin el enlace: ni clave ni pistas de lo que hay dentro. */
export function paginaSinEnlace() {
  return `${cabeza()}
<body class="acceso">
<main>
<img class="logo" src="/estudio/logo.svg" alt="Viajan2Juntos" width="75" height="54">
<h1>ABRE TU ENLACE PRIVADO</h1>
<p>Aquí se entra con el enlace completo que te mandaron. Si no lo encuentras, pide que te lo manden otra vez.</p>
</main>
<div class="mar" aria-hidden="true">${ola('fondo')}${barca}${ola('frente')}</div>
</body>
</html>`
}

export const documento = (html: string) =>
  new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' } })

export function paginaRevision() {
  return `${cabeza(true)}
<body class="revision">
${entrada}
<header class="cabecera">
<nav class="secciones" aria-label="Secciones"><button type="button" data-ir="">ÁLBUMES</button><button type="button" data-ir="abc" aria-label="A, B y C: guías de cada tipo">A B C</button><button type="button" data-ir="calendario">CALENDARIO</button><button type="button" data-ir="ideas">IDEAS</button><a href="https://viajan2juntos.es/" target="_blank" rel="noopener" data-ir="web" aria-label="Web publicada, se abre aparte">WEB</a></nav>
<details class="quien-soy"><summary><span class="firma"></span></summary><div class="menu"><button class="enlace registro" type="button" hidden>registro</button><button class="enlace cambiar" type="button" aria-label="Salir y elegir otra vez quién eres">salir</button></div></details>
<button class="campana" type="button" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="copa" d="M6 16.500V11a6 6 0 0 1 12 0v5.500l2 2H4z"/><path class="badajo" d="M10 21.500h4"/></svg><span></span></button>
<button class="inicio" type="button" aria-label="Inicio: ver los álbumes"><img src="/estudio/logo.svg" alt="" width="48" height="34" crossorigin></button>
</header>
<main id="vista" tabindex="-1"></main>
<form class="salida" action="/estudio/salir" method="post"><button class="enlace" type="submit">cerrar sesión</button></form>
<p id="estado" class="oculto" role="status"></p>
<dialog id="panel" aria-labelledby="panel-titulo">
<div class="panel-cabeza"><h2 id="panel-titulo"></h2><button id="cerrar-panel" class="boton" type="button">CERRAR</button></div>
<div id="panel-cuerpo"></div>
</dialog>
<dialog id="dia" aria-labelledby="dia-titulo">
<div class="panel-cabeza"><h2 id="dia-titulo"></h2><button id="cerrar-dia" class="boton" type="button">CERRAR</button></div>
<div class="cuerpo" data-desliza="nativo"></div>
</dialog>
<dialog id="avisos" aria-labelledby="avisos-titulo">
<div class="panel-cabeza"><h2 id="avisos-titulo"></h2><button id="cerrar-avisos" class="boton" type="button">CERRAR</button></div>
<section id="avisos-movil" class="movil"></section>
<div id="avisos-cuerpo"></div>
</dialog>
<dialog id="hoja" aria-labelledby="hoja-titulo">
<form id="cambios" method="dialog">
<button id="cerrar-hoja" class="flecha" type="button" aria-label="Cerrar la nota"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
<div class="hoja-cabeza"><h2 id="hoja-titulo">¿QUÉ CAMBIAMOS?</h2><span class="firma"></span></div>
<div id="voz" class="voz" data-fase="lista" hidden>
<div id="marea" class="marea">${ola('frente')}</div>
<button id="grabar" class="micro" type="button" aria-label="Grabar una nota de voz" aria-describedby="voz-texto">
<svg viewBox="0 0 24 24" aria-hidden="true"><g class="icono-micro"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"/></g><rect class="icono-parar" x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>
</button>
<p id="voz-texto">cuéntalo hablando</p>
</div>
<label id="nota-guia" class="guia" for="nota">o escríbelo aquí</label>
<textarea id="nota" placeholder=" " maxlength="2000" rows="3" enterkeyhint="done"></textarea>
<p id="voz-aviso" class="letra" hidden>El audio se pasa a texto aquí mismo y no se guarda.</p>
<p id="donde-guia" class="guia">¿En qué foto?</p>
<div id="donde" class="donde" role="radiogroup" aria-labelledby="donde-guia"></div>
<p id="hoja-aviso" class="aviso" role="alert"></p>
<div class="fila"><button id="cancelar" class="boton" type="button">CANCELAR</button><button id="enviar" class="boton lleno" type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg><span>ENVIAR</span></button></div>
</form>
</dialog>
<dialog id="real" aria-label="A pantalla completa">
<div id="real-cuerpo"></div>
<button id="cerrar-real" class="flecha" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
</dialog>
<template id="t-barca">${barca}</template>
<template id="t-ola">${ola('frente')}</template>
<noscript><p class="aviso">Activa JavaScript para revisar las publicaciones.</p></noscript>
<script src="/estudio/estudio.js" type="module"></script>
</body>
</html>`
}
