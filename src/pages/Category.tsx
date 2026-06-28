import { useParams, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { SEO } from '@/components/ui/SEO'
import { RecipeCard } from '@/components/recipe/RecipeCard'
import { RecipeCardSkeleton } from '@/components/ui/Skeleton'
import { getRecipesByCategory } from '@/services/recipes'
import { CATEGORIES } from '@/utils/constants'

export default function CategoryPage() {
  const { category } = useParams<{ category?: string }>()
  const { pathname } = useLocation()

  // Derive slug from either :category param or pathname
  const slug = category ?? pathname.replace('/', '')

  const categoryInfo = CATEGORIES.find(c => c.slug === slug)

  const { data, isLoading } = useQuery({
    queryKey: ['category', slug],
    queryFn: () => getRecipesByCategory(slug),
  })

  const title = categoryInfo?.label ?? slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

  return (
    <>
      <SEO
        title={`${title} Recipes`}
        description={`Browse authentic Indian ${title.toLowerCase()} recipes with step-by-step instructions.`}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 flex items-center gap-3">
          {categoryInfo?.emoji && (
            <span className="text-4xl">{categoryInfo.emoji}</span>
          )}
          <div>
            <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white">
              {title} Recipes
            </h1>
            {data && (
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                {data.count} recipes
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <RecipeCardSkeleton key={i} />)
            : data?.data.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
        </div>
      </div>
    </>
  )
}
