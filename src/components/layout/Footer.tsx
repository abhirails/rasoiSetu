import { Link } from 'react-router-dom'
import { Instagram, Youtube, Facebook, Twitter, Mail } from 'lucide-react'

const FOOTER_LINKS = {
  Recipes: [
    { label: 'Vegetarian',   href: '/vegetarian' },
    { label: 'Non-Veg',      href: '/non-vegetarian' },
    { label: 'Breakfast',    href: '/breakfast' },
    { label: 'Lunch',        href: '/lunch' },
    { label: 'Dinner',       href: '/dinner' },
    { label: 'Street Food',  href: '/street-food' },
    { label: 'Desserts',     href: '/desserts' },
  ],
  Collections: [
    { label: 'Festival Recipes', href: '/festival-recipes' },
    { label: 'Healthy Recipes',  href: '/healthy' },
    { label: 'Quick Recipes',    href: '/quick-recipes' },
    { label: 'Kids Recipes',     href: '/kids-recipes' },
    { label: 'Regional Cuisine', href: '/regional' },
    { label: 'Seasonal',         href: '/seasonal-recipes' },
  ],
  Company: [
    { label: 'About',   href: '/about' },
    { label: 'Blog',    href: '/blog' },
    { label: 'Contact', href: '/contact' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms',   href: '/terms' },
  ],
}

const SOCIAL = [
  { icon: Instagram, href: 'https://instagram.com/rasoiSetu', label: 'Instagram' },
  { icon: Youtube,   href: 'https://youtube.com/@rasoiSetu',  label: 'YouTube' },
  { icon: Facebook,  href: 'https://facebook.com/rasoiSetu', label: 'Facebook' },
  { icon: Twitter,   href: 'https://twitter.com/rasoiSetu',  label: 'Twitter' },
]

export function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <span className="text-3xl">🍛</span>
              <span className="font-display font-bold text-2xl text-white">
                Rasoi<span className="text-saffron-400">Setu</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-6 max-w-xs">
              Connecting every kitchen with authentic Indian recipes. From quick weekday meals
              to elaborate festive spreads — cooking made joyful.
            </p>
            {/* Social */}
            <div className="flex gap-3">
              {SOCIAL.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2 rounded-xl bg-gray-800 text-gray-400 hover:bg-saffron-500 hover:text-white transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-white font-semibold text-sm mb-4">{group}</h3>
              <ul className="space-y-2">
                {links.map(link => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm hover:text-saffron-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="max-w-md">
            <h3 className="text-white font-semibold mb-2">Weekly Recipe Newsletter</h3>
            <p className="text-sm mb-4">Get 5 new recipes every Sunday, straight to your inbox.</p>
            <form className="flex gap-2" onSubmit={e => e.preventDefault()}>
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white text-sm font-medium rounded-xl transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p>© {new Date().getFullYear()} RasoiSetu. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <span className="text-red-500">❤️</span> for Indian home cooks
          </p>
        </div>
      </div>
    </footer>
  )
}
