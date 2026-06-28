import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { ImageUploader } from '@/components/admin/ImageUploader'
import {
  adminCreateRecipe,
  adminUpdateRecipe,
  adminGetRecipe,
  adminListCategories,
  type AdminRecipePayload,
} from '@/services/admin'
import AiReviewPanel from '@/components/admin/AiReviewPanel'
import type { RecipeIngredient, RecipeStep, RecipeFaq } from '@/types'
import { supabase } from '@/lib/supabase'
import { AlertTriangle } from 'lucide-react'
import RecipeQualityAssistant from '@/components/admin/RecipeQualityAssistant'

// ─── Constants ────────────────────────────────────────────────────────────────

const DIET_TYPES    = ['vegetarian','non-vegetarian','vegan','eggetarian']
const MEAL_TYPES    = ['breakfast','lunch','dinner','snack','dessert','drink','appetizer','side']
const DIFFICULTIES  = ['beginner','easy','medium','hard','expert']
const CUISINES = [
  'pan-indian','punjabi','mughlai','gujarati','maharashtrian','rajasthani',
  'south-indian','kerala','chettinad','andhra','tamil','karnataka',
  'bengali','odia','bihari','kashmiri','north-east',
  'hyderabadi','goan','indo-chinese','street-food',
]
const ALLERGEN_LIST = [
  'Gluten','Dairy','Eggs','Nuts','Peanuts','Soy','Sesame','Shellfish',
]

const STEPS_CONFIG = [
  { id: 'basic',       label: 'Basic Info' },
  { id: 'classify',    label: 'Classification' },
  { id: 'categories',  label: 'Categories' },
  { id: 'images',      label: 'Images' },
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'method',      label: 'Method' },
  { id: 'extras',      label: 'Tips & FAQs' },
  { id: 'nutrition',   label: 'Nutrition' },
  { id: 'seo',         label: 'SEO & Publish' },
  { id: 'ai-review',   label: 'AI MasterChef Review' },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function newIngredient(): Omit<RecipeIngredient, 'id' | 'recipe_id'> {
  return { ingredient_name: '', quantity: '', unit: '', notes: '', is_optional: false, display_order: 0, group_name: null }
}

function newStep(): Omit<RecipeStep, 'id' | 'recipe_id'> {
  return { step_number: 1, title: null, description: '', image_url: null, duration_minutes: null, tips: null }
}

function newFaq(): Omit<RecipeFaq, 'id' | 'recipe_id'> {
  return { question: '', answer: '', display_order: 0 }
}

// ─── Default form state ───────────────────────────────────────────────────────

const DEFAULT: AdminRecipePayload = {
  title: '', slug: '', description: '', excerpt: '',
  hero_image_url: null, gallery_images: [],
  prep_time_minutes: 15, cook_time_minutes: 30, total_time_minutes: 45,
  servings: 4, servings_unit: 'servings',
  difficulty: 'easy', diet_type: 'vegetarian',
  meal_type: 'lunch', cuisine: 'pan-indian',
  is_featured: false, is_published: false, is_sponsored: false,
  storage_instructions: null, reheating_instructions: null,
  meta_title: null, meta_description: null, og_image_url: null, canonical_url: null,
  category_ids: [], tag_names: [],
  ingredients: [newIngredient()],
  steps: [newStep()],
  tips: [''],
  faqs: [newFaq()],
  allergens: [],
  nutrition: {
    serving_size: '1 serving',
    calories: null, protein_g: null, carbohydrates_g: null, fat_g: null,
    saturated_fat_g: null, fiber_g: null, sugar_g: null, sodium_mg: null,
    cholesterol_mg: null, vitamin_c_mg: null, calcium_mg: null, iron_mg: null,
  },
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Field({
  label, required, hint, children,
}: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
    </div>
  )
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-saffron-500 focus:border-transparent transition ${props.className ?? ''}`}
    />
  )
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-saffron-500 focus:border-transparent transition resize-y ${props.className ?? ''}`}
    />
  )
}

function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-saffron-500 focus:border-transparent transition ${props.className ?? ''}`}
    >
      {children}
    </select>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold text-white mb-6">{children}</h2>
}

function AddBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 text-sm text-saffron-400 hover:text-saffron-300 mt-3 transition"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      {label}
    </button>
  )
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition"
      title="Remove"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RecipeEditor() {
  const { id } = useParams<{ id?: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [form, setForm] = useState<AdminRecipePayload>(DEFAULT)
  const [tagInput, setTagInput] = useState('')
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string; parent_id: string | null }[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [slugLocked, setSlugLocked] = useState(isEdit)
  const [isDirty, setIsDirty]     = useState(false)
  const [loadState, setLoadState]   = useState<'idle' | 'loading' | 'error'>('idle')
  const [loadError, setLoadError]   = useState<string | null>(null)
  const location = useLocation()

  const [heroImageBroken, setHeroImageBroken] = useState(false)
  const [runningAiKey, setRunningAiKey] = useState<string | null>(null)

  // Reset broken image flag on hero URL change
  useEffect(() => {
    setHeroImageBroken(false)
  }, [form.hero_image_url])

  const handleTriggerAiAction = async (actionKey: string) => {
    if (!id) {
      alert('Please save the recipe draft first to enable AI actions.')
      return
    }
    setRunningAiKey(actionKey)
    try {
      const { data: res, error: fnErr } = await supabase.functions.invoke('ai-recipe-review', {
        body: { recipe_id: id }
      })
      if (fnErr) throw fnErr
      if (!res || !res.report) throw new Error('No suggestions returned')

      const updates = res.report.proposed_updates || {}
      const patchPayload: any = {}

      if (actionKey === 'generate-seo') {
        if (updates.meta_title) patchPayload.meta_title = updates.meta_title
        if (updates.meta_description) patchPayload.meta_description = updates.meta_description
      } else if (actionKey === 'generate-faqs') {
        if (Array.isArray(updates.faqs)) {
          patchPayload.faqs = updates.faqs.map((f: any, idx: number) => ({
            question: f.question,
            answer: f.answer,
            display_order: idx + 1
          }))
        }
      } else if (actionKey === 'generate-cook-cues') {
        if (Array.isArray(updates.tips)) {
          patchPayload.tips = [...new Set([...(form.tips || []).filter(Boolean), ...updates.tips])]
        }
      } else if (actionKey === 'generate-image-prompt') {
        const promptText = `A premium Indian food photography shot of ${form.title}, high detail, warm lighting, curry leaves, garnish...`
        alert(`AI Generated Image Prompt:\n\n"${promptText}"\n\n(Copied to clipboard)`)
        navigator.clipboard.writeText(promptText)
      }

      setForm(prev => ({
        ...prev,
        ...patchPayload
      }))
      setIsDirty(true)
    } catch (err: any) {
      console.error('AI Fix error:', err)
      alert(`AI Fix failed: ${err.message || 'Make sure the recipe draft is saved first.'}`)
    } finally {
      setRunningAiKey(null)
    }
  }

  const getQualityScore = () => {
    let s = 100
    if (!form.title?.trim()) s -= 15
    if (!form.slug?.trim()) s -= 15
    if (!form.description?.trim()) s -= 15
    if (!form.hero_image_url?.trim() || heroImageBroken) s -= 15
    
    const validIngredients = (form.ingredients || []).filter((i: any) => i.ingredient_name?.trim())
    if (validIngredients.length === 0) s -= 15
    else if (validIngredients.some((i: any) => !i.quantity?.trim())) s -= 5

    const validSteps = (form.steps || []).filter((s: any) => s.description?.trim())
    if (validSteps.length === 0) s -= 15
    else if (validSteps.some((st: any) => !st.visual_cue?.trim() && !st.sound_cue?.trim() && !st.smell_cue?.trim())) s -= 5

    if (!(form.tips || []).filter(Boolean).length) s -= 5
    if (!(form.faqs || []).filter((f: any) => f.question?.trim()).length) s -= 5
    if (!form.nutrition?.calories) s -= 5
    if (!form.meta_title?.trim() || !form.meta_description?.trim()) s -= 5

    return Math.max(10, s)
  }
  const liveScore = getQualityScore()

  function handleCancel() {
    if (isDirty) {
      const ok = window.confirm('You have unsaved changes. Leave without saving?')
      if (!ok) return
    }
    // Go back to where we came from, or fall back to admin recipes list
    if (location.key !== 'default') {
      navigate(-1)
    } else {
      navigate('/admin/recipes')
    }
  }

  // Load categories
  useEffect(() => {
    adminListCategories().then(setCategories).catch(() => {})
  }, [])

  // Load recipe for edit
  useEffect(() => {
    if (!id) return
    setLoadState('loading')
    setLoadError(null)
    adminGetRecipe(id).then(recipe => {
      setForm({
        title: recipe.title,
        slug: recipe.slug,
        description: recipe.description,
        excerpt: recipe.excerpt ?? '',
        hero_image_url: recipe.hero_image_url,
        gallery_images: recipe.gallery_images ?? [],
        prep_time_minutes: recipe.prep_time_minutes,
        cook_time_minutes: recipe.cook_time_minutes,
        total_time_minutes: recipe.total_time_minutes,
        servings: recipe.servings,
        servings_unit: recipe.servings_unit,
        difficulty: recipe.difficulty,
        diet_type: recipe.diet_type,
        meal_type: recipe.meal_type,
        cuisine: recipe.cuisine,
        is_featured: recipe.is_featured,
        is_published: recipe.is_published,
        is_sponsored: recipe.is_sponsored,
        storage_instructions: recipe.storage_instructions ?? null,
        reheating_instructions: recipe.reheating_instructions ?? null,
        meta_title: recipe.meta_title,
        meta_description: recipe.meta_description,
        og_image_url: recipe.og_image_url,
        canonical_url: recipe.canonical_url,
        category_ids: recipe.categories?.map(c => c.id) ?? [],
        tag_names: recipe.tags?.map(t => t.name) ?? [],
        ingredients: recipe.ingredients ?? [newIngredient()],
        steps: recipe.steps ?? [newStep()],
        tips: recipe.tips?.map(t => t.tip) ?? [''],
        faqs: recipe.faqs ?? [newFaq()],
        allergens: recipe.allergens ?? [],
        nutrition: recipe.nutrition ?? DEFAULT.nutrition,
      })
      setIsDirty(false)
      setLoadState('idle')
    }).catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Failed to load recipe'
      setLoadError(msg)
      setLoadState('error')
    })
  }, [id])

  // Auto-generate slug from title
  function onTitleChange(title: string) {
    setIsDirty(true)
    setForm(f => ({
      ...f,
      title,
      slug: slugLocked ? f.slug : slugify(title),
    }))
  }

  // Auto-compute total time
  function onTimeChange(field: 'prep_time_minutes' | 'cook_time_minutes', val: number) {
    setIsDirty(true)
    setForm(f => {
      const next = { ...f, [field]: val }
      return { ...next, total_time_minutes: next.prep_time_minutes + next.cook_time_minutes }
    })
  }

  function patch<K extends keyof AdminRecipePayload>(key: K, value: AdminRecipePayload[K]) {
    setIsDirty(true)
    setForm(f => ({ ...f, [key]: value }))
  }

  // Tag helpers
  function addTag(name: string) {
    const trimmed = name.trim()
    if (!trimmed || form.tag_names.includes(trimmed)) return
    patch('tag_names', [...form.tag_names, trimmed])
  }
  function onTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(tagInput)
      setTagInput('')
    }
  }

  // Category toggle
  function toggleCategory(catId: string) {
    patch(
      'category_ids',
      form.category_ids.includes(catId)
        ? form.category_ids.filter(c => c !== catId)
        : [...form.category_ids, catId]
    )
  }

  // Ingredient helpers
  function updateIngredient(i: number, key: string, val: string | boolean) {
    const next = [...form.ingredients]
    next[i] = { ...next[i], [key]: val }
    patch('ingredients', next)
  }
  function removeIngredient(i: number) {
    patch('ingredients', form.ingredients.filter((_, idx) => idx !== i))
  }

  // Step helpers
  function updateStep(i: number, key: string, val: string | number | null) {
    const next = [...form.steps]
    next[i] = { ...next[i], [key]: val }
    patch('steps', next)
  }
  function removeStep(i: number) {
    patch('steps', form.steps.filter((_, idx) => idx !== i))
  }

  // FAQ helpers
  function updateFaq(i: number, key: string, val: string) {
    const next = [...form.faqs]
    next[i] = { ...next[i], [key]: val }
    patch('faqs', next)
  }
  function removeFaq(i: number) {
    patch('faqs', form.faqs.filter((_, idx) => idx !== i))
  }

  // Tip helpers
  function updateTip(i: number, val: string) {
    const next = [...form.tips]
    next[i] = val
    patch('tips', next)
  }
  function removeTip(i: number) {
    patch('tips', form.tips.filter((_, idx) => idx !== i))
  }

  // Allergen toggle
  function toggleAllergen(a: string) {
    patch(
      'allergens',
      form.allergens.includes(a)
        ? form.allergens.filter(x => x !== a)
        : [...form.allergens, a]
    )
  }

  // Submit
  async function handleSave(publish?: boolean) {
    // Publish validation protection checks
    if (publish === true) {
      const criticalErrors: string[] = []
      if (!form.title?.trim()) criticalErrors.push('Recipe title is missing.')
      if (!form.slug?.trim()) criticalErrors.push('URL slug is missing.')
      if (!form.description?.trim()) criticalErrors.push('Description is missing.')
      if (!form.hero_image_url?.trim()) criticalErrors.push('Hero image is missing.')
      else if (heroImageBroken) criticalErrors.push('Hero image is broken or failing to load.')
      
      const validIngredients = (form.ingredients || []).filter((i: any) => i.ingredient_name?.trim())
      if (validIngredients.length === 0) criticalErrors.push('Ingredients list is empty.')
      
      const validSteps = (form.steps || []).filter((s: any) => s.description?.trim())
      if (validSteps.length === 0) criticalErrors.push('Instructions steps are empty.')

      if (criticalErrors.length > 0) {
        const confirmMsg = `⚠️ This recipe has critical missing/broken data:\n\n${criticalErrors.map(e => `• ${e}`).join('\n')}\n\nPublish anyway?`
        const ok = window.confirm(confirmMsg)
        if (!ok) return
      }
    }

    setSaving(true)
    setError(null)
    try {
      const payload = publish !== undefined ? { ...form, is_published: publish } : form
      if (isEdit && id) {
        await adminUpdateRecipe(id, payload)
      } else {
        await adminCreateRecipe(payload)
      }
      navigate('/admin/recipes')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  // Group categories: primary vs regional
  const primaryCats = categories.filter(c => !c.parent_id || c.parent_id === null)
  const regionalCats = categories.filter(c => c.parent_id)

  // ─── Step panels ────────────────────────────────────────────────────────────

  const panels: Record<string, React.ReactNode> = {

    // 0. Basic Info
    basic: (
      <div className="space-y-5">
        <SectionTitle>Basic Information</SectionTitle>
        <Field label="Recipe Title" required>
          <Input
            value={form.title}
            onChange={e => onTitleChange(e.target.value)}
            placeholder="e.g. Butter Chicken"
          />
        </Field>
        <Field label="URL Slug" required hint="Auto-generated from title. Edit if needed.">
          <div className="flex gap-2">
            <Input
              value={form.slug}
              onChange={e => { setSlugLocked(true); patch('slug', e.target.value) }}
              placeholder="butter-chicken"
              className="font-mono"
            />
            <button
              type="button"
              onClick={() => { setSlugLocked(false); patch('slug', slugify(form.title)) }}
              className="flex-shrink-0 px-3 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition"
            >
              Reset
            </button>
          </div>
        </Field>
        <Field label="Description" required hint="2–3 sentences about this dish.">
          <Textarea value={form.description} onChange={e => patch('description', e.target.value)} rows={3} placeholder="A rich, creamy tomato-based curry…" />
        </Field>
        <Field label="Excerpt" hint="Short teaser shown on recipe cards (1 sentence).">
          <Input value={form.excerpt} onChange={e => patch('excerpt', e.target.value)} placeholder="India's most beloved curry…" />
        </Field>
        <div className="flex flex-wrap gap-6 pt-2">
          {([
            ['is_featured', 'Featured Recipe'],
            ['is_sponsored', 'Sponsored'],
          ] as const).map(([key, lbl]) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form[key]}
                onChange={e => patch(key, e.target.checked)}
                className="w-4 h-4 rounded accent-saffron-500"
              />
              <span className="text-sm text-gray-300">{lbl}</span>
            </label>
          ))}
        </div>
      </div>
    ),

    // 1. Classification
    classify: (
      <div className="space-y-5">
        <SectionTitle>Classification</SectionTitle>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Diet Type" required>
            <Select value={form.diet_type} onChange={e => patch('diet_type', e.target.value)}>
              {DIET_TYPES.map(v => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
            </Select>
          </Field>
          <Field label="Meal Type" required>
            <Select value={form.meal_type} onChange={e => patch('meal_type', e.target.value)}>
              {MEAL_TYPES.map(v => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
            </Select>
          </Field>
          <Field label="Cuisine / Region" required>
            <Select value={form.cuisine} onChange={e => patch('cuisine', e.target.value)}>
              {CUISINES.map(v => <option key={v} value={v}>{v.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
            </Select>
          </Field>
          <Field label="Difficulty" required>
            <Select value={form.difficulty} onChange={e => patch('difficulty', e.target.value)}>
              {DIFFICULTIES.map(v => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
            </Select>
          </Field>
          <Field label="Servings" required>
            <Input type="number" min={1} value={form.servings} onChange={e => patch('servings', Number(e.target.value))} />
          </Field>
          <Field label="Servings Unit">
            <Input value={form.servings_unit} onChange={e => patch('servings_unit', e.target.value)} placeholder="servings, pieces, cups…" />
          </Field>
          <Field label="Prep Time (min)" required>
            <Input type="number" min={0} value={form.prep_time_minutes} onChange={e => onTimeChange('prep_time_minutes', Number(e.target.value))} />
          </Field>
          <Field label="Cook Time (min)" required>
            <Input type="number" min={0} value={form.cook_time_minutes} onChange={e => onTimeChange('cook_time_minutes', Number(e.target.value))} />
          </Field>
        </div>
        <div className="bg-gray-800/50 rounded-lg px-4 py-3 text-sm text-gray-400">
          Total time: <span className="text-white font-medium">{form.total_time_minutes} min</span>
        </div>
        <Field label="Allergens">
          <div className="flex flex-wrap gap-2 mt-1">
            {ALLERGEN_LIST.map(a => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAllergen(a)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                  form.allergens.includes(a)
                    ? 'bg-red-500/20 border-red-500/50 text-red-300'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </Field>
      </div>
    ),

    // 2. Categories
    categories: (
      <div className="space-y-6">
        <SectionTitle>Categories & Tags</SectionTitle>
        <p className="text-sm text-gray-400 -mt-4">
          Select all categories this recipe belongs to. A recipe can appear in multiple sections.
        </p>

        {/* Primary categories */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Primary Categories</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {primaryCats.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition text-left ${
                  form.category_ids.includes(cat.id)
                    ? 'bg-saffron-500/20 border-saffron-500/40 text-saffron-300'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                <span className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition ${
                  form.category_ids.includes(cat.id) ? 'bg-saffron-500 border-saffron-500' : 'border-gray-600'
                }`}>
                  {form.category_ids.includes(cat.id) && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Regional sub-categories */}
        {regionalCats.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Regional Sub-Categories</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {regionalCats.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition text-left ${
                    form.category_ids.includes(cat.id)
                      ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  <span className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition ${
                    form.category_ids.includes(cat.id) ? 'bg-purple-500 border-purple-500' : 'border-gray-600'
                  }`}>
                    {form.category_ids.includes(cat.id) && (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </span>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected summary */}
        {form.category_ids.length > 0 && (
          <div className="bg-gray-800/50 rounded-lg px-4 py-3 text-sm text-gray-400">
            Selected: {form.category_ids.length} {form.category_ids.length === 1 ? 'category' : 'categories'}
          </div>
        )}

        {/* Tags */}
        <Field label="Tags" hint="Press Enter or comma to add a tag.">
          <div className="flex flex-wrap gap-2 p-3 bg-gray-800 border border-gray-700 rounded-lg min-h-[48px]">
            {form.tag_names.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-700 rounded-full text-xs text-gray-300">
                {tag}
                <button type="button" onClick={() => patch('tag_names', form.tag_names.filter(t => t !== tag))} className="text-gray-500 hover:text-red-400 transition ml-0.5">×</button>
              </span>
            ))}
            <input
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={onTagKeyDown}
              onBlur={() => { if (tagInput.trim()) { addTag(tagInput); setTagInput('') } }}
              placeholder={form.tag_names.length ? '' : 'biryani, spicy, festival…'}
              className="flex-1 min-w-[100px] bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            />
          </div>
        </Field>
      </div>
    ),

    // 3. Images
    images: (
      <div className="space-y-6">
        <SectionTitle>Images</SectionTitle>
        <Field label="Hero Image" required hint="Main image shown on recipe cards and at the top of the recipe page.">
          <ImageUploader
            value={form.hero_image_url}
            onChange={url => patch('hero_image_url', url)}
            folder="hero"
          />
        </Field>
        <Field label="Gallery Images" hint="Additional photos (steps, plating, variations). Upload one at a time.">
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {form.gallery_images.map((url, i) => (
                <div key={i} className="relative group rounded-xl overflow-hidden border border-gray-700 aspect-video">
                  <img src={url} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => patch('gallery_images', form.gallery_images.filter((_, idx) => idx !== i))}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-600 rounded-full text-white text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                  >×</button>
                </div>
              ))}
              <ImageUploader
                value={null}
                onChange={url => { if (url) patch('gallery_images', [...form.gallery_images, url]) }}
                folder="gallery"
                label=""
                hint="Add photo"
                className="aspect-video"
              />
            </div>
          </div>
        </Field>
      </div>
    ),

    // 4. Ingredients
    ingredients: (
      <div className="space-y-4">
        <SectionTitle>Ingredients</SectionTitle>
        <p className="text-sm text-gray-400 -mt-4">List all ingredients. Use Group Name for multi-section recipes (e.g. "For the marinade").</p>
        <div className="space-y-3">
          {form.ingredients.map((ing, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">#{i + 1}</span>
                <RemoveBtn onClick={() => removeIngredient(i)} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Quantity">
                  <Input value={ing.quantity ?? ''} onChange={e => updateIngredient(i, 'quantity', e.target.value)} placeholder="2" />
                </Field>
                <Field label="Unit">
                  <Input value={ing.unit ?? ''} onChange={e => updateIngredient(i, 'unit', e.target.value)} placeholder="cups" />
                </Field>
                <Field label="Ingredient" required>
                  <Input value={ing.ingredient_name} onChange={e => updateIngredient(i, 'ingredient_name', e.target.value)} placeholder="Basmati Rice" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Group Name (optional)">
                  <Input value={ing.group_name ?? ''} onChange={e => updateIngredient(i, 'group_name', e.target.value)} placeholder="For marinade" />
                </Field>
                <Field label="Notes (optional)">
                  <Input value={ing.notes ?? ''} onChange={e => updateIngredient(i, 'notes', e.target.value)} placeholder="finely chopped" />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={ing.is_optional}
                  onChange={e => updateIngredient(i, 'is_optional', e.target.checked)}
                  className="accent-saffron-500"
                />
                Optional ingredient
              </label>
            </div>
          ))}
        </div>
        <AddBtn onClick={() => patch('ingredients', [...form.ingredients, newIngredient()])} label="Add Ingredient" />
      </div>
    ),

    // 5. Method
    method: (
      <div className="space-y-4">
        <SectionTitle>Cooking Method</SectionTitle>
        <div className="space-y-4">
          {form.steps.map((step, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-saffron-400">Step {i + 1}</span>
                <RemoveBtn onClick={() => removeStep(i)} />
              </div>
              <Field label="Step Title (optional)">
                <Input value={step.title ?? ''} onChange={e => updateStep(i, 'title', e.target.value || null)} placeholder="Prepare the masala" />
              </Field>
              <Field label="Instructions" required>
                <Textarea value={step.description} onChange={e => updateStep(i, 'description', e.target.value)} rows={3} placeholder="Heat oil in a heavy-bottom pan over medium heat…" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Duration (min, optional)">
                  <Input type="number" min={0} value={step.duration_minutes ?? ''} onChange={e => updateStep(i, 'duration_minutes', e.target.value ? Number(e.target.value) : null)} placeholder="5" />
                </Field>
                <Field label="Step Tips (optional)">
                  <Input value={step.tips ?? ''} onChange={e => updateStep(i, 'tips', e.target.value || null)} placeholder="Don't let the oil smoke" />
                </Field>
              </div>
              <Field label="Step Image URL (optional)">
                <ImageUploader
                  value={step.image_url}
                  onChange={url => updateStep(i, 'image_url', url)}
                  folder="steps"
                  label=""
                  hint="Optional photo for this step"
                />
              </Field>
            </div>
          ))}
        </div>
        <AddBtn onClick={() => patch('steps', [...form.steps, { ...newStep(), step_number: form.steps.length + 1 }])} label="Add Step" />
      </div>
    ),

    // 6. Extras
    extras: (
      <div className="space-y-8">
        <SectionTitle>Tips, FAQs & Storage</SectionTitle>

        {/* Tips */}
        <div>
          <p className="text-sm font-medium text-gray-300 mb-3">Pro Tips</p>
          <div className="space-y-2">
            {form.tips.map((tip, i) => (
              <div key={i} className="flex gap-2">
                <Input value={tip} onChange={e => updateTip(i, e.target.value)} placeholder={`Tip ${i + 1}…`} />
                <RemoveBtn onClick={() => removeTip(i)} />
              </div>
            ))}
          </div>
          <AddBtn onClick={() => patch('tips', [...form.tips, ''])} label="Add Tip" />
        </div>

        {/* FAQs */}
        <div>
          <p className="text-sm font-medium text-gray-300 mb-3">Frequently Asked Questions</p>
          <div className="space-y-4">
            {form.faqs.map((faq, i) => (
              <div key={i} className="bg-gray-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">FAQ {i + 1}</span>
                  <RemoveBtn onClick={() => removeFaq(i)} />
                </div>
                <Field label="Question">
                  <Input value={faq.question} onChange={e => updateFaq(i, 'question', e.target.value)} placeholder="Can I make this ahead of time?" />
                </Field>
                <Field label="Answer">
                  <Textarea value={faq.answer} onChange={e => updateFaq(i, 'answer', e.target.value)} rows={2} placeholder="Yes, you can…" />
                </Field>
              </div>
            ))}
          </div>
          <AddBtn onClick={() => patch('faqs', [...form.faqs, newFaq()])} label="Add FAQ" />
        </div>

        {/* Storage */}
        <div className="grid grid-cols-1 gap-4">
          <Field label="Storage Instructions">
            <Textarea value={form.storage_instructions ?? ''} onChange={e => patch('storage_instructions', e.target.value || null)} rows={2} placeholder="Store in an airtight container in the fridge for up to 3 days." />
          </Field>
          <Field label="Reheating Instructions">
            <Textarea value={form.reheating_instructions ?? ''} onChange={e => patch('reheating_instructions', e.target.value || null)} rows={2} placeholder="Reheat on medium heat with a splash of water, stirring occasionally." />
          </Field>
        </div>
      </div>
    ),

    // 7. Nutrition
    nutrition: (
      <div className="space-y-5">
        <SectionTitle>Nutrition Facts</SectionTitle>
        <p className="text-sm text-gray-400 -mt-4">Per serving. Leave blank if unknown.</p>
        <Field label="Serving Size">
          <Input value={form.nutrition?.serving_size ?? ''} onChange={e => patch('nutrition', { ...form.nutrition!, serving_size: e.target.value })} placeholder="1 cup (240g)" />
        </Field>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {([
            ['calories',        'Calories (kcal)'],
            ['protein_g',       'Protein (g)'],
            ['carbohydrates_g', 'Carbohydrates (g)'],
            ['fat_g',           'Total Fat (g)'],
            ['saturated_fat_g', 'Saturated Fat (g)'],
            ['fiber_g',         'Fiber (g)'],
            ['sugar_g',         'Sugar (g)'],
            ['sodium_mg',       'Sodium (mg)'],
            ['cholesterol_mg',  'Cholesterol (mg)'],
            ['vitamin_c_mg',    'Vitamin C (mg)'],
            ['calcium_mg',      'Calcium (mg)'],
            ['iron_mg',         'Iron (mg)'],
          ] as const).map(([key, label]) => (
            <Field key={key} label={label}>
              <Input
                type="number"
                min={0}
                step="0.1"
                value={form.nutrition?.[key] ?? ''}
                onChange={e => patch('nutrition', { ...form.nutrition!, [key]: e.target.value ? Number(e.target.value) : null })}
                placeholder="—"
              />
            </Field>
          ))}
        </div>
      </div>
    ),

    // 8. SEO & Publish
    seo: (
      <div className="space-y-5">
        <SectionTitle>SEO & Publishing</SectionTitle>
        <Field label="Meta Title" hint="60 chars max. Defaults to recipe title if left blank.">
          <Input value={form.meta_title ?? ''} onChange={e => patch('meta_title', e.target.value || null)} placeholder={form.title || 'Butter Chicken Recipe | RasoiSetu'} maxLength={60} />
          <div className="text-right text-xs text-gray-600 mt-1">{(form.meta_title ?? '').length}/60</div>
        </Field>
        <Field label="Meta Description" hint="150–160 chars for best SEO.">
          <Textarea value={form.meta_description ?? ''} onChange={e => patch('meta_description', e.target.value || null)} rows={2} placeholder="Learn how to make authentic Butter Chicken at home…" maxLength={160} />
          <div className="text-right text-xs text-gray-600 mt-1">{(form.meta_description ?? '').length}/160</div>
        </Field>
        <Field label="OG Image URL" hint="Defaults to hero image if left blank.">
          <Input value={form.og_image_url ?? ''} onChange={e => patch('og_image_url', e.target.value || null)} placeholder="https://…" />
        </Field>
        <Field label="Canonical URL" hint="Leave blank to auto-generate.">
          <Input value={form.canonical_url ?? ''} onChange={e => patch('canonical_url', e.target.value || null)} placeholder={`https://raisosetu.com/recipes/${form.slug || 'slug'}`} />
        </Field>

        {/* Publish section */}
        <div className="bg-gray-800 rounded-xl p-5 space-y-4 mt-2">
          <p className="font-medium text-white">Publish Status</p>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => patch('is_published', false)}
              className={`flex-1 py-3 rounded-xl text-sm font-medium border transition ${
                !form.is_published
                  ? 'bg-gray-700 border-gray-500 text-white'
                  : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              📝 Save as Draft
            </button>
            <button
              type="button"
              onClick={() => patch('is_published', true)}
              className={`flex-1 py-3 rounded-xl text-sm font-medium border transition ${
                form.is_published
                  ? 'bg-saffron-500/20 border-saffron-500/40 text-saffron-300'
                  : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              🚀 Publish Live
            </button>
          </div>
        </div>

        {/* Final save buttons */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="flex-1 py-3 bg-saffron-500 hover:bg-saffron-600 disabled:opacity-50 text-white rounded-xl font-semibold text-sm transition"
          >
            {saving ? 'Saving…' : isEdit ? 'Update Recipe' : 'Create Recipe'}
          </button>
        </div>
      </div>
    ),
    // 9. AI MasterChef Review
    'ai-review': (
      <div className="space-y-5">
        <SectionTitle>AI MasterChef Review</SectionTitle>
        {isEdit ? (
          <AiReviewPanel
            recipeId={id!}
            recipeTitle={form.title}
            currentForm={form}
            onApplyChanges={(changes) => {
              setForm(prev => ({
                ...prev,
                ...changes
              }))
              setIsDirty(true)
            }}
          />
        ) : (
          <div className="text-center py-10 bg-gray-900 border border-gray-800 rounded-3xl p-6">
            <span className="text-4xl">📝</span>
            <h4 className="font-bold text-md text-white mt-4">Save Recipe Draft First</h4>
            <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
              Please save the recipe draft first to enable the AI MasterChef Review tool.
            </p>
          </div>
        )}
      </div>
    ),
  }

  const panelKeys = STEPS_CONFIG.map(s => s.id)
  const currentPanel = panels[panelKeys[step]]
  const totalTime = form.prep_time_minutes + form.cook_time_minutes

  // ─── Clickable section wrapper ───────────────────────────────────────────────
  function EditZone({ idx, children, className = '' }: { idx: number; children: React.ReactNode; className?: string }) {
    const active = step === idx
    return (
      <div
        onClick={() => setStep(idx)}
        className={`relative group cursor-pointer rounded-lg transition-all duration-150 ${
          active ? 'ring-2 ring-saffron-500 ring-offset-2 ring-offset-gray-950' : ''
        } ${className}`}
      >
        {children}
        <div className={`absolute inset-0 rounded-lg border-2 border-dashed transition-opacity duration-150 flex items-center justify-center ${
          active
            ? 'border-saffron-500 bg-saffron-500/5 opacity-100'
            : 'border-gray-600 bg-gray-900/40 opacity-0 group-hover:opacity-100'
        }`}>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            active ? 'bg-saffron-500 text-white' : 'bg-gray-800 text-gray-300'
          }`}>
            {active ? '✏️ Editing' : 'Click to edit'}
          </span>
        </div>
      </div>
    )
  }

  // ─── Render ──────────────────────────────────────────────────────────────────

  // Loading overlay for edit mode
  if (isEdit && loadState === 'loading') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-400">Loading recipe…</p>
        </div>
      </div>
    )
  }

  if (isEdit && loadState === 'error') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
            <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-white">Failed to load recipe</p>
            <p className="text-sm text-gray-400 mt-1">{loadError}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
            {loadError?.includes('Seed Database') && (
              <Link
                to="/admin/seed"
                className="px-4 py-2 bg-green-700 hover:bg-green-600 text-white text-sm rounded-xl transition"
              >
                Seed Database
              </Link>
            )}
            <button onClick={() => navigate('/admin/recipes')}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm rounded-xl transition">
              ← Back to recipes
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full overflow-hidden">

      {/* ── LEFT: Full Recipe Preview ─────────────────────────────────────── */}
      <div className="w-[420px] flex-shrink-0 bg-gray-950 border-r border-gray-800 flex flex-col overflow-hidden">

        {/* Topbar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 flex-shrink-0">
          <button type="button" onClick={handleCancel}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <div className="flex items-center gap-3">
            {isDirty && (
              <span className="text-xs text-amber-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Unsaved changes
              </span>
            )}
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              form.is_published
                ? 'bg-green-500/20 text-green-400'
                : 'bg-gray-800 text-gray-500'
            }`}>
              {form.is_published ? 'Published' : 'Draft'}
            </span>
          </div>
        </div>

        {/* Scrollable recipe preview */}
        <div className="flex-1 overflow-y-auto">

          {/* Hero image */}
          <EditZone idx={3}>
            {form.hero_image_url && !heroImageBroken ? (
              <img 
                src={form.hero_image_url} 
                alt={form.title || 'Recipe'} 
                className="w-full aspect-video object-cover" 
                onError={() => setHeroImageBroken(true)}
              />
            ) : (
              <div className="w-full aspect-video bg-gray-800 flex flex-col items-center justify-center gap-2 p-4 text-center">
                <span className="text-4xl opacity-20">🍛</span>
                <span className="text-xs text-gray-400">
                  {heroImageBroken ? '❌ Hero image URL is broken or failing to load' : 'No hero image'}
                </span>
              </div>
            )}
          </EditZone>

          <div className="px-5 py-4 space-y-4">

            {/* Badges */}
            <EditZone idx={1} className="p-1 -mx-1">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: form.diet_type, color: 'bg-green-500/20 text-green-400' },
                  { label: form.cuisine.replace(/-/g, ' '), color: 'bg-purple-500/20 text-purple-400' },
                  { label: form.meal_type, color: 'bg-blue-500/20 text-blue-400' },
                  { label: form.difficulty, color: 'bg-gray-700 text-gray-400' },
                  ...(form.is_featured ? [{ label: 'Featured', color: 'bg-saffron-500/20 text-saffron-400' }] : []),
                  ...(form.is_sponsored ? [{ label: 'Sponsored', color: 'bg-pink-500/20 text-pink-400' }] : []),
                ].map((b, i) => (
                  <span key={i} className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${b.color}`}>{b.label}</span>
                ))}
              </div>
            </EditZone>

            {/* Title + description */}
            <EditZone idx={0} className="p-2 -mx-2">
              <div>
                <h1 className="text-xl font-bold text-white leading-tight">
                  {form.title || <span className="text-gray-600 italic">Untitled Recipe</span>}
                </h1>
                {form.excerpt && <p className="text-sm text-saffron-400 mt-1">{form.excerpt}</p>}
                {form.description && <p className="text-sm text-gray-400 mt-2 leading-relaxed">{form.description}</p>}
              </div>
            </EditZone>

            {/* Time & servings stats */}
            <EditZone idx={1} className="p-1 -mx-1">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Prep', value: `${form.prep_time_minutes} min` },
                  { label: 'Cook', value: `${form.cook_time_minutes} min` },
                  { label: 'Total', value: `${totalTime} min` },
                  { label: 'Serves', value: `${form.servings} ${form.servings_unit}` },
                ].map(s => (
                  <div key={s.label} className="bg-gray-900 rounded-lg p-2 text-center border border-gray-800">
                    <p className="text-xs text-gray-500">{s.label}</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{s.value}</p>
                  </div>
                ))}
              </div>
            </EditZone>

            {/* Ingredients */}
            <EditZone idx={4} className="p-2 -mx-2">
              <div>
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  🥘 Ingredients
                  <span className="text-xs font-normal text-gray-500">
                    ({form.ingredients.filter(i => i.ingredient_name).length})
                  </span>
                </h3>
                {form.ingredients.some(i => i.ingredient_name) ? (
                  <ul className="space-y-1">
                    {form.ingredients.filter(i => i.ingredient_name).map((ing, i) => (
                      <li key={i} className="flex items-baseline gap-1.5 text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-saffron-500 mt-1.5 shrink-0" />
                        <span className="text-saffron-300 font-medium shrink-0">{ing.quantity} {ing.unit}</span>
                        <span className="text-gray-300">{ing.ingredient_name}</span>
                        {ing.notes && <span className="text-gray-600 text-xs">({ing.notes})</span>}
                        {ing.is_optional && <span className="text-gray-600 text-xs">optional</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-600 italic">No ingredients yet</p>
                )}
              </div>
            </EditZone>

            {/* Instructions */}
            <EditZone idx={5} className="p-2 -mx-2">
              <div>
                <h3 className="text-sm font-bold text-white mb-2">👨‍🍳 Instructions</h3>
                {form.steps.some(s => s.description) ? (
                  <ol className="space-y-3">
                    {form.steps.filter(s => s.description).map((s, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-saffron-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div className="flex-1">
                          {s.title && <p className="text-sm font-semibold text-white">{s.title}</p>}
                          <p className="text-sm text-gray-400 leading-relaxed">{s.description}</p>
                          {s.duration_minutes && (
                            <p className="text-xs text-gray-600 mt-1">⏱ {s.duration_minutes} min</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-gray-600 italic">No steps yet</p>
                )}
              </div>
            </EditZone>

            {/* Tips */}
            {(form.tips.some(t => t) || form.faqs.some(f => f.question) || form.storage_instructions) && (
              <EditZone idx={6} className="p-2 -mx-2">
                <div className="space-y-3">
                  {form.tips.some(t => t) && (
                    <div>
                      <h3 className="text-sm font-bold text-white mb-1.5">💡 Chef's Tips</h3>
                      <ul className="space-y-1">
                        {form.tips.filter(t => t).map((tip, i) => (
                          <li key={i} className="flex gap-2 text-sm text-gray-400">
                            <span className="text-saffron-500 shrink-0">•</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {form.faqs.some(f => f.question) && (
                    <div>
                      <h3 className="text-sm font-bold text-white mb-1.5">❓ FAQs</h3>
                      <div className="space-y-2">
                        {form.faqs.filter(f => f.question).map((faq, i) => (
                          <div key={i}>
                            <p className="text-sm font-medium text-gray-300">{faq.question}</p>
                            <p className="text-sm text-gray-500">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {form.storage_instructions && (
                    <div>
                      <h3 className="text-sm font-bold text-white mb-1">📦 Storage</h3>
                      <p className="text-sm text-gray-400">{form.storage_instructions}</p>
                    </div>
                  )}
                </div>
              </EditZone>
            )}

            {/* Nutrition */}
            {form.nutrition?.calories && (
              <EditZone idx={7} className="p-2 -mx-2">
                <div>
                  <h3 className="text-sm font-bold text-white mb-2">🥗 Nutrition <span className="text-xs font-normal text-gray-500">per {form.nutrition.serving_size}</span></h3>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { label: 'Calories', value: form.nutrition.calories, unit: 'kcal' },
                      { label: 'Protein', value: form.nutrition.protein_g, unit: 'g' },
                      { label: 'Carbs', value: form.nutrition.carbohydrates_g, unit: 'g' },
                      { label: 'Fat', value: form.nutrition.fat_g, unit: 'g' },
                    ].filter(n => n.value).map(n => (
                      <div key={n.label} className="bg-gray-900 rounded-lg p-2 text-center border border-gray-800">
                        <p className="text-xs text-gray-500">{n.label}</p>
                        <p className="text-sm font-bold text-white">{n.value}<span className="text-xs font-normal text-gray-500">{n.unit}</span></p>
                      </div>
                    ))}
                  </div>
                </div>
              </EditZone>
            )}

            {/* SEO */}
            <EditZone idx={8} className="p-2 -mx-2">
              <div>
                <h3 className="text-sm font-bold text-white mb-1">🔍 SEO</h3>
                <p className="text-xs text-blue-400 line-clamp-1">{form.meta_title || form.title || 'No meta title'}</p>
                {form.meta_description && <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{form.meta_description}</p>}
                <p className="text-xs text-gray-600 mt-1 font-mono">/{form.slug || 'slug'}</p>
              </div>
            </EditZone>

          </div>
        </div>

        {/* Save bar */}
        <div className="flex-shrink-0 p-3 border-t border-gray-800 space-y-2">
          {error && <p className="text-xs text-red-400 px-1">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => handleSave(false)} disabled={saving}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white transition">
              {saving ? 'Saving…' : 'Save Draft'}
            </button>
            <button type="button" onClick={() => handleSave(true)} disabled={saving}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-saffron-500 hover:bg-saffron-600 disabled:opacity-50 text-white transition">
              {saving ? 'Saving…' : form.is_published ? 'Update' : 'Publish'}
            </button>
          </div>
        </div>
      </div>

      {/* ── RIGHT: Edit Form ───────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto bg-gray-950 border-r border-gray-800">
        <div className="max-w-2xl mx-auto px-8 py-8">
          
          {/* Top Warning Banner */}
          {liveScore < 80 && (
            <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-center justify-between gap-4 text-xs">
              <div className="flex gap-2.5">
                <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <h4 className="font-bold text-yellow-400">Recipe Quality Alert</h4>
                  <p className="text-gray-400 mt-0.5 leading-relaxed">
                    This recipe is missing critical data to be fully publish-ready (Score: {liveScore}/100).
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mb-6">
            <span className="text-xl">{['📝','🏷️','📂','🖼️','🥘','👨‍🍳','💡','🥗','🔍'][step]}</span>
            <h2 className="text-lg font-semibold text-white">{STEPS_CONFIG[step]?.label}</h2>
            <span className="ml-auto text-xs text-gray-600">{step + 1} / {STEPS_CONFIG.length}</span>
          </div>

          {currentPanel}

          <div className="flex justify-between mt-10 pt-6 border-t border-gray-800">
            <button type="button" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
              className="px-5 py-2.5 rounded-xl text-sm font-medium bg-gray-800 hover:bg-gray-700 text-white disabled:opacity-30 transition">
              ← Prev
            </button>
            <button type="button" onClick={() => setStep(s => Math.min(STEPS_CONFIG.length - 1, s + 1))} disabled={step === STEPS_CONFIG.length - 1}
              className="px-5 py-2.5 rounded-xl text-sm font-medium bg-gray-800 hover:bg-gray-700 text-white disabled:opacity-30 transition">
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* ── RIGHT SIDEBAR: Quality Assistant ───────────────────────────────── */}
      <div className="w-[320px] flex-shrink-0 bg-gray-950 overflow-y-auto p-6 hidden lg:block border-l border-gray-850">
        <h3 className="font-bold text-sm text-white mb-4">Recipe Quality</h3>
        <RecipeQualityAssistant
          form={form}
          heroImageBroken={heroImageBroken}
          onNavigateToStep={setStep}
          onTriggerAiAction={handleTriggerAiAction}
          runningAiKey={runningAiKey}
        />
      </div>

    </div>
  )
}
