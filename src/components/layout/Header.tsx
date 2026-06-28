import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Menu, X, ChevronDown, Sun, Moon,
  BookmarkIcon, User, LogOut, Settings, Heart, LayoutDashboard,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { NAV_LINKS } from '@/utils/constants'

export function Header() {
  const [isScrolled, setIsScrolled]         = useState(false)
  const [isMobileOpen, setIsMobileOpen]     = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [searchQuery, setSearchQuery]       = useState('')
  const [isSearchOpen, setIsSearchOpen]     = useState(false)

  const { user, profile, signOut } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handler = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => {
    setIsMobileOpen(false)
    setActiveDropdown(null)
  }, [navigate])

  useEffect(() => {
    if (isSearchOpen) searchRef.current?.focus()
  }, [isSearchOpen])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  function toggleTheme() {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled
            ? 'bg-white/95 dark:bg-gray-950/95 backdrop-blur-md shadow-nav'
            : 'bg-white dark:bg-gray-950'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 gap-4">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <span className="text-2xl">🍛</span>
              <span className="font-display font-bold text-xl text-gray-900 dark:text-white">
                Rasoi<span className="text-saffron-500">Setu</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1 ml-6 flex-1">
              {NAV_LINKS.map(item => (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => 'children' in item && setActiveDropdown(item.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  {'children' in item ? (
                    <button
                      className={cn(
                        'flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                        'text-gray-600 hover:text-gray-900 hover:bg-gray-100',
                        'dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800',
                        activeDropdown === item.label && 'text-saffron-600 dark:text-saffron-400'
                      )}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          'w-3.5 h-3.5 transition-transform duration-200',
                          activeDropdown === item.label && 'rotate-180'
                        )}
                      />
                    </button>
                  ) : (
                    <NavLink
                      to={item.href}
                      className={({ isActive }) =>
                        cn(
                          'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                          isActive
                            ? 'text-saffron-600 bg-saffron-50 dark:text-saffron-400 dark:bg-saffron-900/20'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  )}

                  {/* Dropdown */}
                  <AnimatePresence>
                    {'children' in item && activeDropdown === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className={cn(
                          'absolute top-full left-0 mt-1 py-2 w-52',
                          'bg-white dark:bg-gray-900 rounded-2xl shadow-card-hover',
                          'border border-gray-100 dark:border-gray-800'
                        )}
                      >
                        <Link
                          to={item.href}
                          className={cn(
                            'block px-4 py-2 text-sm font-medium text-saffron-600 dark:text-saffron-400',
                            'hover:bg-saffron-50 dark:hover:bg-saffron-900/20 transition-colors',
                            'border-b border-gray-100 dark:border-gray-800 mb-1'
                          )}
                        >
                          All {item.label}
                        </Link>
                        {(item.children as ReadonlyArray<{ label: string; href: string }>).map(child => (
                          <Link
                            key={child.href}
                            to={child.href}
                            className={cn(
                              'block px-4 py-2 text-sm text-gray-700 dark:text-gray-300',
                              'hover:bg-saffron-50 hover:text-saffron-700',
                              'dark:hover:bg-saffron-900/20 dark:hover:text-saffron-400',
                              'transition-colors'
                            )}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() => setIsSearchOpen(true)}
                className={cn(
                  'p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100',
                  'dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors'
                )}
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                onClick={toggleTheme}
                className={cn(
                  'p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100',
                  'dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors'
                )}
                aria-label="Toggle theme"
              >
                {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {user ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.full_name ?? 'User'}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-saffron-100 dark:bg-saffron-900/30 flex items-center justify-center">
                        <User className="w-4 h-4 text-saffron-600" />
                      </div>
                    )}
                  </button>

                  <div className={cn(
                    'absolute right-0 top-full mt-2 w-52 py-2',
                    'bg-white dark:bg-gray-900 rounded-2xl shadow-card-hover',
                    'border border-gray-100 dark:border-gray-800',
                    'opacity-0 invisible group-hover:opacity-100 group-hover:visible',
                    'transition-all duration-200'
                  )}>
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 mb-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {profile?.full_name ?? user.email}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/saved-recipes"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <Heart className="w-4 h-4" /> Saved Recipes
                    </Link>
                    <Link
                      to="/meal-planner"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <BookmarkIcon className="w-4 h-4" /> Meal Planner
                    </Link>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </Link>
                    {profile?.is_admin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-saffron-600 dark:text-saffron-400 hover:bg-saffron-50 dark:hover:bg-saffron-900/20"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Panel
                      </Link>
                    )}
                    <div className="my-1 border-t border-gray-100 dark:border-gray-800" />
                    <button
                      onClick={signOut}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/auth/sign-in')}
                  className="hidden sm:inline-flex"
                >
                  Sign In
                </Button>
              )}

              <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className={cn(
                  'lg:hidden p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100',
                  'dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors'
                )}
                aria-label="Menu"
              >
                {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_LINKS.map(item => (
                  <div key={item.label}>
                    {'children' in item ? (
                      <>
                        <button
                          onClick={() =>
                            setActiveDropdown(activeDropdown === item.label ? null : item.label)
                          }
                          className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          {item.label}
                          <ChevronDown
                            className={cn(
                              'w-4 h-4 transition-transform',
                              activeDropdown === item.label && 'rotate-180'
                            )}
                          />
                        </button>
                        <AnimatePresence>
                          {activeDropdown === item.label && (
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: 'auto' }}
                              exit={{ height: 0 }}
                              className="overflow-hidden pl-4 mt-1 space-y-1"
                            >
                              <Link
                                to={item.href}
                                onClick={() => setIsMobileOpen(false)}
                                className="block px-3 py-2 rounded-xl text-sm font-medium text-saffron-600 dark:text-saffron-400 hover:bg-saffron-50 dark:hover:bg-saffron-900/20"
                              >
                                All {item.label}
                              </Link>
                              {(item.children as ReadonlyArray<{ label: string; href: string }>).map(child => (
                                <Link
                                  key={child.href}
                                  to={child.href}
                                  onClick={() => setIsMobileOpen(false)}
                                  className="block px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-saffron-50 hover:text-saffron-700 dark:hover:bg-saffron-900/20 dark:hover:text-saffron-400"
                                >
                                  {child.label}
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <NavLink
                        to={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'block px-3 py-2.5 rounded-xl text-sm font-medium',
                            isActive
                              ? 'text-saffron-600 bg-saffron-50 dark:text-saffron-400 dark:bg-saffron-900/20'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                          )
                        }
                      >
                        {item.label}
                      </NavLink>
                    )}
                  </div>
                ))}
                {!user && (
                  <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => { navigate('/auth/sign-in'); setIsMobileOpen(false) }}
                      className="w-full"
                    >
                      Sign In
                    </Button>
                  </div>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Search overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="bg-white dark:bg-gray-950 pt-20 px-4"
              onClick={e => e.stopPropagation()}
            >
              <div className="max-w-2xl mx-auto py-6">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search recipes, ingredients, cuisines..."
                    className={cn(
                      'w-full pl-12 pr-12 py-4 rounded-2xl text-lg',
                      'bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700',
                      'text-gray-900 dark:text-white placeholder-gray-400',
                      'focus:outline-none focus:ring-2 focus:ring-saffron-400'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </form>
                <p className="text-xs text-gray-400 mt-3 text-center">Press Enter to search</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-16" />
    </>
  )
}
