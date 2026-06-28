import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminListRecipes, adminDeleteRecipe, adminTogglePublished, type AdminRecipeRow } from '@/services/admin'

function Badge({ published }: { published: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
      published ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-400'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${published ? 'bg-green-400' : 'bg-gray-500'}`} />
      {published ? 'Live' : 'Draft'}
    </span>
  )
}

export default function RecipeList() {
  const [recipes, setRecipes] = useState<AdminRecipeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all')
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const data = await adminListRecipes()
      setRecipes(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    setDeleting(id)
    try {
      await adminDeleteRecipe(id)
      setRecipes(r => r.filter(x => x.id !== id))
    } finally {
      setDeleting(null)
    }
  }

  async function handleToggle(row: AdminRecipeRow) {
    try {
      await adminTogglePublished(row.id, !row.is_published)
      setRecipes(r => r.map(x => x.id === row.id ? { ...x, is_published: !x.is_published } : x))
    } catch {}
  }

  const visible = recipes.filter(r => {
    const matchSearch = !search || r.title.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || (filter === 'published' ? r.is_published : !r.is_published)
    return matchSearch && matchFilter
  })

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Recipes</h1>
          <p className="text-gray-400 mt-1">{recipes.length} recipes total</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/recipes/import"
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium text-sm border border-gray-700/60 transition"
          >
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Bulk Import
          </Link>
          <Link
            to="/admin/recipes/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl font-medium text-sm transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Recipe
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search recipes…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-saffron-500"
        />
        <div className="flex rounded-xl overflow-hidden border border-gray-700">
          {(['all', 'published', 'draft'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 text-sm font-medium transition ${
                filter === f
                  ? 'bg-saffron-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🍽️</p>
          <p className="text-lg font-medium text-gray-400">No recipes found</p>
          <p className="text-sm mt-1">Try adjusting your search or filter</p>
          <Link to="/admin/recipes/new" className="inline-block mt-4 px-4 py-2 bg-saffron-500 text-white rounded-lg text-sm font-medium hover:bg-saffron-600 transition">
            Add Your First Recipe
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Recipe</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rating</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Views</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {visible.map(recipe => (
                <tr key={recipe.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {recipe.hero_image_url ? (
                        <img src={recipe.hero_image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0">
                          <span className="text-lg">🍽️</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-white truncate max-w-[200px]">{recipe.title}</p>
                        <p className="text-gray-500 text-xs font-mono truncate max-w-[200px]">{recipe.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400 capitalize">
                    <div>{recipe.diet_type}</div>
                    <div className="text-xs text-gray-600">{recipe.cuisine.replace(/-/g, ' ')}</div>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggle(recipe)} title="Click to toggle">
                      <Badge published={recipe.is_published} />
                    </button>
                    {recipe.is_featured && (
                      <div className="text-xs text-saffron-500 mt-1">⭐ Featured</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {recipe.average_rating > 0 ? (
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-400">★</span>
                        <span>{recipe.average_rating.toFixed(1)}</span>
                        <span className="text-gray-600 text-xs">({recipe.review_count})</span>
                      </div>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {recipe.view_count > 0 ? recipe.view_count.toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/recipes/${recipe.id}/edit`}
                        className="px-3 py-1.5 text-xs font-medium bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                      >
                        Edit
                      </Link>
                      <a
                        href={`/recipes/${recipe.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-xs font-medium bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition"
                      >
                        View ↗
                      </a>
                      <button
                        onClick={() => handleDelete(recipe.id, recipe.title)}
                        disabled={deleting === recipe.id}
                        className="px-3 py-1.5 text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition disabled:opacity-50"
                      >
                        {deleting === recipe.id ? '…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
