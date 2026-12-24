'use client'

import { motion, useReducedMotion } from 'motion/react'
import { AnimatedNumber } from '@/components/animated-number'
import { cuentas, vuelos } from '@/src/data/albania'

/* Los dos vuelos como tarjetas de embarque: el avión cruza de una ciudad a otra al llegar a la pantalla. */
export function Billetes() {
  const quieto = useReducedMotion()
  return (
    <div className="billetes">
      {vuelos.map((v, i) => (
        <motion.article
          className="billete"
          key={v.sentido}
          initial={quieto ? false : { y: 60, rotate: i ? 5 : -5 }}
          whileInView={{ y: 0, rotate: i ? 0.8 : -0.8 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', duration: 0.9, bounce: 0.4, delay: i * 0.12 }}
        >
          <header><h3>{v.sentido}</h3><span>{v.fecha}</span></header>
          <div className="billete-ruta">
            <p><b>{v.de}</b><span>{v.desde}</span><strong>{v.sale}</strong></p>
            <div className="billete-cielo" aria-hidden="true">
              <svg viewBox="0 0 200 70" preserveAspectRatio="none"><path d="M4 62Q100-34 196 62" /></svg>
              <motion.img
                src="/album/avion.webp"
                alt=""
                width={813}
                height={332}
                loading="lazy"
                initial={quieto ? false : { left: '4%', top: '88%', rotate: -14 }}
                whileInView={{ left: quieto ? '50%' : ['4%', '27%', '50%', '73%', '96%'], top: quieto ? '20%' : ['88%', '37%', '20%', '37%', '88%'], rotate: quieto ? 10 : [-14, 0, 12, 24, 36] }}
                viewport={{ once: true, amount: 1 }}
                transition={{ duration: 2.6, ease: 'easeInOut', delay: 0.4 + i * 0.25 }}
              />
            </div>
            <p><b>{v.a}</b><span>{v.hasta}</span><strong>{v.llega}</strong></p>
          </div>
          <footer><span>Directo, con Ryanair · 3 h 15 min</span><strong>{v.precio} €</strong></footer>
        </motion.article>
      ))}
    </div>
  )
}

export function CuentaTotal() {
  return (
    <div className="cuenta">
      <p><span>Dos vuelos directos</span><strong>{cuentas.ida + cuentas.vuelta} €</strong></p>
      <p><span>Siete noches en Ksamil, en habitación para dos</span><strong>{cuentas.dormir} €</strong></p>
      <p className="cuenta-total"><span>Por persona</span><b><AnimatedNumber value={String(cuentas.total)} /> €</b></p>
    </div>
  )
}
