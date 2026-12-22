/* Ilustraciones planas de los destinos, con la misma mano que la portada de Albania:
   sin contorno, pocos colores y una sola idea por dibujo. Lo que se mueve lleva una clase d-*. */
import type { ReactNode } from 'react'

const crema = '#f6e9d2'
const sol = '#efb23e'
const ocre = '#c98a2b'
const madera = '#6b3a23'
const tinta = '#3a1a0e'
const rojo = '#c8492f'
const granate = '#8e3323'
const agua = '#3bb3b0'
const mar = '#1d7f80'
const hoja = '#4f9a56'
const bosque = '#235c3b'

const veces = (n: number) => Array.from({ length: n }, (_, i) => i)

function Tucan() {
  return (
    <>
      <path d="M22 330C110 300 250 340 380 306" fill="none" stroke={madera} strokeWidth="20" strokeLinecap="round" />
      <path d="M318 316c8-26 34-36 58-32-6 26-32 40-58 32Z" fill={hoja} />
      <path d="M62 318c-24-14-32-38-24-60 24 10 34 36 24 60Z" fill={hoja} />
      <path d="M96 322c22-16 46-12 60 4-20 14-46 14-60-4Z" fill={bosque} />
      <g className="d-asiente" style={{ transformOrigin: '200px 310px' }}>
        <path d="M170 262 132 388l34-8 12 14 34-120Z" fill={tinta} />
        <path d="M232 108c-62-4-100 44-98 112 2 56 34 98 74 98 48 0 78-46 78-106 0-60-16-100-54-104Z" fill={tinta} />
        <path d="M146 196c-10 44 6 94 44 114-34 0-62-34-62-76 0-16 8-32 18-38Z" fill="#5a2a18" />
        <path d="M262 128c26 22 32 78 6 104-26 14-56-8-60-44-4-38 26-76 54-60Z" fill={sol} />
        <path d="M212 226c18 12 40 12 58 2-6 12-16 18-30 18-14 0-24-8-28-20Z" fill={rojo} />
        <circle cx="240" cy="136" r="17" fill={agua} />
        <circle className="d-guino" cx="243" cy="136" r="9" fill={tinta} />
        <circle cx="246" cy="132" r="3" fill={crema} />
        <path d="M258 112c62-22 124 8 132 78-22-24-70-34-130-30-10-16-10-36-2-48Z" fill={sol} />
        <path d="M264 142c52-4 102 12 126 48-26-14-74-22-126-22-6-8-6-18 0-26Z" fill="#e07a34" />
        <path d="M352 136c22 14 36 32 38 54-10-10-22-18-36-22 6-10 6-20-2-32Z" fill={rojo} />
        <path d="M206 312v18m-14-14 2 16m46-20 2 16" stroke={agua} strokeWidth="9" strokeLinecap="round" />
      </g>
    </>
  )
}

function Coliseo() {
  const arco = (x: number, y: number, a: number, h: number) => `M${x} ${y + h}v${-h + a / 2}a${a / 2} ${a / 2} 0 0 1 ${a} 0v${h - a / 2}Z`
  return (
    <>
      <ellipse cx="200" cy="366" rx="186" ry="16" fill={granate} />
      <path d="M36 148 60 120 206 116l12-40 122 8 26 30v248H36Z" fill={crema} />
      <path d="M36 148 60 120 206 116l12-40 40 3-18 77H36Z" fill="#e6cda3" />
      <path d="M36 362V148l24-28 10 0v242Z" fill="#e6cda3" />
      <path d="M36 204h330v14H36Zm0 78h330v14H36Z" fill={ocre} />
      <path d="M222 128h144v10H222Z" fill={ocre} />
      {veces(7).map((i) => <path key={i} d={arco(52 + i * 45, 306, 28, 56)} fill={granate} />)}
      {veces(7).map((i) => <path key={i} d={arco(52 + i * 45, 226, 28, 52)} fill={i % 3 === 1 ? tinta : granate} />)}
      {veces(7).map((i) => <path key={i} d={arco(52 + i * 45, 156, 28, 46)} fill={granate} />)}
      {veces(3).map((i) => <rect key={i} x={242 + i * 40} y="96" width="16" height="20" rx="3" fill={granate} />)}
      <path d="M206 116 194 128l8 12-14 12 6 10h-22" fill="none" stroke={ocre} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <g className="d-paloma">
        <path d="M76 82c20-4 34 2 42 14 18-2 30 4 36 14-20 0-26 12-44 10-14 0-24-8-26-18-6-2-8-10-8-20Z" fill={crema} />
        <path className="d-ala" d="M98 98c4-22 20-36 42-38-4 22-16 38-32 44Z" fill="#e6cda3" style={{ transformOrigin: '104px 100px' }} />
        <circle cx="86" cy="92" r="3" fill={tinta} />
      </g>
    </>
  )
}

function Gondola() {
  return (
    <>
      <g>
        {[54, 344].map((x, i) => (
          <g key={x}>
            <rect x={x - 10} y={i ? 128 : 92} width="20" height="230" fill={crema} />
            {veces(5).map((n) => <path key={n} d={`M${x - 10} ${(i ? 158 : 122) + n * 38}l20-16v18l-20 16Z`} fill={rojo} />)}
            <circle cx={x} cy={i ? 124 : 88} r="14" fill={sol} />
          </g>
        ))}
      </g>
      <ellipse cx="200" cy="334" rx="190" ry="44" fill={mar} />
      <ellipse cx="200" cy="340" rx="150" ry="28" fill={agua} />
      <g className="d-mece" style={{ transformOrigin: '200px 320px' }}>
        <path className="d-rema" d="M252 110 318 350" stroke={madera} strokeWidth="9" strokeLinecap="round" style={{ transformOrigin: '262px 190px' }} />
        <path d="M222 268 232 186h40l10 82Z" fill={crema} />
        <path d="M229 206h45l2 14h-49Zm-3 28h52l2 14h-56Z" fill={rojo} />
        <path d="M230 262h48l4 24h-56Z" fill={tinta} />
        <circle cx="252" cy="164" r="22" fill="#d99a6c" />
        <path d="M218 152c18 8 50 8 68 0l-8-6c-2-16-12-20-26-20s-24 4-26 20Z" fill={sol} />
        <path d="M228 141c16 6 34 6 48 0l2 7c-16 6-36 6-52 0Z" fill={rojo} />
        <path d="M236 200c12 14 20 18 34 14" fill="none" stroke="#d99a6c" strokeWidth="11" strokeLinecap="round" />
        <path d="M36 196c-6 60 34 122 96 128h136c50-4 82-40 98-104-22 34-56 54-98 56H130c-42-4-68-32-72-84Z" fill={tinta} />
        <path d="M36 196h-10l-2-10h14l-2-12h-12l4-12c18-4 32 8 30 34Z" fill={sol} />
        <path d="M112 280h92l-8-28h-70Z" fill={rojo} />
        <path d="M126 252c0-16 68-16 70 0Z" fill={granate} />
        <path d="M96 300c60 14 130 14 196 0" fill="none" stroke={sol} strokeWidth="6" strokeLinecap="round" />
      </g>
      <path className="d-onda" d="M72 356c12-9 26-9 38 0m56 12c12-9 26-9 38 0m76-14c12-9 26-9 38 0" fill="none" stroke={crema} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

function Tren() {
  return (
    <>
      <path d="M0 366c30-60 92-84 140-50 44-46 116-46 156 2 40-22 80-10 104 48Z" fill={bosque} />
      <path d="M8 208h384v34H8Z" fill="#e6cda3" />
      <path d="M8 242h384v124h-28v-44a34 34 0 0 0-68 0v44h-28v-44a34 34 0 0 0-68 0v44h-28v-44a34 34 0 0 0-68 0v44H76v-44a34 34 0 0 0-68 0Z" fill={ocre} />
      <path d="M8 200h384" stroke={madera} strokeWidth="9" />
      <g className="d-tren">
        <g className="d-humo"><circle cx="330" cy="76" r="15" fill={crema} /><circle cx="306" cy="56" r="21" fill={crema} /><circle cx="272" cy="44" r="14" fill={crema} /></g>
        <path d="M236 122h64v-24h-8l-4-10h48l-4 10h-8v24h34c10 16 14 34 12 56H236Z" fill="#1d4e89" />
        <path d="M222 90h70v88h-70Z" fill="#173f70" />
        <path d="M212 80h88v14h-88Z" fill={sol} />
        <path d="M234 104h44v32h-44Z" fill={crema} />
        <path d="M236 152h134v10H236Z" fill={sol} />
        <circle cx="360" cy="136" r="8" fill={sol} />
        <path d="M368 176h20l-8 18h-22Z" fill={rojo} />
        {[24, 118].map((x) => (
          <g key={x}>
            <path d={`M${x} 98h88v80h-88Z`} fill="#1d4e89" />
            <path d={`M${x - 5} 90h98v13h-98Z`} fill={rojo} />
            <path d={`M${x + 10} 114h28v28h-28Zm40 0h28v28h-28Z`} fill={crema} />
            <path d={`M${x} 154h88v9h-88Z`} fill={sol} />
          </g>
        ))}
        <circle cx="152" cy="128" r="9" fill="#a9623c" />
        <path className="d-saluda" d="M192 132 202 108" stroke="#a9623c" strokeWidth="7" strokeLinecap="round" style={{ transformOrigin: '192px 132px' }} />
        {[46, 90, 140, 184, 250, 296, 342].map((x) => <g key={x}><circle cx={x} cy="184" r="14" fill={tinta} /><circle cx={x} cy="184" r="5" fill={crema} /></g>)}
      </g>
      <g fill={hoja}>
        <path d="M0 372c4-34 40-46 62-22 22-24 58-14 62 22Z" /><path d="M150 372c6-26 34-34 52-16 20-20 50-10 54 16Z" /><path d="M280 372c6-30 40-40 60-18 26-20 56-6 60 18Z" />
      </g>
    </>
  )
}

function Bangka() {
  return (
    <>
      <path d="M214 306c-8-70 6-150 44-196 14-16 30-10 38 6 14-14 34-8 42 14 24 42 40 110 44 176Z" fill="#2c6b57" />
      <path d="M250 306c-4-60 4-130 28-172l18-18c8 60 0 130 10 190Z" fill="#e6cda3" />
      <path d="M334 150c-6 50 0 110 14 156h34c-4-60-16-116-48-156Z" fill="#1d4f42" />
      <path d="M244 142c10-34 30-48 48-30-12 6-20 22-28 44Z" fill={hoja} />
      <circle className="d-sol" cx="112" cy="108" r="44" fill={sol} />
      <ellipse cx="200" cy="330" rx="194" ry="46" fill={mar} />
      <ellipse cx="190" cy="336" rx="160" ry="30" fill={agua} />
      <g className="d-mece" style={{ transformOrigin: '180px 316px' }}>
        <path d="M172 98v170" stroke={madera} strokeWidth="9" strokeLinecap="round" />
        <path d="M164 104v150H56c20-60 60-116 108-150Z" fill={crema} />
        <path d="M122 142c14-14 28-26 42-38v44Zm-50 72h92v22H63Z" fill={rojo} />
        <path d="M182 120v134h76c-10-54-36-100-76-134Z" fill="#e6cda3" />
        <path d="M22 268c36 14 252 14 306-6-14 38-46 60-86 60H98c-36 0-62-18-76-54Z" fill={crema} />
        <path d="M34 290c60 10 220 10 278-4-8 12-18 20-28 26H72c-16-4-28-10-38-22Z" fill={rojo} />
        <path d="M104 274C92 300 80 324 62 346m178-72c10 26 24 50 44 72" fill="none" stroke={madera} strokeWidth="8" strokeLinecap="round" />
        <path d="M24 350c90 10 220 10 306-2" fill="none" stroke={sol} strokeWidth="11" strokeLinecap="round" />
      </g>
      <path className="d-onda" d="M36 330c10-8 22-8 32 0m266-6c10-8 22-8 32 0" fill="none" stroke={crema} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

function Camello() {
  return (
    <>
      <path className="d-sol" d="M330 38a48 48 0 1 0 26 86 40 40 0 0 1-26-86Z" fill={sol} />
      <path d="M0 372c60-54 134-52 190-20 56-34 140-36 210 20Z" fill={ocre} />
      <g className="d-camina" style={{ transformOrigin: '200px 340px' }}>
        <path d="M116 230 104 350h24l18-108Zm48 14-6 112h24l12-112Zm92-4 6 114h24l-4-124Zm44-22 22 126h24l-20-140Z" fill="#a8622f" />
        <path className="d-cola" d="M340 184c20 14 26 44 20 72" fill="none" stroke="#a8622f" strokeWidth="9" strokeLinecap="round" style={{ transformOrigin: '340px 184px' }} />
        <path d="M54 96c-22-2-40 12-44 32-2 10 8 14 18 12l30-4c2 48 12 98 60 114 60 18 150 22 204-2 34-18 36-60 16-82-14-14-26-16-40-24-14-40-34-62-60-62-28 0-46 24-60 58-14 4-26 10-38 18-16 4-26-6-30-24-4-20-24-38-56-36Z" fill="#cf8646" />
        <path d="M68 100c-4-14 2-22 14-24 2 12 0 20-8 26Z" fill="#a8622f" />
        <path className="d-guino" d="M50 112c6 7 15 7 21 0" fill="none" stroke={tinta} strokeWidth="5" strokeLinecap="round" />
        <path d="M16 134c10 4 20 2 28-4" fill="none" stroke={tinta} strokeWidth="4" strokeLinecap="round" />
        <path d="M38 102 42 145m4-14 38-4" fill="none" stroke={rojo} strokeWidth="6" strokeLinecap="round" />
        <path d="M184 128c16-24 34-32 54-32 24 2 40 18 54 40l24 88c-50 16-108 14-154 0Z" fill={rojo} />
        <path d="M178 160c44 14 86 14 124 2l5 16c-44 14-90 14-134 0Zm-10 42c50 12 100 12 146 0l3 14c-50 14-104 14-153 0Z" fill={sol} />
        <path d="M186 188l12-8 12 8-12 8Zm36 3 12-8 12 8-12 8Zm36-3 12-8 12 8-12 8Z" fill={crema} />
        <path d="M206 100c4-28 60-30 66 2-18 8-48 8-66-2Z" fill={mar} />
        {veces(8).map((i) => <path key={i} d={`M${170 + i * 20} ${226 + (i > 1 && i < 6 ? 6 : 2)}v14`} stroke={crema} strokeWidth="6" strokeLinecap="round" />)}
      </g>
      <path d="M20 374c70-30 130-26 180-8 60-26 130-24 180 8Z" fill={sol} />
    </>
  )
}

function Espeto() {
  const sardina = (y: number, k: number) => (
    <g key={k}>
      <path d={`M-30 ${y}c14-17 42-17 56 0l14-11v22l-14-11c-14 17-42 17-56 0Z`} fill="#8fb8c4" />
      <path d={`M-28 ${y + 2}c14 12 38 12 52 0-14 17-38 15-52 0Z`} fill={crema} />
      <circle cx="-17" cy={y - 3} r="3" fill={tinta} />
    </g>
  )
  return (
    <>
      <ellipse cx="200" cy="364" rx="188" ry="22" fill={sol} />
      {[128, 200, 272].map((x, i) => (
        <g key={x} transform={`translate(${x} 0) rotate(${(i - 1) * 9} 0 290)`}>
          <path d="M0 26v256" stroke={crema} strokeWidth="8" strokeLinecap="round" />
          {veces(5).map((n) => sardina(64 + n * 36, n))}
        </g>
      ))}
      <g className="d-fuego" style={{ transformOrigin: '200px 296px' }}>
        <path d="M104 296c-14-36 8-50 12-78 20 16 24 34 22 48 10-14 14-32 10-50 28 18 34 42 32 58 8-12 18-26 16-54 30 22 36 46 30 64 12-8 18-22 18-40 22 20 28 36 26 52 10-6 14-14 16-24 14 12 16 24 8 32Z" fill="#ef8a35" />
        <path d="M136 298c-8-20 4-30 8-44 14 12 16 24 14 34 10-8 14-20 14-32 18 14 24 26 22 38 8-8 12-18 12-30 18 14 22 26 18 34Z" fill={sol} />
      </g>
      <path d="M26 272c34 22 314 22 348 0-10 52-46 86-92 88H118c-46-2-82-36-92-88Z" fill={crema} />
      <path d="M33 296c60 18 274 18 334 0-4 12-10 24-16 32-70 14-232 14-302 0-6-8-12-20-16-32Z" fill="#1d4e89" />
      <path d="M26 272c34 22 314 22 348 0l-2 14c-50 18-294 18-344 0Z" fill={madera} />
      <path d="M88 316c10-10 24-10 34 0-10 10-24 10-34 0Z" fill={crema} /><circle cx="105" cy="316" r="5" fill={tinta} />
    </>
  )
}

function Abanico() {
  const n = 11
  const punto = (g: number, r: number) => { const a = (g * Math.PI) / 180; return `${(200 + Math.cos(a) * r).toFixed(1)} ${(318 + Math.sin(a) * r).toFixed(1)}` }
  const paso = 156 / n
  return (
    <g transform="translate(26 34) scale(.87)">
      {veces(n).map((i) => {
        const a = -168 + i * paso
        return (
          <g className="d-varilla" key={i} style={{ transformOrigin: '200px 318px', ['--cierra' as string]: `${(n / 2 - i - .5) * paso * .82}deg` }}>
            <path d={`M200 318 L${punto(a + 4, 150)} L${punto(a + paso - 4, 150)}Z`} fill={i % 2 ? ocre : sol} />
            <path d={`M${punto(a, 128)} L${punto(a, 250)} Q${punto(a + paso / 2, 276)} ${punto(a + paso + .4, 250)} L${punto(a + paso + .4, 128)}Z`} fill={i % 2 ? '#a83427' : rojo} />
            <path d={`M${punto(a, 232)} L${punto(a, 250)} Q${punto(a + paso / 2, 276)} ${punto(a + paso + .4, 250)} L${punto(a + paso + .4, 232)}Z`} fill={crema} />
            <circle cx={punto(a + paso / 2, 182).split(' ')[0]} cy={punto(a + paso / 2, 182).split(' ')[1]} r="13" fill={crema} />
            <circle cx={punto(a + paso / 2, 182).split(' ')[0]} cy={punto(a + paso / 2, 182).split(' ')[1]} r="5" fill={rojo} />
          </g>
        )
      })}
      <path className="d-cola" d="M200 326c-26 22-10 40-30 60m30-60c22 18 6 38 26 56" fill="none" stroke={rojo} strokeWidth="9" strokeLinecap="round" style={{ transformOrigin: '200px 326px' }} />
      <circle cx="200" cy="318" r="15" fill={crema} /><circle cx="200" cy="318" r="6" fill={madera} />
    </g>
  )
}

function Horreo() {
  return (
    <>
      <g className="d-nube"><path d="M40 92c2-22 28-30 44-14 14-22 48-14 50 10 22-2 28 24 8 28H52c-18 0-24-18-12-24Z" fill={crema} /></g>
      <path d="M0 372c70-60 330-60 400 0Z" fill={hoja} />
      <path d="M84 268h34l8 92H76Zm198 0h34l8 92h-50Z" fill="#cdbf9f" />
      <path d="M64 256h74v14H64Zm198 0h74v14h-74Z" fill="#efe2c4" />
      <path d="M46 238h308v18H46Z" fill={tinta} />
      <path d="M66 150h268v90H66Z" fill="#9a5b30" />
      {veces(9).map((i) => <path key={i} d={`M${94 + i * 27} 150v90`} stroke={madera} strokeWidth="5" />)}
      <path d="M174 164h52v76h-52Z" fill={tinta} /><path d="M181 171h38v69h-38Z" fill={rojo} /><circle cx="211" cy="208" r="4" fill={sol} />
      <path d="M50 212h300v10H50Z" fill={madera} />
      {veces(15).map((i) => i > 5 && i < 9 ? null : <path key={i} d={`M${64 + i * 19.5} 214v26`} stroke={madera} strokeWidth="6" />)}
      <path d="M200 58 366 152c-60 16-272 16-332 0Z" fill={rojo} />
      <path d="M200 58 366 152c-24 6-66 10-110 11Z" fill={granate} />
      <path d="M148 96 118 158m52-76-10 80m70-80 10 80m12-66 30 62" fill="none" stroke={tinta} strokeOpacity=".28" strokeWidth="5" />
      <g className="d-cuelga">
        {[86, 112, 138, 258, 284, 310].map((x, i) => <path key={x} d={`M${x} 166c9 4 11 24 0 34-11-10-9-30 0-34Z`} fill={i % 2 ? '#ef8a35' : sol} />)}
      </g>
      <path d="M142 362h116v-18h-24v-18h-68v18h-24Z" fill="#cdbf9f" />
    </>
  )
}

function Penon() {
  return (
    <>
      <circle className="d-sol" cx="92" cy="98" r="42" fill={sol} />
      <path d="M118 314c10-60 30-92 52-122 14-52 44-92 86-104 34-6 62 14 74 52 22 40 44 110 54 174Z" fill="#d2975a" />
      <path d="M256 88c34-6 62 14 74 52 22 40 44 110 54 174H284c-20-60-44-150-28-226Z" fill="#a8653a" />
      <path d="M170 192c18 24 8 60 20 122h-72c10-60 30-92 52-122Z" fill={hoja} />
      <path d="M212 126c4 40-8 70 6 116m94-96c-2 44 18 80 20 130" fill="none" stroke={madera} strokeOpacity=".5" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="200" cy="332" rx="194" ry="42" fill={mar} />
      <ellipse cx="190" cy="340" rx="154" ry="26" fill={agua} />
      <g className="d-mece" style={{ transformOrigin: '110px 330px' }}>
        <path d="M112 184v130" stroke={madera} strokeWidth="7" strokeLinecap="round" />
        <path d="M104 190v108H36c14-46 38-82 68-108Z" fill={crema} /><path d="M120 204v94h52c-8-38-26-70-52-94Z" fill={rojo} />
        <path d="M28 308h158c-10 26-28 38-50 38H78c-24 0-42-12-50-38Z" fill={crema} /><path d="M33 320h148l-6 10H40Z" fill={rojo} />
      </g>
      <path className="d-gaviota" d="M120 62c12-14 24-12 30 2 8-14 20-14 32 0m36-20c8-10 18-8 22 2 6-10 14-10 24 0" fill="none" stroke={crema} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path className="d-onda" d="M226 336c12-9 26-9 38 0m36 14c12-9 26-9 38 0" fill="none" stroke={crema} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

function Cascada() {
  return (
    <>
      <path d="M20 356C10 220 40 96 120 60h166c74 40 104 160 94 296Z" fill={bosque} />
      <path d="M58 356c-6-110 20-200 80-236h30l-10 236Zm284 0c6-110-20-200-76-236h-30l8 236Z" fill="#7a4a2c" />
      <path d="M88 356c0-80 14-150 60-200l10 200Zm224 0c0-80-12-150-56-200l-12 200Z" fill={madera} />
      <path d="M152 92h98l14 244H140Z" fill={crema} />
      <path className="d-cae" d="M168 96v232m32-232v232m32-232v232" stroke={agua} strokeWidth="9" strokeLinecap="round" strokeDasharray="46 30" />
      <path d="M96 76c20-34 52-24 60 4 18-28 48-26 54 0 14-26 48-30 60 0 14-22 40-20 44 6-60 20-160 20-218-10Z" fill={hoja} />
      <ellipse cx="200" cy="350" rx="170" ry="34" fill={mar} /><ellipse cx="200" cy="348" rx="112" ry="20" fill={agua} />
      <g className="d-humo"><circle cx="150" cy="332" r="17" fill={crema} /><circle cx="184" cy="340" r="21" fill={crema} /><circle cx="222" cy="338" r="19" fill={crema} /><circle cx="254" cy="332" r="15" fill={crema} /></g>
      <path d="M28 366c-8-40 10-66 40-74 8 34-4 62-40 74Zm346 0c8-40-10-66-40-74-8 34 4 62 40 74Z" fill={hoja} />
    </>
  )
}

function Volcan() {
  return (
    <>
      <g className="d-humo"><circle cx="196" cy="86" r="24" fill={crema} /><circle cx="228" cy="60" r="31" fill={crema} /><circle cx="272" cy="46" r="21" fill={crema} /></g>
      <path d="M14 340C84 300 132 210 158 120c20 10 58 12 82 0 26 90 72 180 146 220Z" fill="#7a4a2c" />
      <path d="M240 120c26 90 72 180 146 220H248c10-70 8-150-8-220Z" fill={madera} />
      <path d="M158 120c20 10 58 12 82 0l14 42c-14 0-14 26-28 26s-10-20-24-20-10 38-26 38-12-32-32-34Z" fill="#ef8a35" />
      <path d="M160 116c10-10 68-10 78 0-10 12-68 12-78 0Z" fill={rojo} />
      <path d="M0 352c20-46 62-58 92-30 26-34 72-30 90 2 24-32 70-32 90 0 30-30 84-20 128 28Z" fill={bosque} />
      <ellipse cx="200" cy="358" rx="196" ry="24" fill={agua} />
      <path className="d-onda" d="M70 358c12-9 26-9 38 0m70 6c12-9 26-9 38 0m66-8c12-9 26-9 38 0" fill="none" stroke={crema} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

function Arcoiris() {
  return (
    <>
      {[[168, rojo], [146, '#ef8a35'], [124, sol], [102, hoja], [80, agua]].map(([r, c], i) => (
        <path className="d-arco" key={i} d={`M${200 - Number(r)} 300a${r} ${r} 0 0 1 ${Number(r) * 2} 0`} fill="none" stroke={String(c)} strokeWidth="23" pathLength="100" style={{ animationDelay: `${i * 90}ms` }} />
      ))}
      <path d="M0 366c20-70 70-90 110-52 40-40 130-40 172 0 44-36 100-10 118 52Z" fill={bosque} />
      {[62, 124, 282, 340].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 330 : 346}) scale(${i % 2 ? .9 : 1.12})`}>
          <path d="M-5 0h10v12h-10Z" fill={madera} /><path d="M0-78C26-50 34-20 26 4h-52C-34-20-26-50 0-78Z" fill={hoja} /><path d="M0-78C26-50 34-20 26 4H6C12-26 10-54 0-78Z" fill="#3d7e46" />
        </g>
      ))}
      <g className="d-nube"><path d="M20 316c2-26 32-34 50-16 16-26 56-16 58 12 26-2 32 30 8 34H34c-20 0-28-22-14-30Z" fill={crema} /></g>
      <g className="d-nube d-nube-2"><path d="M262 322c2-24 30-32 46-14 16-24 52-14 54 12 24-2 30 26 8 30h-94c-20 0-26-20-14-28Z" fill={crema} /></g>
    </>
  )
}

function Tabla() {
  return (
    <>
      <circle className="d-sol" cx="302" cy="96" r="46" fill={sol} />
      <path d="M0 372c70-34 330-34 400 0Z" fill="#e6cda3" />
      <g className="d-tabla" style={{ transformOrigin: '176px 356px' }}>
        <path d="M172 14c60 70 78 230 34 344h-60C100 244 114 84 172 14Z" fill={crema} />
        <path d="M172 14c18 21 32 50 42 84-28 14-58 14-86 2 10-34 26-64 44-86Z" fill={rojo} />
        <path d="M122 126c34 12 66 12 100 0l5 24c-36 13-74 13-110 0Z" fill={sol} />
        <path d="M172 30 176 354" stroke={ocre} strokeWidth="5" />
        <path d="M119 262c38 14 78 14 112 0l-7 34c-32 12-66 12-98 0Z" fill={agua} />
      </g>
      <path d="M388 366H196c40-20 44-62 74-92 34-34 92-30 108 8-24-14-50-4-48 18 2 18 22 26 48 22 18 8 26 26 10 44Z" fill={agua} />
      <path d="M270 274c34-34 92-30 108 8-24-14-50-4-48 18-14-10-14-26-6-36-20-2-38 0-54 10Z" fill={crema} />
      <path d="M226 352c30-8 38-40 58-58m-16 66c26-10 32-26 44-42" fill="none" stroke={crema} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

function Mono() {
  return (
    <>
      <path d="M20 96C130 62 270 118 384 74" fill="none" stroke={madera} strokeWidth="20" strokeLinecap="round" />
      <path d="M58 86c-18-24-10-52 10-64 16 20 14 48-10 64Zm268 2c-6-30 12-52 36-56 4 28-10 50-36 56Z" fill={hoja} />
      <path d="M318 98c30 10 40 26 56 22-4 20-34 24-56-22Z" fill={bosque} />
      <g className="d-columpia" style={{ transformOrigin: '176px 90px' }}>
        <path d="M172 88c-10 40-8 74 10 112" fill="none" stroke={tinta} strokeWidth="24" strokeLinecap="round" />
        <path className="d-cola" d="M232 296c60 30 110-4 88-46-14-26-50-14-42 10" fill="none" stroke={tinta} strokeWidth="15" strokeLinecap="round" style={{ transformOrigin: '232px 296px' }} />
        <path d="M178 316c-26 6-40 28-34 54m68-54c22 8 30 28 24 52" fill="none" stroke={tinta} strokeWidth="22" strokeLinecap="round" />
        <path d="M156 226c14-22 74-22 86 2 16 42 10 80-12 100-22 12-46 10-62-2-24-26-28-62-12-100Z" fill={tinta} />
        <path d="M172 226c14 16 40 16 54 0 10 20 6 34-26 36-34-2-38-16-28-36Z" fill={crema} />
        <circle cx="144" cy="180" r="17" fill={crema} /><circle cx="256" cy="180" r="17" fill={crema} />
        <path d="M200 116c38 0 58 26 56 60s-24 64-56 64-54-30-56-64 18-60 56-60Z" fill={crema} />
        <path d="M200 116c34 0 54 20 56 46-18 0-28-10-34-20-12 14-34 14-44 0-6 12-18 20-34 20 2-26 22-46 56-46Z" fill={tinta} />
        <path d="M200 162c22-14 42 4 38 30-4 28-20 40-38 40s-34-12-38-40c-4-26 16-44 38-30Z" fill="#e3a878" />
        <circle className="d-guino" cx="182" cy="184" r="8" fill={tinta} /><circle className="d-guino" cx="218" cy="184" r="8" fill={tinta} />
        <path d="M194 202h12l-6 6Z" fill={madera} /><path d="M184 214c10 10 22 10 32 0" fill="none" stroke={madera} strokeWidth="5" strokeLinecap="round" />
        <path d="M232 250c26-4 40-20 46-40" fill="none" stroke={tinta} strokeWidth="20" strokeLinecap="round" />
        <path d="M264 206c-6-28 8-52 34-64 4 6 2 10-4 14-12 14-12 30-8 48-6 10-16 10-22 2Z" fill={sol} />
      </g>
    </>
  )
}

function Palmera() {
  return (
    <>
      <circle className="d-sol" cx="110" cy="128" r="48" fill={sol} />
      <ellipse cx="200" cy="352" rx="194" ry="26" fill={agua} />
      <path d="M96 354c40-40 180-40 228 0Z" fill="#e6cda3" />
      <g className="d-palma" style={{ transformOrigin: '206px 340px' }}>
        <path d="M196 336c4-70 10-130 40-196l20 8c-26 62-32 122-32 188Z" fill="#a8622f" />
        {veces(6).map((i) => <path key={i} d={`M${200 + i * 5} ${312 - i * 28}l26 4`} stroke={madera} strokeWidth="5" />)}
        <path d="M246 146c-40-46-104-46-136-4 48-14 88-10 136 4Z" fill={bosque} />
        <path d="M246 146c-56-16-104 14-108 66 32-38 64-54 108-66Z" fill={hoja} />
        <path d="M246 146c-24-54-4-98 44-116-10 42-20 74-44 116Z" fill={hoja} />
        <path d="M246 146c-20-60-62-86-104-78 40 16 72 42 104 78Z" fill={hoja} />
        <path d="M246 146c30-54 86-62 124-28-46-2-82 8-124 28Z" fill={bosque} />
        <path d="M246 146c52-22 106 2 116 52-36-32-70-46-116-52Z" fill={hoja} />
        <path d="M246 146c34 22 50 60 34 100-6-40-16-68-34-100Z" fill={bosque} />
        <circle cx="236" cy="156" r="13" fill={madera} /><circle cx="258" cy="158" r="13" fill="#8a4c2c" /><circle cx="247" cy="170" r="13" fill={tinta} />
      </g>
      <path className="d-onda" d="M42 352c12-9 26-9 38 0m244 4c12-9 26-9 38 0" fill="none" stroke={crema} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

function Velero() {
  return (
    <g className="d-mece" style={{ transformOrigin: '200px 380px' }}>
      <path d="M204 40v270" stroke={madera} strokeWidth="13" strokeLinecap="round" />
      <path d="M190 54v226H56c26-92 74-168 134-226Z" fill={crema} /><path d="M220 82v198h108c-16-80-52-146-108-198Z" fill={rojo} />
      <path d="M84 214h106v32H70Z" fill={sol} />
      <path d="M36 300h330c-20 54-56 80-100 80H140c-50 0-86-26-104-80Z" fill={crema} /><path d="M46 324h310l-12 22H58Z" fill={rojo} />
    </g>
  )
}

const dibujos: Record<string, () => ReactNode> = {
  'costa-rica-2026': Tucan,
  'roma-2026': Coliseo,
  'italia-2025': Gondola,
  'sri-lanka-2025': Tren,
  'filipinas-2024': Bangka,
  'marrakech-desierto': Camello,
  malaga: Espeto,
  sevilla: Abanico,
  'asturias-luarca': Horreo,
  calpe: Penon,
  'calpe-barco': Velero,
  'alajuela-bajos-del-toro': Cascada,
  'la-fortuna-arenal': Volcan,
  monteverde: Arcoiris,
  'santa-teresa': Tabla,
  'manuel-antonio': Mono,
  'puerto-viejo': Palmera,
}

export function Dibujo({ slug, className = '' }: { slug: string; className?: string }) {
  const Trazo = dibujos[slug]
  if (!Trazo) return null
  return (
    <svg className={`dibujo dibujo-${slug} ${className}`} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <Trazo />
    </svg>
  )
}
