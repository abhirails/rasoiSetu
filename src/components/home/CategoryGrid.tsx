import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { CATEGORIES } from '@/utils/constants'
import { cn } from '@/utils/cn'

const COLOR_MAP: Record<string, { bg: string; hover: string; text: string }> = {
  saffron:  { bg: 'bg-saffron-50 dark:bg-saffron-900/20',   hover: 'hover:bg-saffron-100 dark:hover:bg-saffron-900/30',   text: 'text-saffron-700 dark:text-saffron-300' },
  spice:    { bg: 'bg-spice-50 dark:bg-spice-900/20',       hover: 'hover:bg-spice-100 dark:hover:bg-spice-900/30',       text: 'text-spice-700 dark:text-spice-300' },
  turmeric: { bg: 'bg-turmeric-50 dark:bg-turmeric-900/20', hover: 'hover:bg-turmeric-100 dark:hover:bg-turmeric-900/30', text: 'text-turmeric-700 dark:text-turmeric-300' },
  leaf:     { bg: 'bg-leaf-50 dark:bg-leaf-900/20',         hover: 'hover:bg-leaf-100 dark:hover:bg-leaf-900/30',         text: 'text-leaf-700 dark:text-leaf-300' },
}

export function CategoryGrid() {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '50px' })

  return (
    <section ref={ref} className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-white mb-2">
          What Are You Craving?
        </h2>
        <p className="text-gray-500 dark:text-gray-400">Browse recipes by category</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {CATEGORIES.map((cat, i) => {
          const colors = COLOR_MAP[cat.color]
          return (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <Link
                to={`/${cat.slug}`}
                className={cn(
                  'flex flex-col items-center gap-2.5 p-4 rounded-2xl',
                  'transition-all duration-200 group',
                  colors.bg,
                  colors.hover,
                  'border border-transparent hover:border-current/10'
                )}
              >
                <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
                  {cat.emoji}
                </span>
                <span className={cn('text-xs font-medium text-center leading-tight', colors.text)}>
                  {cat.label}
                </span>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
