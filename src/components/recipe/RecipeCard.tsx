import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, Heart, ChefHat, Users, Pencil, Trash2 } from 'lucide-react'
import { useInView } from 'react-intersection-observer'
import { cn } from '@/utils/cn'
import { formatDuration, getDifficultyConfig } from '@/utils/format'
import { Badge, DietDot } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import { useAuth } from '@/contexts/AuthContext'
import { adminDeleteRecipe } from '@/services/admin'
import { adminRecipeEditKey, isUuid } from '@/utils/id'
import type { Recipe } from '@/types'

interface RecipeCardProps {
  recipe: Recipe
  priority?: boolean
  className?: string
  onDeleted?: (id: string) => void
}

export function RecipeCard({ recipe, priority = false, className, onDeleted }: RecipeCardProps) {
  const [isSaved, setIsSaved] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '100px' })
  const { profile } = useAuth()
  const navigate = useNavigate()
  const isAdmin = profile?.is_admin === true
  const editKey = adminRecipeEditKey(recipe)
  const canDelete = isUuid(recipe.id)

  const diffConfig = getDifficultyConfig(recipe.difficulty)

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!confirmDelete) { setConfirmDelete(true); return }
    setDeleting(true)
    try {
      await adminDeleteRecipe(recipe.id)
      onDeleted?.(recipe.id)
    } catch {
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4 }}
      className={cn(
        'group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden',
        'shadow-card hover:shadow-card-hover transition-all duration-300',
        'border border-gray-100 dark:border-gray-800',
        className
      )}
    >
      {/* Image */}
      <Link to={`/recipes/${recipe.slug}`} className="block relative overflow-hidden aspect-[4/3]">
        {!imgError && recipe.hero_image_url ? (
          <img
            src={recipe.hero_image_url}
            alt={recipe.title}
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-saffron-100 to-turmeric-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
            <span className="text-5xl opacity-50">🍛</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <DietDot type={recipe.diet_type} />
          {recipe.is_sponsored && (
            <Badge variant="saffron" size="sm">Sponsored</Badge>
          )}
        </div>

        {/* Save button (non-admin) */}
        {!isAdmin && (
          <button
            onClick={e => { e.preventDefault(); setIsSaved(!isSaved) }}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-xl',
              'bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm',
              'opacity-0 group-hover:opacity-100 transition-all duration-200',
              'hover:scale-110'
            )}
            aria-label={isSaved ? 'Remove from saved' : 'Save recipe'}
          >
            <Heart
              className={cn(
                'w-4 h-4 transition-colors',
                isSaved ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-300'
              )}
            />
          </button>
        )}

        {/* Admin quick actions */}
        {isAdmin && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={e => { e.preventDefault(); e.stopPropagation(); navigate(`/admin/recipes/${editKey}/edit`) }}
              className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition shadow-lg"
              title="Edit recipe"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            {canDelete && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className={cn(
                  'flex items-center gap-1 px-2 py-1.5 rounded-lg text-white text-xs font-medium transition shadow-lg',
                  confirmDelete
                    ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                    : 'bg-gray-900/80 hover:bg-red-600'
                )}
                title={confirmDelete ? 'Click again to confirm delete' : 'Delete recipe'}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {confirmDelete && <span>{deleting ? 'Deleting...' : 'Confirm?'}</span>}
              </button>
            )}
          </div>
        )}

        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/70 text-white text-xs px-2 py-1 rounded-lg backdrop-blur-sm">
          <Clock className="w-3 h-3" />
          {formatDuration(recipe.total_time_minutes)}
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link to={`/recipes/${recipe.slug}`}>
          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1.5 group-hover:text-saffron-600 dark:group-hover:text-saffron-400 transition-colors">
            {recipe.title}
          </h3>
        </Link>

        {recipe.excerpt && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
            {recipe.excerpt}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {recipe.servings} {recipe.servings_unit}
          </span>
          <span className="flex items-center gap-1">
            <ChefHat className="w-3.5 h-3.5" />
            <span className={cn('font-medium', diffConfig.color)}>{diffConfig.label}</span>
          </span>
          {recipe.review_count > 0 && (
            <span className="flex items-center gap-1 ml-auto">
              <StarRating rating={recipe.average_rating} size="sm" />
              <span>({recipe.review_count})</span>
            </span>
          )}
        </div>

        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {recipe.tags.slice(0, 3).map(tag => (
              <Link key={tag.id} to={`/tag/${tag.slug}`}>
                <Badge variant="gray" size="sm">#{tag.name}</Badge>
              </Link>
            ))}
          </div>
        )}

        {/* Admin footer bar */}
        {isAdmin && (
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <span className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full',
              recipe.is_published
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500'
            )}>
              {recipe.is_published ? 'Published' : 'Draft'}
            </span>
            <button
              onClick={e => { e.preventDefault(); navigate(`/admin/recipes/${editKey}/edit`) }}
              className="text-xs text-gray-400 hover:text-saffron-500 dark:hover:text-saffron-400 transition flex items-center gap-1"
            >
              <Pencil className="w-3 h-3" /> Edit
            </button>
          </div>
        )}
      </div>
    </motion.article>
  )
}
