import { Link } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { Button } from '@/components/ui/Button'
import { Home, Search } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <>
      <SEO title="Page Not Found" description="" noIndex />
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
        <p className="text-8xl mb-6">🍽️</p>
        <h1 className="font-display text-5xl font-bold text-gray-900 dark:text-white mb-3">
          404
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-2">Looks like this page went missing!</p>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm">
          The recipe or page you're looking for doesn't exist. Let's get you back to cooking.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/">
            <Button variant="primary" size="lg" leftIcon={<Home className="w-4 h-4" />}>
              Back Home
            </Button>
          </Link>
          <Link to="/search">
            <Button variant="outline" size="lg" leftIcon={<Search className="w-4 h-4" />}>
              Search Recipes
            </Button>
          </Link>
        </div>
      </div>
    </>
  )
}
