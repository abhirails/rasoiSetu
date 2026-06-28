import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Sparkles, TrendingUp } from 'lucide-react'
import { cn } from '@/utils/cn'

const TRENDING = ['Butter Chicken', 'Masala Dosa', 'Biryani', 'Chole Bhature', 'Dal Makhani']

export function Hero() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950">

      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-saffron-200/40 dark:bg-saffron-900/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 bg-spice-200/30 dark:bg-spice-900/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-turmeric-100/20 dark:bg-turmeric-900/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="max-w-3xl mx-auto text-center">

          {/* Tag line */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-saffron-200 dark:border-saffron-800 rounded-full px-4 py-1.5 mb-6"
          >
            <Sparkles className="w-4 h-4 text-saffron-500" />
            <span className="text-sm font-medium text-saffron-700 dark:text-saffron-300">
              5,000+ Authentic Indian Recipes
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-4"
          >
            Cook Like Your{' '}
            <span className="text-saffron-500 relative">
              Nani
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 8" fill="none">
                <path d="M0 6 Q50 0 100 6 Q150 12 200 6" stroke="#ff7f0f" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              </svg>
            </span>{' '}
            Would
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed"
          >
            Connecting every kitchen with authentic Indian recipes —
            from quick weekday dals to elaborate festive spreads.
          </motion.p>

          {/* Search bar */}
          <motion.form
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            onSubmit={handleSearch}
            className="relative max-w-xl mx-auto mb-6"
          >
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search recipes, ingredients, dishes…"
                className={cn(
                  'w-full pl-12 pr-32 py-4 rounded-2xl text-base',
                  'bg-white dark:bg-gray-900',
                  'border border-gray-200 dark:border-gray-700',
                  'text-gray-900 dark:text-white placeholder-gray-400',
                  'shadow-lg focus:outline-none focus:ring-2 focus:ring-saffron-400',
                  'transition-shadow'
                )}
              />
              <button
                type="submit"
                className="absolute right-2 px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white font-medium rounded-xl text-sm transition-colors"
              >
                Search
              </button>
            </div>
          </motion.form>

          {/* Trending */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            <span className="flex items-center gap-1 text-sm text-gray-400 dark:text-gray-500">
              <TrendingUp className="w-3.5 h-3.5" /> Trending:
            </span>
            {TRENDING.map(term => (
              <button
                key={term}
                onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
                className="text-sm text-saffron-600 dark:text-saffron-400 hover:text-saffron-700 dark:hover:text-saffron-300 hover:underline transition-colors"
              >
                {term}
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path
            d="M0 40 L0 20 Q360 0 720 20 Q1080 40 1440 20 L1440 40 Z"
            className="fill-white dark:fill-gray-950"
          />
        </svg>
      </div>
    </section>
  )
}
