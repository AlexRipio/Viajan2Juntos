'use client'

import { motion, useMotionValue, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Avion } from './album/planeta'

function StoryLine({
  children,
  progress,
  range,
  lead = false,
  ultima = false,
}: {
  children: string
  progress: MotionValue<number>
  range: [number, number, number]
  lead?: boolean
  ultima?: boolean
}) {
  const opacity = useTransform(progress, range, lead ? [1, 1, 0.22] : [0.22, 1, ultima ? 1 : 0.22])
  const y = useTransform(progress, range, lead ? [0, 0, -65] : [90, 0, ultima ? 0 : -65])
  const scale = useTransform(progress, range, lead ? [1, 1, 0.96] : [0.92, 1, ultima ? 1 : 0.96])

  return <motion.span style={{ opacity, y, scale }}>{children}</motion.span>
}

export function ScrollStory() {
  const ref = useRef<HTMLElement>(null)
  const scrollYProgress = useMotionValue(0)
  const ringRotate = useTransform(scrollYProgress, [0, 1], [-40, 320])
  const fondo = useTransform(scrollYProgress, [0, 0.28, 0.42, 0.62, 0.76], ['#b04427', '#b04427', '#4a2f7d', '#4a2f7d', '#14605e'])
  const ringScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.75, 1.12, 0.85])

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const element = ref.current
      if (!element) return
      const start = element.offsetTop
      const distance = Math.max(element.offsetHeight - window.innerHeight, 1)
      const progress = Math.min(Math.max((window.scrollY - start) / distance, 0), 1)
      scrollYProgress.set(progress)
    }
    const requestUpdate = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    return () => {
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [scrollYProgress])

  return (
    <section className="scroll-story" ref={ref} aria-label="Nuestra forma de viajar">
      <motion.div className="scroll-story-sticky" style={{ backgroundColor: fondo }}>
        <motion.div className="scroll-story-ring" style={{ rotate: ringRotate, scale: ringScale }}>
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" /></svg>
          <Avion />
        </motion.div>
        <div className="scroll-story-kicker">Nuestra forma de guardar el mundo</div>
        <h2>
          <StoryLine progress={scrollYProgress} range={[0, 0.16, 0.38]} lead>Viajamos.</StoryLine>
          <StoryLine progress={scrollYProgress} range={[0.26, 0.48, 0.68]}>Nos perdemos.</StoryLine>
          <StoryLine progress={scrollYProgress} range={[0.56, 0.78, 1]} ultima>Lo recordamos juntos.</StoryLine>
        </h2>
        <div className="scroll-story-index"><span>01</span><i /><span>03</span></div>
      </motion.div>
    </section>
  )
}
