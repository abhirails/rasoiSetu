import { SEO } from '@/components/ui/SEO'

export default function RecipesPage() {
  return (
    <>
      <SEO
        title="All Indian Recipes"
        description="Browse our complete collection of 5,000+ authentic Indian recipes."
      />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-white mb-4">
          All Recipes
        </h1>
        <p className="text-gray-500 dark:text-gray-400">Full recipes listing — coming soon.</p>
      </div>
    </>
  )
}
