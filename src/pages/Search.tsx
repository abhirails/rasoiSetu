import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { SEO } from '@/components/ui/SEO'
import { RecipeCard } from '@/components/recipe/RecipeCard'
import { RecipeCardSkeleton } from '@/components/ui/Skeleton'
import { searchRecipes } from '@/services/recipes'
import { Search } from 'lucide-react'

export default function SearchPage() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''

  const { data, isLoading } = useQuery({
    queryKey: ['search', query],
    queryFn: () => searchRecipes({ query, limit: 12 }),
    enabled: !!query,
  })

  return (
    <>
      <SEO
        title={query ? `Search: "${query}"` : 'Search Recipes'}
        description={`Search results for ${query} – Indian recipes`}
        noIndex
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <Search className="w-7 h-7 text-saffron-500" />
            {query ? `Results for "${query}"` : 'Search Recipes'}
          </h1>
          {data && (
            <p className="text-gray-500 dark:text-gray-400">
              Found {data.count} recipe{data.count !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {!query && (
          <p className="text-center text-gray-500 dark:text-gray-400 py-16">
            Enter a search term to find recipes.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <RecipeCardSkeleton key={i} />)
            : data?.data.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
        </div>

        {data?.data.length === 0 && (
          <div className="text-center py-24">
            <p className="text-5xl mb-4">🍽️</p>
            <p className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
              No recipes found
            </p>
            <p className="text-gray-500 dark:text-gray-400">
              Try different keywords or browse our categories.
            </p>
          </div>
        )}
      </div>
    </>
  )
}
