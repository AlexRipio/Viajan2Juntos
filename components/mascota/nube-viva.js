// Nube de Viajan2Juntos. Marioneta 2D con momentos en 3D. Sin dependencias.
// crearNube(canvas, { base: '/mascota/' }) -> { estado, gesto, mirar, tocar, destruir }
const TINTA = '#2a1712', BLANCO = '#fffaf1', SOMBRA = '#cfe6df', TEJA = '#c9482a', MOSTAZA = '#f1b84a', VERDE = '#173f36';
const G2R = Math.PI / 180;
const VISTA = { x: -20, y: 10, w: 940, h: 783 }; // ventana sobre el lienzo de 900 en que se dibujó
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mez = (a, b, t) => a + (b - a) * t;
const sua = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pulso = (t, a, b, c, d) => sua(a, b, t) * (1 - sua(c, d, t)); // sube entre a y b, baja entre c y d
const TAU = Math.PI * 2, MANOS = new Set(['abierta', 'agarra', 'senala', 'pulgar', 'relajada']);

/* ---------- valores de reposo: todo lo que se mueve es un número con muelle ---------- */
const BASE = {
  x: 0, y: 0, rot: 0, sx: 1, sy: 1, lean: 0,
  dx: 1.50, dz: 0.80, da: -66, db: 1, // mano derecha: posición, ángulo, brazo extendido
  ix: -1.44, iz: 0.90, ia: 222, ib: 1,
  fx: 0, fz: 0, ol: 1, or: 1, parp: 0.24, fl: 0, fr: 0, cl: 0.05, cr: 0, tl: 0, tr: 0,
  bw: 0.22, bo: 0.9, bs: 0.7, bk: 0.055, gx: 0, gz: 0, col: 1, puntos: 0, grande: 0,
  gris: 0, rosa: 0, orbita: 0, zoom: 1,
};
const MUELLE = { // rigidez, freno
  cuerpo: [170, 15], brazo: [140, 17], cara: [330, 33], lento: [26, 10],
};
const GRUPO = {};
for (const k of ['x', 'y', 'rot', 'sx', 'sy', 'lean', 'zoom']) GRUPO[k] = 'cuerpo';
for (const k of ['dx', 'dz', 'da', 'db', 'ix', 'iz', 'ia', 'ib']) GRUPO[k] = 'brazo';
for (const k of ['gris', 'rosa', 'orbita']) GRUPO[k] = 'lento';

const alegre = (p) => { p.bw = 0.24; p.bo = 1; p.bs = 0.8; };
const cerrada = (p, s = 0.6) => { p.bw = 0.14; p.bo = 0; p.bs = s; p.bk = 0.03; };
const boquita = (p, o = 0.8) => { p.bw = 0.075; p.bo = o; p.bs = 0; p.bk = 0; };
const cadera = (p) => { p.ix = -1.44; p.iz = 0.90; p.ia = 222; p.mi = 'relajada'; };

/* ---------- estados: bucles que duran lo que haga falta ---------- */
const ESTADOS = {
  reposo(p) { cerrada(p, 0.7); },
  fechas(p, t) {
    p.oi = 'calendario'; p.ix = -1.30; p.iz = 1.32 + 0.03 * Math.sin(t * 2); p.ia = 92 + 5 * Math.sin(t * 1.6); p.mi = 'agarra';
    const c = t % 5.2, q = pulso(c, 2.4, 2.7, 4.3, 4.7); alegre(p);
    p.md = 'senala'; p.dx = mez(1.44, 1.74, q); p.dz = mez(0.92, 1.26, q); p.da = mez(35, 12 + 6 * Math.sin(t * 9) * q, q);
    if (c < 2.2) { p.gx = -0.9; p.fx = -0.09; p.cl = 0.10; cerrada(p); } else { p.gx = 0.8; p.fx = 0.08; }
    p.hoja = Math.max(0, 1 - Math.abs(c - 1.1) / 0.28);
  },
  buscando(p, t) {
    const c = t % 9.6; p.orbita = 1;
    if (c < 5.4) { // los ojos se vuelven los puntos de «escribiendo»
      p.puntos = 1; p.md = 'agarra'; p.dx = 1.30; p.dz = 0.72; p.da = -70;
    } else { // lupa en el ojo
      p.od = 'lupa'; p.md = 'agarra'; const b = Math.sin((c - 5.4) * 1.9); p.dx = 0.92 + 0.10 * b; p.dz = 0.70; p.da = 116 + 5 * b; p.grande = 1;
      p.fx = 0.05 + 0.09 * b; p.parp = 0; p.ol = 0.55; p.cl = -0.05; p.cr = 0.13; cerrada(p, 0.3); p.lean = 0.03 * b;
    }
  },
  ruta(p, t) {
    const c = t % 6, q = pulso(c, 2.6, 2.95, 5.2, 5.6); p.oi = 'mapa'; p.mi = 'agarra';
    p.ix = -1.24; p.iz = 1.10 + 0.02 * Math.sin(t * 2.2); p.ia = 88 + 3 * Math.sin(t * 1.4);
    p.md = 'senala'; p.dx = mez(1.36, 1.80, q); p.dz = mez(0.80, 1.30, q); p.da = mez(-40, 14, q);
    if (q < 0.5) { p.gx = -1; p.gz = -0.4; p.fx = -0.10; p.cl = 0.09; cerrada(p, 0.35 + 0.3 * Math.sin(t * 3)); } else { p.gx = 1; p.fx = 0.10; p.fl = 0; alegre(p); p.x = 10; }
  },
  hoteles(p, t) {
    const c = t % 4.4, j = pulso(c, 0.3, 0.5, 1.7, 2.0); alegre(p);
    p.od = 'llave'; p.md = 'agarra'; p.dx = 1.56; p.dz = 1.34; p.da = 86 + 17 * j * Math.sin(t * 15) + 4 * Math.sin(t * 2);
    p.fr = pulso(c, 2.3, 2.4, 3.1, 3.25); p.cl = 0.05 + 0.08 * p.fr; p.gx = 0.8 * j; p.fx = 0.06; p.rosa = 0.15;
  },
  salir(p, t) {
    const c = t % 5; alegre(p); p.md = 'pulgar'; p.dx = 1.56; p.dz = 1.12 + 0.07 * pulso(c, 0.4, 0.6, 0.7, 1); p.da = 90; p.parp = 0;
    p.fl = p.fr = pulso(c, 0.4, 0.55, 2.2, 2.4); p.mi = 'abierta'; const q = pulso(c, 2.6, 2.9, 4.4, 4.7); p.ix = mez(-1.44, -1.50, q); p.iz = mez(0.90, 1.44, q); p.ia = mez(222, 90 + 20 * Math.sin(t * 9), q);
  },
  sinresultados(p, t, n) {
    p.gris = 1; p.fz = -0.05; p.y = 14; p.sy = 0.965; p.sx = 1.03; p.parp = 0.12; p.cl = 0.02; p.cr = 0.02; p.tl = 0.11; p.tr = 0.11; p.bw = 0.12; p.bo = 0; p.bs = -0.6; p.bk = 0; p.col = 0;
    p.gx = 0.35 * Math.sin(t * 0.8); p.gz = -0.8; p.md = p.mi = 'relajada'; p.dx = 1.30; p.dz = 0.56; p.da = -84; p.ix = -1.18; p.iz = 0.52; p.ia = -96;
    const c = t % 7; if (c > 4 && c < 5.8) { const q = pulso(c, 4, 4.3, 5.4, 5.8); p.md = p.mi = 'abierta'; p.dx = mez(1.3, 1.6, q); p.dz = mez(0.56, 1.02, q); p.da = mez(-84, 30, q); p.ix = mez(-1.18, -1.48, q); p.iz = mez(0.52, 1.0, q); p.ia = mez(-96, 30, q); p.y = 14 - 16 * q; p.gz = 0; }
    if (n.cada('gota', 0.13)) n.suelta('gota', mez(200, 620, n.azar()), 600);
  },
  dormir(p, t, n) {
    p.ol = p.or = 0; p.parp = 0; cerrada(p, 0.5); p.y = 16 + 5 * Math.sin(t * 1.3); p.sy = 0.97 + 0.03 * Math.sin(t * 1.3); p.sx = 1.02 - 0.02 * Math.sin(t * 1.3); p.rot = -4; p.cl = p.cr = -0.04; p.col = 1;
    p.md = 'relajada'; p.dx = 1.32; p.dz = 0.56; p.da = -80; p.ix = -1.18; p.iz = 0.54; p.ia = -92; p.mi = 'relajada'; boquita(p, 0.25 + 0.25 * Math.sin(t * 1.3));
    if (n.cada('zeta', 1.1)) n.suelta('zeta', 560, 250);
  },
};

/* ---------- gestos: ocurren una vez y devuelven el mando al estado ---------- */
const GESTOS = {
  saluda: [2.3, (p, t) => { alegre(p); p.md = 'abierta'; p.od = null; const q = pulso(t, 0, 0.25, 1.9, 2.3); p.dx = 1.62; p.dz = 1.60; p.da = 90 + 24 * Math.sin(t * 11) * q; p.lean = 0.05 * Math.sin(t * 11 - 1) * q; p.y = -10 * q; p.cl = 0.1; p.fx = 0.05; }],
  fechaelegida: [1.7, (p, t) => { alegre(p); p.y = 17 * Math.sin(lim(t, 0, 0.9) / 0.45 * Math.PI) * (t < 0.9 ? 1 : 0); p.fz = t < 0.9 ? -0.05 * Math.sin(t / 0.45 * Math.PI) : 0; p.md = 'pulgar'; p.od = null; p.dx = 1.58; p.dz = 1.22; p.da = 90; p.fl = p.fr = pulso(t, 0.5, 0.65, 1.4, 1.6); p.parp = 0; }],
  siguiente: [1.25, (p, t) => { alegre(p); const a = pulso(t, 0, 0.12, 0.16, 0.26), s = pulso(t, 0.2, 0.42, 0.5, 0.72); p.sy = 1 - 0.13 * a + 0.09 * s; p.sx = 1 + 0.10 * a - 0.06 * s; p.y = 24 * a - 74 * s; p.x = 26 * s; p.rot = 7 * s; p.md = 'senala'; p.od = null; p.dx = 1.72; p.dz = 1.36; p.da = 22; p.parp = 0; }],
  encontrado: [3.5, (p, t, n) => { // vuelta entera en 3D
    alegre(p); p.puntos = 0; p.parp = 0; p.md = p.mi = 'abierta'; p.od = p.oi = null; p.orbita = 0;
    if (t < 0.45) { boquita(p, 1); p.ol = p.or = 1.18; p.cl = p.cr = 0.16; p.sy = 0.90; p.sx = 1.07; p.y = 20; }
    if (t > 0.35 && t < 1.75) { p.db = p.ib = 0; }
    if (t > 0.55 && t < 1.65) p.y = -62;
    p.giro = sua(0.62, 1.62, t) * 2;
    if (t > 1.7) { const b = Math.abs(Math.sin((t - 1.7) * 7)); p.y = -26 * b; p.sy = 1 + 0.05 * b; p.dx = 1.56; p.dz = 1.72; p.da = 74; p.ix = -1.46; p.iz = 1.66; p.ia = 74; p.fl = p.fr = 1; }
    if (n.una('e1', t > 1.62)) for (let i = 0; i < 14; i++) n.suelta('estrella', 414, 400, i / 14);
  }],
  chollo: [5.2, (p, t, n) => { // se convierte en avión y da una pasada
    alegre(p); p.puntos = 0; p.parp = 0; p.od = p.oi = null; p.orbita = 0;
    if (t < 0.4) { p.ol = p.or = 1.2; p.cl = p.cr = 0.17; boquita(p, 1); }
    if (t > 0.3 && t < 4.1) { p.db = p.ib = 0; p.morf = 'avion'; }
    if (t > 3.55) p.morf = null;
    const v = lim((t - 1.15) / 2.35); if (v > 0 && v < 1) { const a = sua(0, 1, v) * TAU; p.x = 86 * Math.sin(a); p.y = -70 * (1 - Math.cos(a)) / 1.4 + 10; p.rot = -Math.cos(a) * 13 + 5; p.zoom = 0.80 - 0.12 * Math.sin(a); if (n.cada('estela', 0.13)) n.suelta('bola', 190 + p.x, 400 + p.y); }
    if (t > 4.1) { p.md = p.mi = 'abierta'; p.dx = 1.56; p.dz = 1.70; p.da = 74; p.ix = -1.46; p.iz = 1.64; p.ia = 74; p.fl = p.fr = 1; p.y = -20 * Math.abs(Math.sin((t - 4.1) * 7)); }
    if (n.una('c1', t > 4.05)) for (let i = 0; i < 26; i++) n.suelta('confeti', 414, 330, i / 26);
  }],
  maleta: [4.6, (p, t, n) => { // hace la maleta: la maleta es ella
    alegre(p); p.od = p.oi = null; p.parp = 0; p.cl = 0.1;
    if (t > 0.1 && t < 3.85) { p.db = p.ib = 0; } p.morf = t > 0.2 && t < 3.4 ? 'maleta' : null; p.cintas = pulso(t, 1.25, 1.55, 3.0, 3.25);
    if (t > 1.7 && t < 3.0) { const h = (t - 1.7) / 1.3 * 3, s = Math.abs(Math.sin(h * Math.PI)); p.y = -34 * s; p.rot = 5 * Math.sin(h * Math.PI) * (Math.floor(h) % 2 ? -1 : 1); p.sy = 0.96 + 0.07 * s; p.fl = p.fr = 1; }
    if (t > 1.15 && t < 1.6) { p.ol = p.or = 0.12; p.sx = 0.95; p.bw = 0.12; p.bo = 0; p.bs = 0; } // hace fuerza para cerrarse
  }],
  cosquillas: [1.7, (p, t) => { alegre(p); p.fl = p.fr = 1; p.rosa = 1; const q = pulso(t, 0, 0.1, 1.3, 1.7); p.lean = 0.10 * Math.sin(t * 24) * q; p.sy = 1 + 0.035 * Math.sin(t * 30) * q; p.dx = 1.12; p.dz = 0.78; p.da = 150; p.md = 'relajada'; p.ix = -0.98; p.iz = 0.80; p.ia = 150; p.mi = 'relajada'; p.od = p.oi = null; }],
  estornudo: [2.5, (p, t, n) => { const a = sua(0.1, 1.15, t) * (t < 1.2 ? 1 : 0); boquita(p, 0.4 + a); p.sy = 1 + 0.13 * a; p.sx = 1 + 0.05 * a; p.rot = -8 * a; p.ol = p.or = 1 - 0.8 * a; p.cl = p.cr = 0.16 * a; p.tl = p.tr = 0.08 * a; p.od = p.oi = null;
    if (t > 1.2 && t < 1.55) { p.sy = 0.92; p.sx = 1.06; p.rot = 11; p.ol = p.or = 0; p.bw = 0.17; p.bo = 1.3; p.x = 18; p.cl = p.cr = -0.08; }
    if (t >= 1.55) { cerrada(p, 0.5); p.rosa = 0.8; p.ol = p.or = 0.8; p.gx = 0.8; p.md = 'relajada'; p.dx = 0.92; p.dz = 0.66; p.da = 110; }
    if (n.una('a1', t > 1.22)) for (let i = 0; i < 9; i++) n.suelta('nubecita', 560 + 50 * n.azar(), 465, i / 9); }],
  salto: [1.5, (p, t) => { alegre(p); p.od = p.oi = null; const a = pulso(t, 0, 0.14, 0.18, 0.28), s = pulso(t, 0.22, 0.45, 0.52, 0.76), c = pulso(t, 0.76, 0.84, 0.88, 1.05); p.sy = 1 - 0.18 * a + 0.12 * s - 0.13 * c; p.sx = 1 + 0.13 * a - 0.08 * s + 0.10 * c; p.y = 34 * a - 96 * s + 26 * c; p.md = p.mi = 'abierta'; p.dx = mez(1.42, 1.58, s); p.dz = mez(0.7, 1.7, s); p.da = mez(-40, 72, s); p.ix = mez(-1.44, -1.46, s); p.iz = mez(0.9, 1.64, s); p.ia = mez(222, 72, s); p.fl = p.fr = s > 0.4 ? 1 : 0; }],
  mareo: [3.2, (p, t, n) => { p.parp = 0; p.od = p.oi = null; if (t < 1.3) { p.db = p.ib = 0; } p.giro = sua(0.2, 1.35, t) * 3; if (t > 1.35) { const q = 1 - sua(2.4, 3.1, t); p.rot = 9 * Math.sin(t * 5) * q; p.lean = 0.06 * Math.cos(t * 5) * q; p.espiral = q; boquita(p, 0.5); p.tl = p.tr = 0.06; p.md = p.mi = 'abierta'; p.dx = 1.62; p.dz = 1.1; p.da = 20 + 12 * Math.sin(t * 5); p.ix = -1.5; p.iz = 1.1; p.ia = 20 - 12 * Math.sin(t * 5); if (n.cada('es', 0.4)) n.suelta('estrella', 414, 230, n.azar()); } }],
  guino: [1.3, (p, t) => { alegre(p); p.parp = 0; p.fr = pulso(t, 0.15, 0.25, 0.95, 1.1); p.cl = 0.13 * p.fr; p.rot = 4 * p.fr; p.md = 'senala'; p.od = null; p.dx = 1.50; p.dz = 1.30; p.da = 60 - 26 * pulso(t, 0.3, 0.42, 0.7, 0.9); }],
  peinar: [2.6, (p, t, n) => { cerrada(p, 0.8); p.od = null; p.md = 'relajada'; const q = pulso(t, 0, 0.4, 2.0, 2.5), b = Math.sin(t * 6.5); p.dx = mez(1.48, 0.98 + 0.13 * b, q); p.dz = mez(0.82, 2.02 + 0.07 * b, q); p.da = mez(-48, 120 + 14 * b, q); p.gz = 0.9 * q; p.gx = 0.5 * q; p.cl = p.cr = 0.08 * q; p.tupe = 0.55 * b * q; if (n.una('p1', t > 2.05)) for (let i = 0; i < 4; i++) n.suelta('estrella', 470, 215, i / 4); }],
  bostezo: [2.8, (p, t) => { const q = pulso(t, 0.1, 0.8, 1.6, 2.2); p.od = p.oi = null; boquita(p, 0.2 + 1.35 * q); p.bw = 0.08 + 0.05 * q; p.ol = p.or = 1 - 0.95 * q; p.parp = 0.3; p.cl = p.cr = 0.13 * q; p.sy = 1 + 0.07 * q; p.y = -8 * q; p.mi = 'abierta'; p.ix = mez(-1.44, -1.40, q); p.iz = mez(0.9, 1.72, q); p.ia = mez(222, 66, q); p.md = 'relajada'; p.dx = mez(1.4, 0.92, q); p.dz = mez(0.7, 0.78, q); p.da = mez(-62, 118, q); }],
  mirar: [3.0, (p, t) => { cerrada(p, 0.4); p.parp = 0; const s = t < 1.4 ? -1 : 1, q = pulso(t, 0, 0.2, 2.6, 3); p.gx = s * q; p.fx = 0.13 * s * q; p.lean = 0.04 * s * q; p.cl = s < 0 ? 0.12 * q : 0; p.cr = s > 0 ? 0.12 * q : 0; if (s > 0) { p.md = 'relajada'; p.dx = 0.98; p.dz = 1.72; p.da = 165; } }],
  aplaude: [2.0, (p, t) => { alegre(p); p.od = p.oi = null; p.fl = p.fr = 1; p.md = p.mi = 'abierta'; const a = 0.5 + 0.5 * Math.cos(t * 19); p.dx = 0.24 + 0.30 * a; p.dz = 0.38; p.da = 104 - 10 * a; p.ix = -0.02 - 0.30 * a; p.iz = 0.38; p.ia = 104 - 10 * a; p.y = -9 * (1 - a); }],
  baila: [3.4, (p, t, n) => { alegre(p); p.od = p.oi = null; const b = t * 6.6, s = Math.sin(b); p.rot = 7 * s; p.x = 20 * s; p.y = -20 * Math.abs(Math.cos(b)); p.lean = -0.07 * s; p.md = p.mi = 'agarra'; p.dx = 1.52; p.dz = 1.30 + 0.32 * s; p.da = 80; p.ix = -1.42; p.iz = 1.30 - 0.32 * s; p.ia = 80; p.fl = p.fr = pulso(t, 1.2, 1.3, 2.3, 2.4); if (n.cada('nota', 0.5)) n.suelta('nota', n.azar() < 0.5 ? 190 : 640, 300); }],
  sorpresa: [1.6, (p, t) => { boquita(p, 1.15); p.parp = 0; p.ol = p.or = 1.28; p.cl = p.cr = 0.19; const q = pulso(t, 0, 0.1, 1.1, 1.5); p.y = -44 * pulso(t, 0, 0.12, 0.16, 0.4); p.sy = 1 + 0.08 * q; p.md = p.mi = 'abierta'; p.od = p.oi = null; p.dx = 1.50; p.dz = 1.44; p.da = 64; p.ix = -1.38; p.iz = 1.42; p.ia = 64; }],
  escurrir: [3.0, (p, t, n) => { // se escurre el disgusto y vuelve a sonreír
    const q = pulso(t, 0.1, 0.4, 1.5, 1.7); p.gris = t < 1.4 ? 0.8 : 0; p.od = p.oi = null; p.sx = 1 - 0.16 * q; p.sy = 1 + 0.10 * q; p.lean = 0.13 * Math.sin(t * 13) * q; p.md = p.mi = 'agarra'; p.dx = 1.02; p.dz = 0.98; p.da = 160; p.ix = -0.84; p.iz = 0.98; p.ia = 160;
    if (q > 0.3) { p.ol = p.or = 0.1; p.bw = 0.13; p.bo = 0; p.bs = -0.1; p.cl = p.cr = -0.07; if (n.cada('g2', 0.05)) n.suelta('gota', mez(290, 520, n.azar()), 610); } else if (t > 1.6) { alegre(p); p.parp = 0; p.md = 'pulgar'; p.dx = 1.56; p.dz = 1.2; p.da = 90; cadera(p); p.y = -16 * pulso(t, 1.65, 1.85, 1.95, 2.2); } }],
  adios: [2.6, (p, t) => { alegre(p); p.od = p.oi = null; p.fl = p.fr = 1; p.md = p.mi = 'abierta'; const s = Math.sin(t * 10); p.dx = 1.60; p.dz = 1.56; p.da = 86 + 22 * s; p.ix = -1.48; p.iz = 1.52; p.ia = 86 + 22 * s; p.rot = 3 * s; p.rosa = 0.6; }],
};
const TOQUES = ['cosquillas', 'salto', 'estornudo', 'guino', 'mareo', 'sorpresa'];
const RATOS = ['mirar', 'peinar', 'bostezo', 'guino', 'baila'];
const ENTRADA = { salir: 'maleta' };

export function crearNube(canvas, { base = '/mascota/', manual = false, sufijo = '', semilla = 7, alTerminar } = {}) {
  const ctx = canvas.getContext('2d');
  const quieto = !manual && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = {}, vel = {}; for (const k in BASE) { v[k] = BASE[k]; vel[k] = 0; }
  let estado = 'reposo', tEstado = 0, gesto = null, tGesto = 0, T = 0, quietud = 0, nToque = 0, sig = 3, parpadeo = 0, morf = null, mk = 0, giro = 0, orb = 0;
  let mapa = null, img = null, tintes = null, secs = {}, cargando = {}, raf = 0, ultimo = 0, visible = true, vivo = true, listo;
  const mixto = { g: -1, r: -1, c: document.createElement('canvas') }; let parts = [], relojes = {}, unas = {}, ojeada = null; const estela = [];
  const mano = { d: { tipo: 'relajada', quiere: 'relajada', s: 1, obj: null, os: 0 }, i: { tipo: 'agarra', quiere: 'agarra', s: 1, obj: null, os: 0 } };
  const tag = { a: 0, v: 0, px: 0, pv: 0 }, tupe = { a: 0, v: 0 }; let hoja = 0, cintas = 0, espiral = 0, tupeQ = 0;
  let s0 = semilla; const azar = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
  const cargaImg = (u) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = u; });
  const pide = (n) => cargando[n] || (cargando[n] = cargaImg(base + n + sufijo + '.webp').then((i) => { secs[n] = i; }, () => { delete cargando[n]; }));
  const n = { azar, cada(k, s) { if (T - (relojes[k] ?? -9) >= s) { relojes[k] = T; return true; } return false; }, una(k, c) { if (c && !unas[k]) { unas[k] = 1; return true; } return false; }, suelta };

  function suelta(tipo, x, y, q = 0) {
    const a = q * TAU, r = azar();
    const o = { tipo, x, y, t: 0, r: (r - 0.5) * 2, c: [TEJA, MOSTAZA, '#2f9e9b', '#1f4e8c'][Math.floor(azar() * 4)], a: r * TAU };
    if (tipo === 'gota') Object.assign(o, { vx: 0, vy: 60, g: 900, d: 0.62 });
    if (tipo === 'zeta') Object.assign(o, { vx: 38, vy: -62, g: 0, d: 2.2 });
    if (tipo === 'nota') Object.assign(o, { vx: 30 * o.r, vy: -95, g: 0, d: 1.4 });
    if (tipo === 'estrella') Object.assign(o, { x: x + 250 * Math.cos(a) * 0.8, y: y + 170 * Math.sin(a), vx: 230 * Math.cos(a), vy: 210 * Math.sin(a) - 60, g: 160, d: 0.9 + 0.3 * r });
    if (tipo === 'confeti') Object.assign(o, { vx: 520 * Math.cos(a) * (0.5 + r), vy: -330 - 330 * azar(), g: 760, d: 1.9 });
    if (tipo === 'nubecita') Object.assign(o, { vx: 420 + 420 * r, vy: (q - 0.5) * 520, g: -40, d: 1.1 });
    if (tipo === 'bola') Object.assign(o, { vx: -190, vy: 14, g: 0, d: 0.85 });
    parts.push(o); if (parts.length > 70) parts.shift();
  }

  /* ---------- un paso de simulación ---------- */
  function paso(dt) {
    T += dt; tEstado += dt;
    const p = { ...BASE, md: 'relajada', mi: 'relajada', od: null, oi: null, morf: null, giro: 0, hoja: 0, cintas: 0, espiral: 0, tupe: 0 };
    p.y = 0; ESTADOS[estado](p, tEstado, n);
    if (gesto) {
      tGesto += dt; const [d, f] = GESTOS[gesto];
      if (tGesto >= d) { const g = gesto; gesto = null; unas = {}; quietud = 0; sig = T + 5 + 4 * azar(); alTerminar && alTerminar(g); }
      else { p.gris *= gesto === 'escurrir' ? 1 : 0.3; f(p, tGesto, n); }
    } else if (estado === 'reposo') {
      quietud += dt;
      if (quietud > 32) cambia('dormir'); else if (T > sig) haz(RATOS[Math.floor(azar() * RATOS.length)]);
    }
    if (ojeada && !p.puntos && estado !== 'dormir') { p.gx = ojeada.x; p.gz = ojeada.z; p.fx += 0.08 * ojeada.x; p.fz += 0.04 * ojeada.z; }
    // flota y respira siempre
    p.y += 7 * Math.sin(T * 1.7); p.lean += 0.012 * Math.sin(T * 0.93); p.sy += 0.010 * Math.sin(T * 1.7 + 0.9); p.sx -= 0.007 * Math.sin(T * 1.7 + 0.9); p.rot += 0.8 * Math.sin(T * 0.71);
    p.dz += 0.018 * Math.sin(T * 1.7 - 0.5); p.iz += 0.018 * Math.sin(T * 1.7 - 0.7);
    // transformaciones en 3D: primero recoge los brazos
    const quiereMorf = p.morf || null; if (quiereMorf && !secs[quiereMorf]) { pide(quiereMorf); }
    if (p.giro && !secs.giro) pide('giro');
    if (quiereMorf || mk > 0.02) p.db = p.ib = 0;
    const recogida = v.db < 0.12 && v.ib < 0.12;
    if (quiereMorf && morf === quiereMorf ? recogida : false) mk = Math.min(1, mk + dt * 2.3);
    else if (mk > 0) { mk = Math.max(0, mk - dt * 2.6); if (!mk) morf = null; }
    if (quiereMorf && !morf && secs[quiereMorf]) morf = quiereMorf;
    giro = secs.giro ? p.giro : 0;
    for (const k in BASE) { const [K, C] = MUELLE[GRUPO[k] || 'cara']; vel[k] += (K * (p[k] - v[k]) - C * vel[k]) * dt; v[k] += vel[k] * dt; }
    for (const [l, m, tipo, obj] of [['d', mano.d, p.md, p.od], ['i', mano.i, p.mi, p.oi]]) {
      m.quiere = tipo; if (m.tipo !== tipo) { m.s -= dt * 9; if (m.s < 0.62) m.tipo = tipo; } else m.s = Math.min(1, m.s + dt * 6);
      if (m.obj !== obj) { m.os -= dt * 7; if (m.os <= 0) { m.os = 0; m.obj = obj; } } else if (obj) m.os = Math.min(1, m.os + dt * 4.5);
    }
    // la etiqueta y el tupé van detrás del movimiento, como de verdad
    const wx = v.x + 196 * v.dx, ac = lim((wx - tag.px) / dt - tag.pv, -260, 260); tag.pv = (wx - tag.px) / dt; tag.px = wx;
    tag.v += (-62 * tag.a - 5.2 * tag.v - ac * 0.55 - v.rot * 0.3) * dt; tag.a = lim(tag.a + tag.v * dt, -70, 70);
    tupe.v += (-190 * tupe.a - 9 * tupe.v - vel.x * 0.05 - vel.lean * 34 + vel.y * 0.035) * dt; tupe.a = lim(tupe.a + tupe.v * dt, -1.2, 1.2); tupeQ += (p.tupe - tupeQ) * Math.min(1, dt * 14);
    hoja = p.hoja; cintas += (p.cintas - cintas) * Math.min(1, dt * 16); espiral += (p.espiral - espiral) * Math.min(1, dt * 12);
    parpadeo -= dt; if (parpadeo < -0.16) parpadeo = 1.8 + 3.2 * azar();
    orb += dt * 2.1;
    for (const o of parts) { o.t += dt; o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.tipo === 'nubecita' || o.tipo === 'estrella') { const f = o.tipo === 'estrella' ? 2.2 : 1.6; o.vx *= 1 - f * dt; o.vy *= 1 - f * dt; } if (o.tipo === 'confeti') o.vx *= 1 - 1.3 * dt; }
    parts = parts.filter((o) => o.t < o.d);
  }

  /* ---------- dibujo ---------- */
  const X = (x) => mapa.o[0] + mapa.u * x, Y = (z) => mapa.o[1] - mapa.uz * z;
  const curva = (y) => v.lean * 0.9 * Math.max(0, 620 - y) + 3.2 * Math.sin(T * 2.1 + y * 0.012) + (tupe.a + tupeQ) * 46 * Math.pow(lim((345 - y) / 150), 1.6) * (1 - mk);
  function pieza(nom, x, y, ang, s, flip = 1, sy = 1) {
    const q = mapa.p[nom], k = mapa.k; if (s <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang * G2R); ctx.scale(s * flip, s * sy); ctx.drawImage(MANOS.has(nom) ? hoja0() : img, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2] / k, q[3] / k); ctx.restore();
  }
  function lonchas(im, sx, sy, sw, sh, X0, Y0, W, H) { // el cuerpo se dobla por tiras: gelatina sin 3D
    const N = Math.max(24, Math.min(sh, Math.round(H / 7))), a = sh / N, b = H / N;
    for (let i = 0; i < N; i++) { const y = Y0 + i * b; ctx.drawImage(im, sx, sy + i * a, sw, Math.min(a + 1, sh - i * a), X0 + curva(y), y, W, b * Math.min(a + 1, sh - i * a) / a); }
  }
  function cuadro(nom, i) { const q = mapa.s[nom], c = i % q.cols, f = Math.floor(i / q.cols); lonchas(secs[nom], c * q.w, f * q.h, q.w, q.h, q.x, q.y, q.w / q.k, q.h / q.k); }
  function hoja0() { // cuerpo y manos teñidos (gris de disgusto, rosa de vergüenza), compuestos una sola vez
    const cg = v.gris > 0.02 ? lim(v.gris) : 0, cr = v.rosa > 0.02 ? lim(v.rosa) : 0; if (!cg && !cr) return img;
    if (Math.abs(cg - mixto.g) > 0.012 || Math.abs(cr - mixto.r) > 0.012) { mixto.g = cg; mixto.r = cr; const g = mixto.c.getContext('2d'); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = cg; g.drawImage(tintes.gris, 0, 0); g.globalAlpha = cr; g.drawImage(tintes.rosa, 0, 0); }
    return mixto.c;
  }
  const tono = (hex) => { let c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); for (const [q, m] of [['gris', [169, 182, 194]], ['rosa', [255, 211, 196]]]) { const a = lim(v[q]); if (a > 0.02) c = c.map((x, i) => mez(x, x * m[i] / 255, a)); } return `rgb(${c.map(Math.round)})`; };
  function cuerpo() {
    const q = mapa.p.cuerpo, k = mapa.k, W = q[2] / k, H = q[3] / k, x0 = mapa.cuerpo[0], y0 = mapa.cuerpo[1];
    if (morf && mk > 0.04) { const i = Math.min(12, Math.round(sua(0, 1, mk) * 12)); if (i > 0) { cuadro(morf, i - 1); return; } }
    const g = ((Math.round(giro * 20) % 20) + 20) % 20; if (g && secs.giro) { cuadro('giro', g - 1); return; }
    lonchas(hoja0(), q[0], q[1], q[2], q[3], x0, y0, W, H);
  }
  const linea = (w, c = TINTA) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = ctx.lineJoin = 'round'; };
  function brazo(l) {
    const e = v[l + 'b']; if (e < 0.06) return; const m = mano[l], f = l === 'd' ? 1 : -1;
    const hx = f > 0 ? 1.06 : -0.98, hz = 1.10, s = [X(hx), Y(hz)]; s[0] += curva(s[1]);
    const w = [X(mez(hx, v[l + 'x'], e)), Y(mez(hz, v[l + 'z'], e))]; w[0] += curva(w[1]) * 0.6;
    let dx = w[0] - s[0], dy = w[1] - s[1], d = Math.hypot(dx, dy) || 1; const L = 66, h = Math.sqrt(Math.max(0, L * L - d * d / 4)) * e;
    // el codo cae hacia fuera y hacia abajo
    let nx = -dy / d, ny = dx / d; if (ny < 0 || (Math.abs(ny) < 0.35 && nx * f < 0)) { nx = -nx; ny = -ny; }
    const c = [(s[0] + w[0]) / 2 + nx * h * 1.5, (s[1] + w[1]) / 2 + ny * h * 1.5];
    const a = v[l + 'a'], dir = [Math.cos(a * G2R) * f, -Math.sin(a * G2R)], g = [w[0] + dir[0] * 25, w[1] + dir[1] * 25], hs = (0.45 + 0.55 * m.s) * Math.min(1, e * 1.1);
    const rot = f > 0 ? 90 - a : a - 90, tr = (t0 = 0) => { const a0 = [mez(s[0], c[0], t0), mez(s[1], c[1], t0)], b0 = [mez(c[0], w[0], t0), mez(c[1], w[1], t0)]; ctx.beginPath(); ctx.moveTo(mez(a0[0], b0[0], t0), mez(a0[1], b0[1], t0)); ctx.quadraticCurveTo(b0[0], b0[1], w[0], w[1]); };
    if (m.obj && m.os > 0) { const r = 1 + 0.25 * Math.sin(Math.PI * m.os) * (1 - m.os), pf = m.obj === 'calendario' ? 1 - hoja * 0.9 : 1; pieza(m.obj, g[0], g[1], rot + (m.obj === 'mapa' || m.obj === 'calendario' ? 0 : 0), sua(0, 1, m.os) * r * (m.obj === 'mapa' || m.obj === 'calendario' ? 1.28 : 1), 1, pf); }
    linea(54 * (0.6 + 0.4 * e)); ctx.lineCap = 'butt'; tr(0.30); ctx.stroke();
    pieza(m.tipo, g[0], g[1], rot, hs, f * mez(1, -1, f > 0 ? sua(15, -35, a) : sua(165, 215, a)));
    linea(41 * (0.6 + 0.4 * e), tono(SOMBRA)); tr(0.34); ctx.stroke(); ctx.save(); ctx.translate(-2.5, -4.5); linea(31 * (0.6 + 0.4 * e), tono(BLANCO)); tr(); ctx.stroke(); ctx.restore();
    linea(33 * hs, tono(BLANCO)); ctx.beginPath(); ctx.moveTo(w[0], w[1]); ctx.lineTo(g[0] - dir[0] * 6, g[1] - dir[1] * 6); ctx.stroke();
    ctx.fillStyle = tono(BLANCO); ctx.beginPath(); ctx.arc(s[0], s[1], 22 * e, 0, TAU); ctx.fill();
    if (l === 'd') { // cordel y etiqueta
      const o = [mez(c[0], w[0], 0.86), mez(c[1], w[1], 0.86)], ar = Math.atan2(w[1] - c[1], w[0] - c[0]);
      ctx.save(); ctx.translate(o[0], o[1]); ctx.rotate(ar); ctx.beginPath(); ctx.ellipse(0, 0, 8, 27 * e, 0, 0, TAU); linea(19 * e); ctx.stroke(); linea(9.5 * e, TEJA); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(o[0] + 4, o[1] + 20 * e); ctx.rotate(-tag.a * G2R); ctx.scale(e, e);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(7, 20, 2, 46); linea(14); ctx.stroke(); linea(6.5, TEJA); ctx.stroke(); ctx.restore();
      const r = -tag.a * G2R; pieza('etiqueta', o[0] + 4 + 46 * e * Math.sin(-r) , o[1] + 20 * e + 46 * e * Math.cos(r), -tag.a * 1.12, e);
    }
  }
  function cara() {
    const th = giro * TAU, cs = Math.cos(th); if (giro % 1 > 0.001 && cs < 0.12) return;
    let cx = 0.12 + v.fx * (1 - 0.4 * mk), cz = 1.30 + v.fz, es = 1;
    if (morf) { const k = sua(0, 1, mk); cx = mez(cx, morf === 'avion' ? 0.80 : 0.08, k); cz = mez(cz, morf === 'avion' ? 1.30 : 1.10, k); es = mez(1, morf === 'avion' ? 0.60 : 0.88, k); }
    if (giro % 1 > 0.001) cx = 0.08 + 0.62 * Math.sin(th);
    ctx.save(); const y0 = Y(cz); ctx.translate(X(cx) + curva(y0), y0); const K = 196 * es; ctx.scale(K * (giro % 1 > 0.001 ? cs : 1 - 0.18 * Math.abs(v.fx)), -K); // unidades de la escena, z hacia arriba
    const D = lim(v.puntos), F = 1 - sua(0, 0.7, D), pr = parpadeo < 0 && !D ? 1 - Math.sin(Math.min(1, -parpadeo / 0.16) * Math.PI) : 1, R = 0.128;
    if (v.col > 0.02 && F > 0.02) { linea(0.022, '#d9512f'); ctx.globalAlpha = 0.8 * lim(v.col) * F; for (const x of [-0.41, 0.40]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * 0.05 + 0.02, -0.03); ctx.lineTo(x + i * 0.05 - 0.015, -0.10); ctx.stroke(); } ctx.globalAlpha = 1; }
    const ojo = (x, abre, fel, lado) => {
      const bt = (i) => 0.075 * Math.max(0, Math.sin(T * 7 - i * 0.95)) * D; const px = mez(x, lado * 0.30, D), py = mez(0.115, -0.02, D) + bt(lado + 1), ab = mez(abre * pr, 1, D), r = mez(R * (1 + (lado > 0 ? 0.42 * v.grande : 0)), 0.095, D);
      if (espiral > 0.05) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 2.4 * TAU, q = 0.125 * i / 40; ctx.lineTo(px + q * Math.cos(a + T * 9), py + q * Math.sin(a + T * 9)); } linea(0.028 * espiral); ctx.stroke(); if (espiral > 0.5) return; }
      const f = lim(fel) * (1 - D);
      if (f < 0.5 && ab > 0.14) {
        const c = 1 - f * 1.7; ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, r, r * Math.min(1.25, ab) * c, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = TINTA; ctx.fillRect(px - 0.3, py - 0.3, 0.6, 0.6 - (lado > 0 ? mez(0, 0.3 - r + 2 * r * lim(v.parp), lim(v.parp * 12) * (1 - D)) : 0));
        ctx.fillStyle = BLANCO; ctx.beginPath(); ctx.arc(px + mez(-0.035, 0.05 * v.gx, lim(Math.abs(v.gx) + Math.abs(v.gz))), py + mez(0.045, 0.05 * v.gz + 0.02, lim(Math.abs(v.gx) + Math.abs(v.gz))), r * 0.27, 0, TAU); ctx.fill(); ctx.restore();
        if (lado > 0 && v.parp > 0.06 && D < 0.3 && c > 0.7) { const yl = py + r - 2 * r * lim(v.parp); linea(0.022); ctx.beginPath(); ctx.moveTo(px - 0.145, yl - 0.012); ctx.quadraticCurveTo(px, yl + 0.03, px + 0.16, yl - 0.03); ctx.stroke(); }
      } else { const k = mez(-0.02, 0.15, lim((f - 0.5) * 2)) * (f >= 0.5 ? 1 : 1); linea(0.045); ctx.beginPath(); ctx.moveTo(px - 0.13, py - 0.03); ctx.quadraticCurveTo(px, py + (f >= 0.5 ? k : -0.075), px + 0.13, py - 0.03); ctx.stroke(); }
    };
    ojo(-0.19, v.ol, v.fl, -1); ojo(0.17, v.or, v.fr, 1);
    if (D > 0.05) { ctx.fillStyle = TINTA; ctx.beginPath(); ctx.arc(0, -0.02 + 0.075 * Math.max(0, Math.sin(T * 7 - 0.95)) * D, 0.095 * sua(0, 1, D), 0, TAU); ctx.fill(); }
    if (F > 0.03) {
      const ceja = (x, s, alza, tri, arco) => { ctx.save(); ctx.translate(x, 0.335 + alza); ctx.rotate(tri * 2.6 * -s); ctx.scale(F, F); ctx.fillStyle = TINTA; ctx.beginPath(); ctx.moveTo(-0.155, -0.035); ctx.quadraticCurveTo(-0.02, arco, 0.155, 0.005); ctx.quadraticCurveTo(-0.01, arco - 0.055, -0.155, -0.035); linea(0.022); ctx.fill(); ctx.stroke(); ctx.restore(); };
      ceja(-0.21, -1, v.cl, v.tl, 0.105); ceja(0.215, 1, v.cr - 0.045, v.tr, 0.035);
      // boca: de la sonrisa a la «o» sin saltos
      ctx.save(); ctx.translate(0.055, -0.115); ctx.scale(F, F); const w = v.bw, o = Math.max(0, v.bo), s = v.bs, k = v.bk, re = 1 - sua(0.09, 0.16, w);
      const yl = mez(0.012 - k * 0.3, 0, re), yr = mez(k, 0, re), arr = mez(-0.085 * s - 0.01, 0.075 * Math.min(1.2, o), re), aba = mez(-0.13 * s, -0.04, re) - o * mez(0.26, 0.22, re);
      if (o > 0.09) {
        const B = new Path2D(); B.moveTo(-w, yl); B.bezierCurveTo(-w * mez(0.4, 1, re), yl + arr * 1.2, w * mez(0.4, 1, re), yr + arr * 1.2, w, yr); B.bezierCurveTo(w * 0.95, yr + aba, -w * 0.95, yl + aba, -w, yl); B.closePath();
        ctx.fillStyle = '#6b1d12'; ctx.fill(B); ctx.save(); ctx.clip(B); ctx.fillStyle = '#e2603c'; ctx.beginPath(); ctx.ellipse(0.02, aba * 0.80, Math.abs(w) * 0.62, 0.075 * lim(o), 0, 0, TAU); ctx.fill();
        if (re < 0.9) { ctx.globalAlpha = 1 - re; ctx.fillStyle = BLANCO; ctx.beginPath(); ctx.moveTo(-w, yl + 0.05); ctx.lineTo(w, yr + 0.05); ctx.lineTo(w, yr - 0.05); ctx.quadraticCurveTo(0, arr * 1.5 - 0.062, -w, yl - 0.05); ctx.fill(); }
        ctx.restore(); linea(0.026); ctx.stroke(B);
        if (k > 0.03 && re < 0.3) { linea(0.028); ctx.beginPath(); ctx.moveTo(w - 0.01, yr); ctx.quadraticCurveTo(w + 0.04, yr + 0.02, w + 0.05, yr + 0.065); ctx.stroke(); }
      } else { ctx.beginPath(); ctx.moveTo(-w, yl); ctx.quadraticCurveTo(0, -0.17 * s, w, yr); linea(0.034); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function particula(o) {
    const k = o.t / o.d, s = sua(0, 0.16, k) * (1 - sua(0.7, 1, k)); if (s < 0.02) return; ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); linea(7); ctx.fillStyle = BLANCO; ctx.beginPath();
    if (o.tipo === 'gota') { ctx.moveTo(0, -20); ctx.quadraticCurveTo(13, 0, 9, 9); ctx.arc(0, 8, 10, 0.1, Math.PI); ctx.quadraticCurveTo(-13, 0, 0, -20); ctx.fillStyle = '#6fb6c4'; ctx.stroke(); ctx.fill(); }
    else if (o.tipo === 'estrella') { ctx.rotate(o.r * 2 + o.t * 3); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 9 : 21; ctx.lineTo(r * Math.cos(a), r * Math.sin(a)); } ctx.closePath(); ctx.fillStyle = MOSTAZA; ctx.stroke(); ctx.fill(); }
    else if (o.tipo === 'confeti') { ctx.rotate(o.a + o.t * 5 * o.r); ctx.scale(1, Math.cos(o.t * 9 + o.a)); ctx.rect(-12, -7, 24, 14); ctx.fillStyle = o.c; linea(6); ctx.stroke(); ctx.fill(); }
    else if (o.tipo === 'zeta') { const e = 0.7 + k; ctx.scale(e, e); ctx.rotate(-0.15); ctx.moveTo(-13, -13); ctx.lineTo(13, -13); ctx.lineTo(-13, 13); ctx.lineTo(13, 13); linea(17); ctx.stroke(); linea(7, BLANCO); ctx.stroke(); }
    else if (o.tipo === 'nota') { ctx.rotate(0.2 * Math.sin(o.t * 6)); ctx.ellipse(-8, 14, 11, 8, -0.4, 0, TAU); ctx.fillStyle = TINTA; ctx.fill(); ctx.beginPath(); ctx.moveTo(2, 12); ctx.lineTo(2, -22); ctx.quadraticCurveTo(18, -16, 17, -2); ctx.stroke(); }
    else { const e = o.tipo === 'bola' ? 0.75 : 0.8 + 0.35 * o.r; ctx.scale(e, e); const c = () => { ctx.beginPath(); for (const [x, y, r] of [[-16, 4, 15], [4, -7, 19], [21, 5, 13]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } }; c(); linea(13); ctx.stroke(); c(); ctx.fillStyle = BLANCO; ctx.fill(); }
    ctx.restore();
  }
  function avioncito(delante) {
    const s = v.orbita; if (s < 0.03) return; const a = orb, prof = Math.sin(a); if ((prof > 0) !== delante) return;
    const f = (q) => [414 + 385 * Math.cos(q), 330 + 78 * Math.sin(q) - 60 * Math.cos(q) * 0.4], [x, y] = f(a);
    ctx.fillStyle = TINTA; for (let i = 1; i < 11; i++) { const q = a - 0.16 - i * 0.105; if ((Math.sin(q) > 0) !== delante) continue; const [X1, Y1] = f(q); ctx.globalAlpha = s * (1 - i / 11); ctx.beginPath(); ctx.arc(X1, Y1, 5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    const vx = -Math.sin(a), e = s * (0.62 + 0.16 * prof); pieza('avion', x, y, vx >= 0 ? -6 : 6, e, Math.sign(vx || 1) * Math.max(0.3, Math.abs(vx)));
  }
  function dibuja() {
    const W = canvas.width, H = canvas.height, k = Math.min(W / VISTA.w, H / VISTA.h); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); if (!img) return;
    ctx.setTransform(k, 0, 0, k, (W - VISTA.w * k) / 2 - VISTA.x * k, (H - VISTA.h * k) / 2 - VISTA.y * k); ctx.imageSmoothingQuality = 'high';
    const alt = lim(1 + v.y / 260, 0.45, 1.1); ctx.fillStyle = TINTA; ctx.globalAlpha = 0.13 * alt; ctx.beginPath(); ctx.ellipse(414 + v.x, 752, 190 * alt * v.sx, 13 * alt, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    avioncito(false); for (const o of parts) if (o.tipo === 'bola' || o.tipo === 'gota') particula(o);
    ctx.save(); ctx.translate(414 + v.x, 560 + v.y); ctx.rotate(v.rot * G2R); ctx.scale(v.sx * v.zoom, v.sy * v.zoom); ctx.translate(-414, -560);
    cuerpo();
    if (cintas > 0.02) for (const x of [-0.46, 0.60]) { const y0 = Y(1.70), y1 = Y(0.56), ym = mez(y0, y1, sua(0, 1, cintas)); ctx.beginPath(); ctx.moveTo(X(x) + curva(y0), y0); ctx.lineTo(X(x) + curva(ym), ym); ctx.lineCap = 'butt'; ctx.lineWidth = 40; ctx.strokeStyle = TINTA; ctx.stroke(); ctx.lineWidth = 27; ctx.strokeStyle = TEJA; ctx.stroke(); if (cintas > 0.8) { ctx.fillStyle = MOSTAZA; linea(6); ctx.beginPath(); ctx.rect(X(x) - 21 + curva(Y(0.86)), Y(0.86) - 13, 42, 26); ctx.fill(); ctx.stroke(); } }
    if (morf === 'avion' && mk > 0.75) { const s = sua(0.75, 1, mk); for (let i = 0; i < 3; i++) { ctx.fillStyle = '#7fc3cf'; linea(6); ctx.beginPath(); ctx.arc(X(-0.62 + i * 0.27), Y(1.38 - i * 0.005), 13 * s, 0, TAU); ctx.fill(); ctx.stroke(); } }
    // la mano que se acerca a la cara va por delante de ella
    const cerca = v.dx < 1.2 || v.ix > -1.05; if (!cerca) { brazo('i'); brazo('d'); } cara(); if (cerca) { brazo('i'); brazo('d'); }
    ctx.restore(); avioncito(true); for (const o of parts) if (o.tipo !== 'bola' && o.tipo !== 'gota') particula(o);
  }

  /* ---------- mando ---------- */
  function cambia(e) { if (!ESTADOS[e] || e === estado) return; const antes = estado; estado = e; tEstado = 0; quietud = 0; relojes = {}; sig = T + 5; if (quieto) { posa(); return; } if (e === 'buscando') { pide('giro'); pide('avion'); } if (e === 'hoteles' || e === 'ruta') pide('maleta'); if (antes === 'sinresultados' && !gesto) haz('escurrir'); else if (ENTRADA[e]) haz(ENTRADA[e]); }
  function haz(g) { if (!GESTOS[g]) return; if (quieto) return; if (estado === 'dormir') { estado = 'reposo'; tEstado = 0; } gesto = g; tGesto = 0; unas = {}; quietud = 0; if (g === 'encontrado' || g === 'mareo') pide('giro'); if (g === 'chollo') pide('avion'); if (g === 'maleta') pide('maleta'); }
  function posa() { for (let i = 0; i < 260; i++) paso(1 / 90); parts = []; parpadeo = 2; if (estado === 'buscando') v.orbita = 0; dibuja(); } // movimiento reducido: una pose fija por estado
  function tocar() { if (quieto) return; if (estado === 'dormir') { cambia('reposo'); haz('sorpresa'); return; } haz(TOQUES[nToque++ % TOQUES.length]); }
  function tam() { const r = canvas.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); if (r.width) { canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); } }
  function avanza(dt) { let r = Math.min(dt, 0.1); while (r > 1e-6) { const h = Math.min(r, 1 / 120); paso(h); r -= h; } }
  function bucle(ts) { raf = 0; if (!vivo || !visible) return; const dt = ultimo ? (ts - ultimo) / 1000 : 0.016; ultimo = ts; avanza(dt); dibuja(); raf = requestAnimationFrame(bucle); }
  function arranca() { if (!manual && !quieto && vivo && visible && !raf && img) { ultimo = 0; raf = requestAnimationFrame(bucle); } }
  function mirar(cx, cy) { if (cx == null) { ojeada = null; return; } const r = canvas.getBoundingClientRect(); ojeada = { x: lim((cx - r.left - r.width / 2) / (r.width * 1.2), -1, 1), z: lim(-(cy - r.top - r.height / 2) / (r.height * 1.2), -1, 1) }; quietud = 0; }

  listo = fetch(base + 'nube' + sufijo + '.json').then((r) => r.json()).then(async (m) => {
    const im = await cargaImg(base + 'piezas' + sufijo + '.webp'); mapa = m; img = im; tintes = {}; mixto.c.width = im.width; mixto.c.height = im.height;
    for (const [c, col] of [['gris', '#a9b6c2'], ['rosa', '#ffd3c4']]) { const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; const g = o.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, im.width, im.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); tintes[c] = o; }
    if (!manual) tam(); if (quieto) posa(); else arranca();
  });
  const limpia = [];
  if (!manual) {
    const io = new IntersectionObserver((avisos) => { visible = avisos[avisos.length - 1].isIntersecting && !document.hidden; arranca(); }); io.observe(canvas);
    const ro = new ResizeObserver(() => { tam(); if (img) dibuja(); }); ro.observe(canvas);
    const vis = () => { visible = !document.hidden; arranca(); }, mv = (e) => { if (e.pointerType === 'mouse') mirar(e.clientX, e.clientY); };
    document.addEventListener('visibilitychange', vis); canvas.addEventListener('click', tocar); addEventListener('pointermove', mv, { passive: true });
    limpia.push(() => io.disconnect(), () => ro.disconnect(), () => document.removeEventListener('visibilitychange', vis), () => canvas.removeEventListener('click', tocar), () => removeEventListener('pointermove', mv));
  }
  return { listo, estado: cambia, gesto: haz, mirar, tocar, avanza, dibuja, pide, estados: Object.keys(ESTADOS), gestos: Object.keys(GESTOS), destruir() { vivo = false; cancelAnimationFrame(raf); limpia.forEach((f) => f()); } };
}
