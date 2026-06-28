import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { RecipeCard } from '@/components/recipe/RecipeCard'
import { RecipeCardSkeleton } from '@/components/ui/Skeleton'
import { getFeaturedRecipes } from '@/services/recipes'

interface FeaturedRecipesProps {
  title: string
  subtitle?: string
  viewAllHref?: string
  limit?: number
  queryKey: string
  fetcher?: () => Promise<any[]>
}

export function RecipeSection({
  title,
  subtitle,
  viewAllHref,
  limit = 6,
  queryKey,
  fetcher,
}: FeaturedRecipesProps) {
  const { data: recipes = [], isLoading } = useQuery({
    queryKey: [queryKey],
    queryFn: fetcher ?? (() => getFeaturedRecipes(limit)),
    staleTime: 1000 * 60 * 10,
  })

  return (
    <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{subtitle}</p>
          )}
        </div>
        {viewAllHref && (
          <Link
            to={viewAllHref}
            className="flex items-center gap-1.5 text-sm font-medium text-saffron-600 dark:text-saffron-400 hover:text-saffron-700 dark:hover:text-saffron-300 transition-colors flex-shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading
          ? Array.from({ length: limit }).map((_, i) => <RecipeCardSkeleton key={i} />)
          : recipes.map((recipe, i) => (
              <RecipeCard key={recipe.id} recipe={recipe} priority={i < 3} />
            ))}
      </div>
    </section>
  )
}
