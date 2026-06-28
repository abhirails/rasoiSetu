import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { SEO } from '@/components/ui/SEO'
import { getRecipeBySlug } from '@/services/recipes'
import { buildRecipeSchema, buildFaqSchema, buildBreadcrumbSchema } from '@/utils/seo'
import { formatDuration, getDifficultyConfig } from '@/utils/format'
import { Clock, Users, ChefHat, Flame } from 'lucide-react'
import { DietDot, Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import CookChecklist from '@/components/recipe/CookChecklist'
import CookStepGuide from '@/components/recipe/CookStepGuide'
import CookFinish from '@/components/recipe/CookFinish'

export default function RecipeDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { profile } = useAuth()

  const cookMode = searchParams.get('cook')
  const activeStep = parseInt(searchParams.get('step') || '1', 10)

  const { data: recipe, isLoading, error } = useQuery({
    queryKey: ['recipe', slug],
    queryFn: () => getRecipeBySlug(slug!),
    enabled: !!slug,
  })

  // Local state for checked ingredients
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    if (!recipe) return {}
    try {
      const saved = localStorage.getItem(`cook_checklist_${recipe.id}`)
      return saved ? JSON.parse(saved) : {}
    } catch {
      return {}
    }
  })

  // Load checked items from local storage once recipe is loaded
  const hasInitializedCheckedItems = useState(false)
  if (recipe && !hasInitializedCheckedItems[0]) {
    try {
      const saved = localStorage.getItem(`cook_checklist_${recipe.id}`)
      if (saved) {
        setCheckedItems(JSON.parse(saved))
      }
    } catch {}
    hasInitializedCheckedItems[1](true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !recipe) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-5xl mb-4">🍽️</p>
        <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Recipe Not Found
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          We couldn't find the recipe you were looking for.
        </p>
      </div>
    )
  }

  const diffConfig = getDifficultyConfig(recipe.difficulty)
  const schemas = [
    buildRecipeSchema(recipe),
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Recipes', path: '/recipes' },
      { name: recipe.title, path: `/recipes/${recipe.slug}` },
    ]),
    ...(recipe.faqs && recipe.faqs.length > 0 ? [buildFaqSchema(recipe.faqs)] : []),
  ]

  // Toggle item checking
  const handleToggleItem = (name: string) => {
    setCheckedItems(prev => {
      const updated = { ...prev, [name]: !prev[name] }
      localStorage.setItem(`cook_checklist_${recipe.id}`, JSON.stringify(updated))
      return updated
    })
  }

  // Handle active step progress
  const handleStepChange = (step: number) => {
    const totalSteps = recipe.steps?.length || 0
    let targetStep = step
    if (isNaN(step) || step < 1 || step > totalSteps) {
      targetStep = 1
    }
    setSearchParams({ cook: 'active', step: String(targetStep) })
    localStorage.setItem(`cook_step_${recipe.id}`, String(targetStep))
  }

  // Save ratings and interactions to Supabase or localStorage fallback
  const handleSaveRating = async (rating: number, notes: string) => {
    if (recipe && profile) {
      const { error: upsertErr } = await supabase
        .from('user_recipe_interactions')
        .upsert({
          user_id: profile.id,
          recipe_id: recipe.id,
          is_cooked: true,
          cooked_at: new Date().toISOString(),
          rating,
          personal_notes: notes
        }, { onConflict: 'user_id,recipe_id' })
      if (upsertErr) {
        console.error('Error saving user recipe interaction:', upsertErr.message)
      }
    } else if (recipe) {
      localStorage.setItem(`interaction_${recipe.id}`, JSON.stringify({
        is_cooked: true,
        cooked_at: new Date().toISOString(),
        rating,
        personal_notes: notes
      }))
    }
  }

  // CONDITIONAL RENDER FOR COOKING MODES
  if (cookMode === 'checklist') {
    return (
      <CookChecklist
        recipe={recipe}
        checkedItems={checkedItems}
        onToggleItem={handleToggleItem}
        onStartCooking={() => handleStepChange(1)}
        onCancel={() => setSearchParams({})}
      />
    )
  }

  if (cookMode === 'active') {
    const totalSteps = recipe.steps?.length || 0
    if (isNaN(activeStep) || activeStep < 1 || activeStep > totalSteps) {
      // Safe fallback redirect
      setTimeout(() => setSearchParams({ cook: 'active', step: '1' }), 0)
      return null
    }

    return (
      <CookStepGuide
        recipe={recipe}
        stepNumber={activeStep}
        onStepChange={handleStepChange}
        onCancel={() => setSearchParams({})}
        onFinish={() => setSearchParams({ cook: 'finish' })}
      />
    )
  }

  if (cookMode === 'finish') {
    return (
      <CookFinish
        recipe={recipe}
        onSaveRating={handleSaveRating}
        onCookAgain={() => {
          setCheckedItems({})
          localStorage.removeItem(`cook_checklist_${recipe.id}`)
          localStorage.removeItem(`cook_step_${recipe.id}`)
          setSearchParams({ cook: 'checklist' })
        }}
        onExit={() => setSearchParams({})}
      />
    )
  }

  // STANDARD RECIPE DETAIL VIEW
  return (
    <>
      <SEO
        title={recipe.meta_title ?? recipe.title}
        description={recipe.meta_description ?? recipe.description}
        image={recipe.og_image_url ?? recipe.hero_image_url ?? undefined}
        type="article"
        schema={schemas}
      />

      {/* Hero image */}
      {recipe.hero_image_url && (
        <div className="relative aspect-[16/6] overflow-hidden bg-gray-100 dark:bg-gray-800">
          <img
            src={recipe.hero_image_url}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 pb-28">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <DietDot type={recipe.diet_type} />
            <Badge variant="gray" size="sm">{recipe.cuisine}</Badge>
            <Badge variant="gray" size="sm">{recipe.meal_type}</Badge>
            <Badge variant="gray" size="sm" className={diffConfig.color}>{diffConfig.label}</Badge>
            {recipe.is_featured && <Badge variant="saffron" size="sm">Featured</Badge>}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {recipe.title}
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
            {recipe.description}
          </p>

          {recipe.review_count > 0 && (
            <div className="flex items-center gap-2">
              <StarRating rating={recipe.average_rating} size="md" showValue />
              <span className="text-sm text-gray-500">({recipe.review_count} reviews)</span>
            </div>
          )}
        </div>

        {/* Time / difficulty cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10 p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl">
          <div className="text-center">
            <Clock className="w-5 h-5 text-saffron-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500 dark:text-gray-400">Prep</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatDuration(recipe.prep_time_minutes)}</p>
          </div>
          <div className="text-center">
            <Flame className="w-5 h-5 text-spice-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500 dark:text-gray-400">Cook</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatDuration(recipe.cook_time_minutes)}</p>
          </div>
          <div className="text-center">
            <Clock className="w-5 h-5 text-turmeric-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatDuration(recipe.total_time_minutes)}</p>
          </div>
          <div className="text-center">
            <Users className="w-5 h-5 text-leaf-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500 dark:text-gray-400">Serves</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{recipe.servings} {recipe.servings_unit}</p>
          </div>
        </div>

        {/* Ingredients */}
        {recipe.ingredients && recipe.ingredients.length > 0 && (
          <section className="mb-10">
            <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-4">Ingredients</h2>
            <ul className="space-y-2">
              {recipe.ingredients.map(ing => (
                <li key={ing.id} className="flex items-start gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <span className="w-2 h-2 mt-2 rounded-full bg-saffron-400 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {ing.quantity && <strong className="text-gray-900 dark:text-white">{ing.quantity} {ing.unit} </strong>}
                    {ing.ingredient_name}
                    {ing.notes && <span className="text-gray-400 text-sm"> ({ing.notes})</span>}
                    {ing.is_optional && <span className="text-xs text-gray-400 ml-1">(optional)</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Steps */}
        {recipe.steps && recipe.steps.length > 0 && (
          <section className="mb-10">
            <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-6">Instructions</h2>
            <ol className="space-y-6">
              {recipe.steps.map(step => (
                <li key={step.id} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-saffron-500 text-white text-sm font-bold flex items-center justify-center">
                    {step.step_number}
                  </span>
                  <div className="flex-1 pt-1">
                    {step.title && (
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{step.title}</h3>
                    )}
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{step.description}</p>
                    {step.image_url && (
                      <img
                        src={step.image_url}
                        alt={`Step ${step.step_number}`}
                        className="mt-3 rounded-xl w-full max-w-md object-cover"
                        loading="lazy"
                      />
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Tips */}
        {recipe.tips && recipe.tips.length > 0 && (
          <section className="mb-10 p-6 bg-turmeric-50 dark:bg-turmeric-900/20 rounded-2xl border border-turmeric-100 dark:border-turmeric-800">
            <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-turmeric-600" /> Chef's Tips
            </h2>
            <ul className="space-y-2">
              {recipe.tips.map(tip => (
                <li key={tip.id} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="text-turmeric-500 mt-0.5">💡</span>
                  {tip.tip}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQs */}
        {recipe.faqs && recipe.faqs.length > 0 && (
          <section className="mb-10">
            <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {recipe.faqs.map(faq => (
                <details
                  key={faq.id}
                  className="group border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden"
                >
                  <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer text-gray-900 dark:text-white font-medium hover:bg-gray-50 dark:hover:bg-gray-900">
                    {faq.question}
                    <span className="text-gray-400 group-open:rotate-45 transition-transform text-xl flex-shrink-0">+</span>
                  </summary>
                  <div className="px-5 pb-4 text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Bottom CTA Banner */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 p-4 shadow-2xl flex items-center justify-between">
        <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
          <div>
            <h4 className="font-bold text-sm text-gray-900 dark:text-white">Ready to cook this?</h4>
            <p className="text-xs text-gray-500 mt-0.5">Cook confidently, one step at a time.</p>
          </div>
          <button
            onClick={() => {
              const savedStep = localStorage.getItem(`cook_step_${recipe.id}`)
              if (savedStep) {
                setSearchParams({ cook: 'active', step: savedStep })
              } else {
                setSearchParams({ cook: 'checklist' })
              }
            }}
            className="px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white font-bold text-sm rounded-xl transition shadow-lg shrink-0"
          >
            Start Cook with Me
          </button>
        </div>
      </div>
    </>
  )
}
