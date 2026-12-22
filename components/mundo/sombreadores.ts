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
layout(location=0) in vec2 aP; uniform vec3 uPie, uDer, uArr; uniform vec2 uTam; uniform vec4 uTrozo, uHueso[6]; uniform vec2 uGiro[6]; out vec2 vUV;
void main(){
  float asp = uTam.x / uTam.y; vec2 p = vec2(aP.x * asp, aP.y), q = p;
  for(int i = 0; i < 6; i++){
    vec2 r = uGiro[i]; if(r.x <= 0.) continue;
    vec2 a = vec2(uHueso[i].x * asp, uHueso[i].y), d = vec2(uHueso[i].z * asp, uHueso[i].w) - a; float l = length(d), s = dot(p - a, d) / (l * l);
    float lejos = length(p - a - d * clamp(s, 0., 1.)), w = smoothstep(r.x, r.x * .45, lejos) * smoothstep(-.05, .55, s), g = r.y * w;
    vec2 v = q - a; q = a + vec2(v.x * cos(g) - v.y * sin(g), v.x * sin(g) + v.y * cos(g));
  }
  vUV = uTrozo.xy + aP * uTrozo.zw;
  gl_Position = uCam * vec4(uPie + uDer * (q.x / asp - .5) * uTam.x + uArr * (1. - q.y) * uTam.y, 1.);
}`
export const figuraFS = `uniform sampler2D uTex; uniform float uT, uAlfa, uCorre; in vec2 vUV; out vec4 o;
void main(){
  vec4 c = texture(uTex, vUV); if(c.a * uAlfa < .04) discard;
  if(uCorre > 0.){ vec3 s = c.rgb / max(c.a, .01); float agua = smoothstep(.12, .3, min(s.g, s.b) - s.r);
    float caida = uCorre > 1.5 ? 0. : step(vUV.y, .885), f = caida > .5 ? sin((vUV.y * 60. - uT * 9.) + sin(vUV.x * 90.) * 2.) : sin(vUV.x * 70. + sin(vUV.y * 160. - uT * 2.) * 2. + uT * 2.5);
    c.rgb = mix(c.rgb, vec3(.95, .98, .95) * c.a, agua * smoothstep(.35, .8, f) * .6); }
  o = c * uAlfa;
}`

/* Volúmenes: montes, cipreses, nubes y humo, sombreados con rayado de grabado. uFunda dibuja el contorno a tinta. */
export const bultoVS = `${comun}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 iPos; layout(location=3) in vec4 iEsc; layout(location=4) in vec4 iCol;
uniform float uFunda; out vec3 vN, vL; out vec4 vC;
void main(){
  vec3 y = normalize(iPos.xyz), x = normalize(vec3(y.y, -y.x, 0.)), z = cross(x, y);
  vec3 l = aP * iEsc.xyz, n = normalize(aN / iEsc.xyz); l += n * uFunda;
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
