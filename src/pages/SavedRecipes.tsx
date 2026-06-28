import { useAuth } from '@/contexts/AuthContext'
import { Navigate, Link } from 'react-router-dom'
import { Bookmark, Clock, ChefHat } from 'lucide-react'

export default function SavedRecipesPage() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/auth/sign-in" state={{ from: '/saved-recipes' }} replace />

  return (
    <div className="min-h-screen bg-gray-950 py-12 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <Bookmark className="w-6 h-6 text-saffron-400" />
            <h1 className="text-3xl font-bold text-white">Saved Recipes</h1>
          </div>
          <p className="text-gray-400">Your bookmarked recipes, ready when you are.</p>
        </div>

        {/* Empty State */}
        <div className="flex flex-col items-center justify-center py-24 text-center space-y-5">
          <div className="w-20 h-20 rounded-full bg-saffron-500/10 flex items-center justify-center">
            <Bookmark className="w-10 h-10 text-saffron-400/60" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white mb-2">No saved recipes yet</h2>
            <p className="text-gray-400 text-sm max-w-sm">
              Browse recipes and tap the bookmark icon to save them here for quick access later.
            </p>
          </div>
          <Link
            to="/recipes"
            className="flex items-center gap-2 px-6 py-3 bg-saffron-500 hover:bg-saffron-600 text-white font-medium rounded-xl transition"
          >
            <ChefHat className="w-4 h-4" />
            Browse Recipes
          </Link>
        </div>

        {/* Coming Soon Note */}
        <div className="mt-4 p-4 bg-gray-900 rounded-xl border border-gray-800 flex items-start gap-3">
          <Clock className="w-5 h-5 text-saffron-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-white">Saving feature coming soon</p>
            <p className="text-xs text-gray-400 mt-0.5">
              We're building the ability to save and organise recipes into collections. Stay tuned!
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
