import { useAuth } from '@/contexts/AuthContext'
import { Navigate, Link } from 'react-router-dom'
import { CalendarDays, Clock, ChefHat, Utensils } from 'lucide-react'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const MEALS = ['Breakfast', 'Lunch', 'Dinner']

export default function MealPlannerPage() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/auth/sign-in" state={{ from: '/meal-planner' }} replace />

  return (
    <div className="min-h-screen bg-gray-950 py-12 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-10 flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <CalendarDays className="w-6 h-6 text-saffron-400" />
              <h1 className="text-3xl font-bold text-white">Meal Planner</h1>
            </div>
            <p className="text-gray-400">Plan your weekly meals and stay organised.</p>
          </div>
          <Link
            to="/recipes"
            className="flex items-center gap-2 px-4 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white text-sm font-medium rounded-xl transition"
          >
            <ChefHat className="w-4 h-4" />
            Browse Recipes
          </Link>
        </div>

        {/* Weekly Grid Preview */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider pb-3 pr-4 w-28">Meal</th>
                {DAYS.map(d => (
                  <th key={d} className="text-center text-xs font-medium text-gray-500 uppercase tracking-wider pb-3 px-2 min-w-[120px]">
                    {d.slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="space-y-2">
              {MEALS.map(meal => (
                <tr key={meal}>
                  <td className="pr-4 pb-3">
                    <div className="flex items-center gap-2">
                      <Utensils className="w-3.5 h-3.5 text-saffron-400" />
                      <span className="text-sm font-medium text-gray-300">{meal}</span>
                    </div>
                  </td>
                  {DAYS.map(day => (
                    <td key={day} className="pb-3 px-2">
                      <div className="h-20 bg-gray-900 border border-gray-800 border-dashed rounded-xl flex items-center justify-center group hover:border-saffron-500/50 hover:bg-gray-800/50 transition cursor-pointer">
                        <span className="text-xs text-gray-700 group-hover:text-saffron-500 transition">+ Add</span>
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Coming Soon Banner */}
        <div className="mt-8 p-5 bg-gradient-to-r from-saffron-500/10 to-orange-500/10 rounded-2xl border border-saffron-500/20 flex items-start gap-4">
          <Clock className="w-6 h-6 text-saffron-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-white">AI Meal Planner — Coming Soon</p>
            <p className="text-sm text-gray-400 mt-1">
              Our AI will suggest personalised weekly meal plans based on your preferences, dietary goals, and what ingredients you have at home.
              Auto-generate shopping lists with one click.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
