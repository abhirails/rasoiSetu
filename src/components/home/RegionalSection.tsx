import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { ArrowRight } from 'lucide-react'
import { REGIONAL_CUISINES } from '@/utils/constants'
import { cn } from '@/utils/cn'

export function RegionalSection() {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '50px' })

  return (
    <section ref={ref} className="py-16 bg-gray-50 dark:bg-gray-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              Explore Regional Cuisines
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
              From Kashmir to Kerala — every state, every flavour
            </p>
          </div>
          <Link
            to="/regional"
            className="flex items-center gap-1.5 text-sm font-medium text-saffron-600 dark:text-saffron-400 hover:text-saffron-700 flex-shrink-0"
          >
            All Regions <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {REGIONAL_CUISINES.map((cuisine, i) => (
            <motion.div
              key={cuisine.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <Link
                to={`/regional/${cuisine.slug}`}
                className="group block relative overflow-hidden rounded-2xl aspect-square"
              >
                {/* Image / placeholder */}
                <div
                  className={cn(
                    'absolute inset-0 bg-gradient-to-br',
                    'from-saffron-200 to-spice-300 dark:from-gray-700 dark:to-gray-800'
                  )}
                >
                  <img
                    src={cuisine.image}
                    alt={`${cuisine.label} cuisine`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                </div>

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Label */}
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-white font-semibold text-sm">{cuisine.label}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
