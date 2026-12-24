/* La lente agranda el país en el que estás sin deformarlo (es una transformación conforme de la esfera):
   el resto del mundo se encoge hacia el otro lado y al girar se nota cómo la tierra crece bajo tus pies. */
const comun = `
uniform mat4 uCam; uniform vec3 uC, uE, uN; uniform float uK, uT;
vec3 lente(vec3 p){
  float c = dot(p, uC); vec3 lado = p - uC * c; float s = length(lado);
  float t = uK * s / max(1. + c, 1e-4), t2 = t * t;
  vec3 q = uC * ((1. - t2) / (1. + t2)) + (s > 1e-6 ? lado / s : vec3(0.)) * (2. * t / (1. + t2));
  return vec3(dot(q, uE), dot(q, uC), -dot(q, uN));
}
float ola(vec3 q){ return .0035 * sin(q.x * 13. + uT * 1.7) + .0028 * sin(q.z * 17. - uT * 1.3 + q.x * 5.); }
`
const ruido = `
float azar(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y); }
float raya(float c, float ancho){ float d = abs(fract(c) - .5) * 2., w = fwidth(c) * 2.; return 1. - smoothstep(ancho - w, ancho + w, d); }
`

export const marVS = `${comun}
layout(location=0) in vec3 aP; out vec3 vP;
void main(){ vP = aP; gl_Position = uCam * vec4(aP * (1. + ola(aP)), 1.); }`
export const marFS = `${ruido}
uniform float uT; uniform vec2 uPasa; uniform vec3 uAgua, uTinta, uOjo; in vec3 vP; out vec4 o;
void main(){
  vec2 p = vec2(vP.x, -vP.z) * (1. + .4 * (1. - vP.y)) + uPasa;
  float canto = 1. - clamp(dot(normalize(uOjo - vP), normalize(vP)), 0., 1.);
  vec3 c = mix(uAgua, uAgua * .62, smoothstep(.55, 1., canto));
  float fila = floor(p.y * 26.), fuera = smoothstep(.96, .72, canto);
  float y = p.y * 26. + .28 * sin(p.x * 34. + fila * 2.4 + uT * .9) + .1 * sin(p.x * 71. - uT * 1.4);
  float corte = smoothstep(.5, .62, ruido(vec2(p.x * 7. + fila * 7.3 - uT * .22, fila * 3.1)));
  c = mix(c, c * 1.32 + .05, raya(y, .13) * corte * fuera);
  o = vec4(c, 1.);
}`

export const tierraVS = `${comun}
layout(location=0) in vec3 aP; layout(location=1) in float aClase; uniform float uAlto; out vec3 vQ; out vec3 vP; flat out float vClase;
void main(){ vec3 q = lente(normalize(aP)); vQ = q; vP = aP; vClase = aClase; gl_Position = uCam * vec4(q * (1. + uAlto), 1.); }`
export const tierraFS = `${ruido}
uniform vec3 uSuelos[7]; uniform vec3 uTinta, uOjo; uniform float uK; in vec3 vQ; in vec3 vP; flat in float vClase; out vec4 o;
void main(){
  vec3 c = uSuelos[int(vClase + .5)];
  float canto = 1. - clamp(dot(normalize(uOjo - vQ), normalize(vQ)), 0., 1.), cerca = smoothstep(1., .6, canto);
  vec2 g = vP.xy * 40. + vP.z * 23.;
  float mancha = ruido(g * 3.) * .6 + ruido(g * 9.) * .4;
  c *= mix(.9, 1.05, smoothstep(.4, .6, mancha));
  float r = raya((vQ.x + vQ.z * .8) * 58., .16) * smoothstep(.52, .66, mancha) * cerca;
  c = mix(c, uTinta, r * .3);
  o = vec4(mix(c, c * .72, smoothstep(.6, 1., canto)), 1.);
}`

/* Costas y fronteras. uModo: 0 pared, 1 línea a tinta, 2 ola que llega a la orilla. */
export const cintaVS = `${comun}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aA; layout(location=2) in vec3 aB; layout(location=3) in vec2 aL;
uniform int uModo; uniform float uAlto, uDe, uA;
void main(){
  vec3 q = lente(normalize(aP)), a = lente(normalize(aA)), b = lente(normalize(aB));
  vec3 d1 = q - a, d2 = b - q; float l1 = length(d1), l2 = length(d2);
  d1 = l1 > 1e-6 ? d1 / l1 : d2 / max(l2, 1e-6); d2 = l2 > 1e-6 ? d2 / l2 : d1;
  vec3 t = normalize(d1 + d2 + 1e-5), n = normalize(cross(q, t)); float codo = 1. / max(dot(n, normalize(cross(q, d1))), .5);
  float r = 1.;
  if(uModo == 0){ if(aL.y > .5){ gl_Position = vec4(2., 2., 2., 1.); return; } r = mix(.985, 1. + uAlto, aL.x); }
  else if(uModo == 1){ float w = aL.y > .5 ? uDe * .55 : uDe; q += n * codo * w * (aL.x * 2. - 1.); r = 1. + uAlto + .0012; }
  else { if(aL.y > .5){ gl_Position = vec4(2., 2., 2., 1.); return; } q += n * codo * mix(uDe, uA, aL.x); r = 1.0035 + ola(q); }
  gl_Position = uCam * vec4(normalize(q) * r, 1.);
}`
export const planoFS = `uniform vec4 uColor; out vec4 o; void main(){ o = vec4(uColor.rgb * uColor.a, uColor.a); }`

/* Láminas: una rejilla que se dobla por articulaciones, para que la lámina mueva alas, aletas o cuello. */
export const figuraVS = `${comun}
layout(location=0) in vec2 aP; uniform vec3 uPie, uDer, uArr; uniform vec2 uTam; uniform vec4 uHueso[6]; uniform vec2 uGiro[6]; out vec2 vUV;
void main(){
  float asp = uTam.x / uTam.y; vec2 p = vec2(aP.x * asp, aP.y), q = p;
  for(int i = 0; i < 6; i++){
    vec2 r = uGiro[i]; if(r.x <= 0.) continue;
    vec2 a = vec2(uHueso[i].x * asp, uHueso[i].y), d = vec2(uHueso[i].z * asp, uHueso[i].w) - a; float l = length(d), s = dot(p - a, d) / (l * l);
    float lejos = length(p - a - d * clamp(s, 0., 1.)), w = smoothstep(r.x, r.x * .45, lejos) * smoothstep(-.05, .55, s), g = r.y * w;
    vec2 v = q - a; q = a + vec2(v.x * cos(g) - v.y * sin(g), v.x * sin(g) + v.y * cos(g));
  }
  vUV = aP;
  gl_Position = uCam * vec4(uPie + uDer * (q.x / asp - .5) * uTam.x + uArr * (1. - q.y) * uTam.y, 1.);
}`
export const figuraFS = `uniform sampler2D uTex; uniform float uAlfa; in vec2 vUV; out vec4 o;
void main(){ vec4 c = texture(uTex, vUV); if(c.a * uAlfa < .04) discard; o = c * uAlfa; }`

/* Volúmenes: montes, cipreses, nubes y humo, sombreados con rayado de grabado. uFunda dibuja el contorno a tinta. */
export const bultoVS = `${comun}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 iPos; layout(location=3) in vec4 iEsc; layout(location=4) in vec4 iCol;
uniform float uFunda; out vec3 vN, vL; out vec4 vC;
void main(){
  vec3 y = normalize(iPos.xyz), x = normalize(vec3(y.y, -y.x, 0.)), z = cross(x, y);
  vec3 l = aP * iEsc.xyz, n = normalize(aN / iEsc.xyz); l += n * uFunda * smoothstep(.002, .022, iEsc.x + iEsc.y);
  mat3 m = mat3(x, y, z); vN = m * n; vL = aP * vec3(1., 1., 1.); vC = vec4(iCol.rgb, iEsc.w);
  gl_Position = uCam * vec4(iPos.xyz + m * l, 1.);
  if(iPos.w <= 0.) gl_Position = vec4(2., 2., 2., 1.);
}`
export const bultoFS = `${ruido}
uniform float uFunda; uniform vec3 uTinta; in vec3 vN, vL; in vec4 vC; out vec4 o;
void main(){
  if(uFunda > 0.){ o = vec4(uTinta, 1.); return; }
  float luz = dot(normalize(vN), normalize(vec3(-.55, .62, .56)));
  vec3 c = vC.rgb * mix(.8, 1.06, smoothstep(-.15, .35, luz));
  float a = atan(vL.z, vL.x), sombra = clamp(.62 - luz, 0., .85);
  float r = vC.a > .5 ? raya(a * vC.a + vL.y * 1.5, sombra * .55) : raya(vL.y * 7. + vL.x * 2., sombra * .4);
  o = vec4(mix(c, uTinta, r * .62), 1.);
}`

export const sombraVS = `${comun}
layout(location=0) in vec2 aP; uniform vec3 uPie, uDer, uAtras; uniform vec2 uTam; out vec2 vP;
void main(){ vP = aP * 2. - 1.; vec3 q = uPie + uDer * vP.x * uTam.x + uAtras * vP.y * uTam.y; gl_Position = uCam * vec4(q, 1.); }`
export const sombraFS = `${ruido} uniform vec4 uColor; uniform float uAro; in vec2 vP; out vec4 o;
void main(){ float d = length(vP); if(d > 1.) discard; float a = uAro > 0. ? uColor.a * smoothstep(1. - uAro, 1. - uAro * .7, d) * smoothstep(1., .96, d) : uColor.a * smoothstep(1., .82, d) * (.35 + .65 * raya((vP.x + vP.y * .7) * 5., .5)); o = vec4(uColor.rgb * a, a); }`

/* Modelos 3D. uM coloca; uFunda dibuja el contorno a tinta con la misma malla algo hinchada. */
const luces = `uniform float uFunda; uniform vec3 uTinta, uOjo; const vec3 SOL = vec3(-.55, .62, .56);`
export const bichoVS = `${comun}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec4 aH; layout(location=4) in vec4 aW;
uniform vec4 uHuesos[159]; uniform mat4 uM; uniform float uAmp, uFunda; out vec3 vN, vC, vP;
void main(){
  vec4 p = vec4(aP * uAmp, 1.); vec3 q = vec3(0.), n = vec3(0.);
  for(int i = 0; i < 4; i++){ int h = int(aH[i] + .5) * 3; float w = aW[i]; if(w <= 0.) continue;
    q += w * vec3(dot(uHuesos[h], p), dot(uHuesos[h + 1], p), dot(uHuesos[h + 2], p));
    n += w * vec3(dot(uHuesos[h].xyz, aN), dot(uHuesos[h + 1].xyz, aN), dot(uHuesos[h + 2].xyz, aN)); }
  vN = normalize(mat3(uM) * n); vC = aC; vP = (uM * vec4(q, 1.)).xyz + vN * uFunda;
  gl_Position = uCam * vec4(vP, 1.);
}`
export const bichoFS = `${luces} uniform vec4 uHondo; in vec3 vN, vC, vP; out vec4 o;
void main(){
  if(uFunda > 0.){ o = vec4(uTinta, 1.); return; }
  // Bajo el agua solo queda su silueta, más tenue cuanto más hondo.
  if(uHondo.a > 0.){ float a = uHondo.a * smoothstep(.80, .96, length(vP)); o = vec4(mix(uHondo.rgb, vC, .42) * a, a); return; }
  vec3 n = normalize(vN); float luz = dot(n, normalize(SOL)), borde = pow(1. - max(dot(n, normalize(uOjo - vP)), 0.), 3.);
  vec3 c = (vC * 1.06 + .035) * mix(vec3(.66, .61, .68), vec3(1.14, 1.1, 1.02), smoothstep(-.35, .5, luz));
  o = vec4(c + borde * .16 * smoothstep(-.2, .6, n.y), 1.);
}`

export const avionVS = `${comun}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uM; uniform float uAmp, uFunda; out vec3 vN, vP, vL, vNL;
void main(){
  vL = aP * uAmp; vNL = aN;
  // El modelo trae letras en relieve en el costado: ahí la normal es la del cilindro liso.
  float lado = abs(vL.z); if(lado > .05 && lado < .125 && vL.y > -.02 && vL.y < .12 && vL.x > -.6 && vL.x < .74) vNL = normalize(vec3(0., vL.y - .015, vL.z));
  vN = normalize(mat3(uM) * vNL); vP = (uM * vec4(vL, 1.)).xyz + vN * uFunda; gl_Position = uCam * vec4(vP, 1.); }`
/* La pintura va en coordenadas del avión (1 = medio fuselaje): así las ventanillas salen nítidas a cualquier tamaño. */
export const avionFS = `${luces} in vec3 vN, vP, vL, vNL; out vec4 o;
float caja(vec2 p, vec2 m, float r){ vec2 d = abs(p) - m + r; float f = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; return 1. - smoothstep(-fwidth(f), fwidth(f), f); }
void main(){
  if(uFunda > 0.){ o = vec4(uTinta, 1.); return; }
  vec3 n = normalize(vN), v = normalize(uOjo - vP), crema = vec3(.985, .955, .885), teja = vec3(.79, .27, .17), sol = vec3(.96, .69, .23), c = crema;
  float lado = abs(vL.z), brillo = .5, ancho = fwidth(vL.y) + 1e-5;
  bool motor = vL.y < -.075 && lado > .22, cola = vL.x < -.5 && vL.y > .125 && lado < .06, ala = !motor && !cola && (lado > .125 || (vL.x < -.62 && lado > .07 && abs(vNL.y) > .6));
  if(cola){ float d = vL.x + vL.y * .9; c = mix(teja, sol, smoothstep(-.44, -.436, d) * smoothstep(-.375, -.379, d)); c = mix(c, crema, smoothstep(-.36, -.356, d)); }
  else if(motor){ c = teja; }
  else if(ala){ c = vec3(.80, .81, .80); brillo = .7; }
  else {
    float baja = smoothstep(-.03 + ancho, -.03 - ancho, vL.y); c = mix(c, teja, baja);
    c = mix(c, sol, smoothstep(-.03 - ancho, -.03 + ancho, vL.y) * smoothstep(-.016 + ancho, -.016 - ancho, vL.y));
    float ven = 0.;
    if(lado > .05){
      vec2 p = vec2(fract(vL.x / .026) - .5, 0.) * .026;
      if(vL.x > -.66 && vL.x < .8) ven = caja(vec2(p.x, vL.y - .024), vec2(.0068, .0098), .005);
      if(vL.x > .46 && vL.x < .7) ven = max(ven, caja(vec2(p.x, vL.y - .094), vec2(.0068, .0088), .005));
    }
    float cab = caja(vec2(vL.x - .795 + (vL.y - .1) * .55, vL.y - .098), vec2(.034, .0125), .004) * step(.012, lado);
    ven = max(ven, cab); c = mix(c, vec3(.10, .15, .21), ven); brillo = mix(brillo, 1.2, ven);
  }
  float luz = dot(n, normalize(SOL)), cielo = n.y * .5 + .5;
  c *= mix(vec3(.47, .47, .56), vec3(1.06, 1.03, .98), smoothstep(-.45, .65, luz)) * mix(.86, 1.04, cielo);
  vec3 h = normalize(normalize(SOL) + v); float f = pow(1. - max(dot(n, v), 0.), 4.);
  o = vec4(min(c + brillo * (.55 * pow(max(dot(n, h), 0.), 48.) + .2 * f * cielo), 1.), 1.);
}`

export const estelaVS = `${comun} layout(location=0) in vec4 aP; layout(location=1) in float aL; out vec2 vE; void main(){ vE = vec2(aP.w, aL); gl_Position = uCam * vec4(aP.xyz, 1.); }`
export const estelaFS = `uniform vec4 uColor; in vec2 vE; out vec4 o; void main(){ float a = uColor.a * vE.x * smoothstep(1., .35, abs(vE.y)); o = vec4(uColor.rgb * a, a); }`
