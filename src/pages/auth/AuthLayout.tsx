import { Link, Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'

const FOOD_QUOTES = [
  { text: 'Food is the ingredient that binds us together.', author: 'Indian Proverb' },
  { text: 'The secret ingredient is always love — and a pinch of masala.', author: 'Dadi ki Rasoi' },
  { text: 'A recipe has no soul. You, as the cook, must bring soul to the recipe.', author: 'Thomas Keller' },
]
const quote = FOOD_QUOTES[Math.floor(Math.random() * FOOD_QUOTES.length)]

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex bg-gray-950">
      {/* Left panel — visible on lg+ */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-1/2 relative overflow-hidden flex-col">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1200&q=80)',
          }}
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950/90 via-gray-900/70 to-saffron-900/40" />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full p-12">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group w-fit">
            <span className="text-3xl">🍛</span>
            <span className="font-bold text-2xl text-white">
              Rasoi<span className="text-saffron-400">Setu</span>
            </span>
          </Link>

          {/* Middle badge */}
          <div className="flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-saffron-500/20 border border-saffron-500/30 rounded-full text-saffron-300 text-sm font-medium mb-6">
                <span className="w-2 h-2 rounded-full bg-saffron-400 animate-pulse" />
                5,000+ Authentic Indian Recipes
              </div>
              <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-4">
                Every kitchen<br />
                tells a <span className="text-saffron-400">story</span>.
              </h2>
              <p className="text-gray-300 text-lg leading-relaxed max-w-sm">
                Discover, cook, and share recipes from every corner of India — from Amritsari kulcha to Kerala fish curry.
              </p>
            </motion.div>
          </div>

          {/* Quote */}
          <motion.blockquote
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="border-l-2 border-saffron-400 pl-4"
          >
            <p className="text-gray-300 text-sm italic">"{quote.text}"</p>
            <footer className="text-gray-500 text-xs mt-1">— {quote.author}</footer>
          </motion.blockquote>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2 p-6 border-b border-gray-800">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🍛</span>
            <span className="font-bold text-xl text-white">
              Rasoi<span className="text-saffron-400">Setu</span>
            </span>
          </Link>
        </div>

        {/* Scrollable form area */}
        <div className="flex-1 flex items-center justify-center px-6 py-12 overflow-auto">
          <div className="w-full max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 text-center text-xs text-gray-600 border-t border-gray-800">
          © {new Date().getFullYear()} RasoiSetu ·{' '}
          <Link to="/privacy" className="hover:text-gray-400 transition">Privacy</Link>
          {' · '}
          <Link to="/terms" className="hover:text-gray-400 transition">Terms</Link>
        </div>
      </div>
    </div>
  )
}
