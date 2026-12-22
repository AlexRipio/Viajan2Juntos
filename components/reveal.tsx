'use client'

import { motion } from 'motion/react'
import type { ReactNode } from 'react'

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      className={`v2-reveal ${className}`}
      initial={{ opacity: 0, y: 46, rotate: -1.4, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16, margin: '0px 0px -8% 0px' }}
      transition={{ type: 'spring', duration: 0.8, bounce: 0.38, delay, opacity: { duration: 0.25, delay } }}
    >
      {children}
    </motion.div>
  )
}

export function KineticWords({
  children,
  className = '',
}: {
  children: string
  className?: string
}) {
  const words = children.split(' ')

  return (
    <motion.span
      className={`kinetic-words ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.55 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.055 } },
      }}
    >
      <span className="solo-lectores">{children}</span>
      {words.map((word, index) => (
        <motion.span
          aria-hidden="true"
          className="kinetic-word"
          key={`${word}-${index}`}
          variants={{
            hidden: { opacity: 0, y: -34, rotate: index % 2 ? 9 : -9 },
            visible: {
              opacity: 1,
              y: 0,
              rotate: 0,
              transition: { type: 'spring', duration: 0.6, bounce: 0.5 },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  )
}
