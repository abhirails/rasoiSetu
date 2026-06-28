import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { DietDot } from '@/components/ui/Badge'
import {
  Sparkles,
  Loader2,
  Play,
  Pause,
  Edit2,
  Search,
  Filter,
  AlertCircle
} from 'lucide-react'
import type { RecipeQualityOverview } from '@/types'

export default function Dashboard() {
  const [recipes, setRecipes] = useState<RecipeQualityOverview[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [cardFilter, setCardFilter] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>('all')

  // Action loading states
  const [auditingRecipes, setAuditingRecipes] = useState<Record<string, boolean>>({})
  const [publishingRecipes, setPublishingRecipes] = useState<Record<string, boolean>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    loadOverview()
  }, [])

  const loadOverview = async () => {
    setLoading(true)
    setErrorMessage(null)
    try {
      const { data, error } = await supabase
        .from('admin_recipe_quality_overview')
        .select('*')
        .order('title', { ascending: true })

      if (error) throw error
      setRecipes(data || [])
    } catch (err: any) {
      console.error('Error loading quality overview:', err)
      setErrorMessage(err.message || 'Failed to query recipe quality overview. Ensure you are logged in as an admin.')
    } finally {
      setLoading(false)
    }
  }

  // Quick Audit invocation
  const handleRunAudit = async (recipeId: string) => {
    setAuditingRecipes(prev => ({ ...prev, [recipeId]: true }))
    setErrorMessage(null)
    try {
      const { error } = await supabase.functions.invoke('ai-recipe-review', {
        body: { recipe_id: recipeId }
      })
      if (error) throw error
      
      // Reload overview to get updated scores
      await loadOverview()
    } catch (err: any) {
      console.error(err)
      setErrorMessage(`Audit failed: ${err.message || 'Internal Edge Function Error'}`)
    } finally {
      setAuditingRecipes(prev => ({ ...prev, [recipeId]: false }))
    }
  }

  // Synchronized publish status toggle
  const handleTogglePublish = async (recipe: RecipeQualityOverview) => {
    setPublishingRecipes(prev => ({ ...prev, [recipe.recipe_id]: true }))
    setErrorMessage(null)
    try {
      const newPublishedState = !recipe.is_published
      const payload = {
        is_published: newPublishedState,
        status: newPublishedState ? 'published' : 'draft',
        published_at: newPublishedState ? new Date().toISOString() : null
      }

      const { error } = await supabase
        .from('recipes')
        .update(payload)
        .eq('id', recipe.recipe_id)

      if (error) throw error
      
      // Reload overview to get updated statuses
      await loadOverview()
    } catch (err: any) {
      console.error(err)
      setErrorMessage(`Publish update failed: ${err.message}`)
    } finally {
      setPublishingRecipes(prev => ({ ...prev, [recipe.recipe_id]: false }))
    }
  }

  // Summary counts
  const stats = {
    total: recipes.length,
    published: recipes.filter(r => r.is_published).length,
    drafts: recipes.filter(r => r.status === 'draft').length,
    readyToPublish: recipes.filter(r => r.ready_to_publish).length,
    needsReview: recipes.filter(r => r.needs_ai_review).length,
    missingIngredients: recipes.filter(r => r.ingredients_count === 0).length,
    missingSteps: recipes.filter(r => r.steps_count === 0).length,
    missingSeo: recipes.filter(r => !r.seo_ready).length,
    missingCues: recipes.filter(r => !r.cook_with_me_ready).length,
    missingHistory: recipes.filter(r => !r.history_ready).length,
    lowScore: recipes.filter(r => r.low_quality_score).length
  }

  // Filtering Logic
  const filteredRecipes = recipes.filter(recipe => {
    // 1. Text Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchTitle = recipe.title.toLowerCase().includes(q)
      const matchSlug = recipe.slug.toLowerCase().includes(q)
      if (!matchTitle && !matchSlug) return false
    }

    // 2. Tab Filter
    if (activeTab === 'draft' && recipe.status !== 'draft') return false
    if (activeTab === 'published' && recipe.status !== 'published') return false
    if (activeTab === 'ready_to_publish' && !recipe.ready_to_publish) return false
    if (activeTab === 'needs_ai_review' && !recipe.needs_ai_review) return false
    if (activeTab === 'low_score' && !recipe.low_quality_score) return false
    if (activeTab === 'missing_data' && (recipe.ingredients_count === 0 || recipe.steps_count === 0 || !recipe.seo_ready || !recipe.image_ready)) return false
    if (activeTab === 'cook_not_ready' && recipe.cook_with_me_ready) return false

    // 3. Card click Filter
    if (cardFilter) {
      switch (cardFilter) {
        case 'published': return recipe.is_published
        case 'drafts': return recipe.status === 'draft'
        case 'ready_to_publish': return recipe.ready_to_publish
        case 'needs_ai_review': return recipe.needs_ai_review
        case 'missing_ingredients': return recipe.ingredients_count === 0
        case 'missing_steps': return recipe.steps_count === 0
        case 'missing_seo': return !recipe.seo_ready
        case 'missing_cues': return !recipe.cook_with_me_ready
        case 'missing_history': return !recipe.history_ready
        case 'low_score': return recipe.low_quality_score
        default: return true
      }
    }

    return true
  })

  // Quality score color helpers
  const getQualityBadgeClass = (score: number | null) => {
    if (score === null) return 'bg-gray-800 text-gray-500 border-gray-700'
    if (score >= 90) return 'bg-green-500/10 text-green-400 border-green-500/20'
    if (score >= 75) return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
    return 'bg-red-500/10 text-red-400 border-red-500/20'
  }

  // Summary card definitions
  const summaryCards = [
    { key: 'total', label: 'Total Recipes', value: stats.total, color: 'border-gray-800 text-white hover:border-gray-700', icon: '🍲' },
    { key: 'published', label: 'Published', value: stats.published, color: 'border-green-500/20 text-green-400 hover:bg-green-500/5', icon: '✅' },
    { key: 'drafts', label: 'Drafts', value: stats.drafts, color: 'border-yellow-500/20 text-yellow-400 hover:bg-yellow-500/5', icon: '📝' },
    { key: 'ready_to_publish', label: 'Ready to Publish', value: stats.readyToPublish, color: 'border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/5', icon: '🚀' },
    { key: 'needs_ai_review', label: 'Needs AI Review', value: stats.needsReview, color: 'border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/5', icon: '✨' },
    { key: 'missing_ingredients', label: 'Missing Ingredients', value: stats.missingIngredients, color: 'border-red-500/20 text-red-400 hover:bg-red-500/5', icon: '🧅' },
    { key: 'missing_steps', label: 'Missing Steps', value: stats.missingSteps, color: 'border-red-500/20 text-red-400 hover:bg-red-500/5', icon: '🪜' },
    { key: 'missing_seo', label: 'Missing SEO', value: stats.missingSeo, color: 'border-purple-500/20 text-purple-400 hover:bg-purple-500/5', icon: '🔍' },
    { key: 'missing_cues', label: 'Missing Cook Cues', value: stats.missingCues, color: 'border-saffron-500/20 text-saffron-400 hover:bg-saffron-500/5', icon: '🍳' },
    { key: 'missing_history', label: 'Missing History', value: stats.missingHistory, color: 'border-pink-500/20 text-pink-400 hover:bg-pink-500/5', icon: '🏛️' },
    { key: 'low_score', label: 'Low Quality Score', value: stats.lowScore, color: 'border-rose-500/20 text-rose-400 hover:bg-rose-500/5', icon: '⚠️' }
  ]

  return (
    <div className="p-8 text-left max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            🍲 RasoiSetu Content Dashboard
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Admin console for recipe quality auditing, publish readiness, and LocalSetu management.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/recipes/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white font-bold rounded-xl text-sm transition shadow-lg shadow-saffron-500/10"
          >
            Add New Recipe
          </Link>
          <button
            onClick={loadOverview}
            className="p-2.5 bg-gray-900 border border-gray-800 text-gray-400 hover:text-white rounded-xl transition hover:border-gray-700"
            title="Refresh dashboard data"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE CARD */}
      {errorMessage && (
        <div className="mb-6 bg-red-950/20 border border-red-500/30 rounded-2xl p-4 flex gap-3 text-red-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 animate-bounce" />
          <div>
            <p className="font-semibold">Dashboard Operation Failed</p>
            <p className="text-xs text-gray-400 mt-1">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Interactive Quality summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {summaryCards.map(card => {
          const active = cardFilter === card.key
          return (
            <button
              key={card.key}
              onClick={() => setCardFilter(cardFilter === card.key ? null : card.key)}
              className={`border rounded-2xl p-4 text-left transition flex flex-col justify-between h-28 relative group overflow-hidden bg-gray-900/60 backdrop-blur-sm ${card.color} ${
                active ? 'ring-2 ring-saffron-500 scale-[1.02] border-transparent bg-gray-900' : ''
              }`}
            >
              <div className="flex justify-between items-start w-full">
                <span className="text-2xl">{card.icon}</span>
                {active && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-saffron-500 text-white rounded-md scale-90">
                    Active
                  </span>
                )}
              </div>
              <div className="mt-2">
                <div className="text-2xl font-black text-white">{card.value}</div>
                <div className="text-xs text-gray-500 mt-0.5 group-hover:text-gray-400 truncate w-full">
                  {card.label}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Text Search */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search recipes by title or slug..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-950/80 border border-gray-850 hover:border-gray-800 focus:border-saffron-500 text-white rounded-xl text-sm focus:outline-none transition"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-1.5 bg-gray-950 p-1.5 rounded-2xl border border-gray-850/60 max-w-full overflow-x-auto">
            {[
              { id: 'all', label: 'All Recipes' },
              { id: 'draft', label: 'Drafts' },
              { id: 'published', label: 'Published' },
              { id: 'ready_to_publish', label: 'Ready to Publish' },
              { id: 'needs_ai_review', label: 'Needs AI' },
              { id: 'low_score', label: 'Low Score' },
              { id: 'missing_data', label: 'Missing Data' },
              { id: 'cook_not_ready', label: 'Cook-with-Me Not Ready' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-gray-850 text-white border border-gray-800/80 shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-gray-900/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter metadata readout */}
        {(cardFilter || searchQuery || activeTab !== 'all') && (
          <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-850/40 pt-3">
            <span className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-saffron-500" />
              Filtered down to <strong className="text-gray-300">{filteredRecipes.length}</strong> of {recipes.length} recipes.
            </span>
            <button
              onClick={() => {
                setCardFilter(null)
                setActiveTab('all')
                setSearchQuery('')
              }}
              className="text-saffron-400 hover:text-saffron-300 font-semibold"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Main Audit List Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-10 h-10 text-saffron-400 animate-spin" />
            <p className="text-sm text-gray-500 font-medium">Aggregating culinary data view...</p>
          </div>
        ) : filteredRecipes.length === 0 ? (
          <div className="py-20 text-center">
            <span className="text-4xl">🍽️</span>
            <h3 className="font-bold text-lg text-white mt-4">No matching recipes found</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">
              Try adjusting your query, dashboard status cards, or tab selections.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-gray-950 border-b border-gray-800 text-gray-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4.5 px-6">Recipe</th>
                  <th className="py-4.5 px-3">Status</th>
                  <th className="py-4.5 px-3 text-center">Quality Score</th>
                  <th className="py-4.5 px-3 text-center">Cook</th>
                  <th className="py-4.5 px-3 text-center">Shop</th>
                  <th className="py-4.5 px-3 text-center">SEO</th>
                  <th className="py-4.5 px-3 text-center">History</th>
                  <th className="py-4.5 px-3 text-center">Nutrition</th>
                  <th className="py-4.5 px-3 text-center">Image</th>
                  <th className="py-4.5 px-5">Latest Warning</th>
                  <th className="py-4.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-850">
                {filteredRecipes.map(recipe => {
                  const running = auditingRecipes[recipe.recipe_id] || recipe.ai_review_running
                  const publishing = publishingRecipes[recipe.recipe_id]
                  const hasAudit = recipe.latest_completed_ai_overall_score !== null

                  // Extract primary warning
                  const warnings = recipe.latest_completed_ai_warnings || []
                  let primaryWarning = 'No issues reported.'
                  if (!recipe.image_ready) primaryWarning = 'Hero image missing.'
                  else if (recipe.ingredients_count === 0) primaryWarning = 'Ingredients list missing.'
                  else if (recipe.steps_count === 0) primaryWarning = 'Instructions steps missing.'
                  else if (!recipe.seo_ready) primaryWarning = 'SEO meta tags missing.'
                  else if (warnings.length > 0) primaryWarning = warnings[0]

                  return (
                    <tr
                      key={recipe.recipe_id}
                      className="hover:bg-gray-900/40 transition duration-150 group"
                    >
                      {/* Name & Slug */}
                      <td className="py-4.5 px-6 font-medium text-white max-w-xs">
                        <div className="flex items-center gap-2">
                          <DietDot type={recipe.diet_type} />
                          <div className="min-w-0">
                            <Link
                              to={`/recipes/${recipe.slug}`}
                              target="_blank"
                              className="font-bold hover:text-saffron-400 block truncate"
                            >
                              {recipe.title}
                            </Link>
                            <span className="text-[10px] text-gray-500 font-mono block truncate mt-0.5">
                              {recipe.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4.5 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                          recipe.is_published
                            ? 'bg-green-500/10 text-green-400 border-green-500/25'
                            : 'bg-gray-800 text-gray-400 border-gray-700'
                        }`}>
                          {recipe.is_published ? 'Published' : 'Draft'}
                        </span>
                      </td>

                      {/* Score */}
                      <td className="py-4.5 px-3 text-center whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-black border ${getQualityBadgeClass(recipe.latest_completed_ai_overall_score)}`}>
                          {hasAudit ? recipe.latest_completed_ai_overall_score?.toFixed(0) : '—'}
                        </span>
                      </td>

                      {/* Readiness columns */}
                      <td className="py-4.5 px-3 text-center">
                        {recipe.cook_with_me_ready ? (
                          <span className="text-green-500 text-lg" title="Cook-with-Me Ready">✅</span>
                        ) : (
                          <span className="text-gray-600" title="Step Cues Missing">⚠️</span>
                        )}
                      </td>
                      <td className="py-4.5 px-3 text-center">
                        {recipe.shopping_ready ? (
                          <span className="text-green-500 text-lg">✅</span>
                        ) : (
                          <span className="text-red-500 text-lg" title="No Ingredients">❌</span>
                        )}
                      </td>
                      <td className="py-4.5 px-3 text-center">
                        {recipe.seo_ready ? (
                          <span className="text-green-500 text-lg">✅</span>
                        ) : (
                          <span className="text-gray-600" title="Meta tags missing">⚠️</span>
                        )}
                      </td>
                      <td className="py-4.5 px-3 text-center">
                        {recipe.history_ready ? (
                          <span className="text-green-500 text-lg">✅</span>
                        ) : (
                          <span className="text-gray-600" title="No history context">⚠️</span>
                        )}
                      </td>
                      <td className="py-4.5 px-3 text-center">
                        {recipe.nutrition_ready ? (
                          <span className="text-green-500 text-lg">✅</span>
                        ) : (
                          <span className="text-gray-600" title="No nutrition profile">⚠️</span>
                        )}
                      </td>
                      <td className="py-4.5 px-3 text-center">
                        {recipe.image_ready ? (
                          <span className="text-green-500 text-lg">✅</span>
                        ) : (
                          <span className="text-red-500 text-lg" title="No hero image">❌</span>
                        )}
                      </td>

                      {/* Primary Warning */}
                      <td className="py-4.5 px-5 text-gray-500 text-xs max-w-xs truncate">
                        <span className={primaryWarning !== 'No issues reported.' ? 'text-yellow-500/80 font-medium' : ''}>
                          {primaryWarning}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4.5 px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {/* Audit now button */}
                          <button
                            onClick={() => handleRunAudit(recipe.recipe_id)}
                            disabled={running}
                            className={`p-2 rounded-xl border transition ${
                              running
                                ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed'
                                : 'bg-gray-950 border-gray-850 text-gray-400 hover:text-saffron-400 hover:border-saffron-500/40'
                            }`}
                            title={running ? 'AI review is running...' : 'Run AI review now'}
                          >
                            {running ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Sparkles className="w-4 h-4" />
                            )}
                          </button>

                          {/* Edit button */}
                          <Link
                            to={`/admin/recipes/${recipe.recipe_id}/edit`}
                            className="p-2 bg-gray-950 border border-gray-850 text-gray-400 hover:text-white hover:border-gray-700 rounded-xl transition"
                            title="Edit recipe fields"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>

                          {/* Quick Publish/Draft button */}
                          <button
                            onClick={() => handleTogglePublish(recipe)}
                            disabled={publishing}
                            className={`px-3 py-1.5 font-bold text-xs rounded-xl border transition flex items-center gap-1 ${
                              recipe.is_published
                                ? 'bg-gray-850 border-gray-800 text-gray-400 hover:text-red-400 hover:border-red-500/20'
                                : 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20'
                            }`}
                          >
                            {publishing ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : recipe.is_published ? (
                              <>
                                <Pause className="w-3.5 h-3.5" /> Unpublish
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5" /> Publish
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
