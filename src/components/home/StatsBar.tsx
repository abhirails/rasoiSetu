import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useEffect, useRef, useState } from 'react'

const STATS = [
  { value: 5000, suffix: '+', label: 'Recipes' },
  { value: 25,   suffix: '+', label: 'Cuisines' },
  { value: 100,  suffix: 'K+', label: 'Home Cooks' },
  { value: 4.8,  suffix: '★',  label: 'Average Rating', decimals: 1 },
]

function useCountUp(target: number, inView: boolean, decimals = 0) {
  const [value, setValue] = useState(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!inView) return
    const start = Date.now()
    const duration = 1800

    function tick() {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(parseFloat((eased * target).toFixed(decimals)))
      if (progress < 1) rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [inView, target, decimals])

  return value
}

function StatItem({ value, suffix, label, decimals = 0, delay }: {
  value: number; suffix: string; label: string; decimals?: number; delay: number
}) {
  const { ref, inView } = useInView({ triggerOnce: true })
  const count = useCountUp(value, inView, decimals)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.5 }}
      className="text-center"
    >
      <p className="font-display text-3xl sm:text-4xl font-bold text-saffron-500">
        {decimals > 0 ? count.toFixed(decimals) : Math.floor(count).toLocaleString('en-IN')}
        {suffix}
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
    </motion.div>
  )
}

export function StatsBar() {
  return (
    <section className="py-12 border-y border-gray-100 dark:border-gray-800">
      <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-8">
        {STATS.map((stat, i) => (
          <StatItem key={stat.label} {...stat} delay={i * 0.1} />
        ))}
      </div>
    </section>
  )
}
