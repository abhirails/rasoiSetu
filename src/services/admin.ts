import { supabase } from '@/lib/supabase'
import type { Recipe, RecipeIngredient, RecipeStep, RecipeNutrition, RecipeFaq, Category, Tag } from '@/types'
import { isUuid } from '@/utils/id'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminRecipePayload {
  // Core fields
  title: string
  slug: string
  description: string
  excerpt: string
  hero_image_url: string | null
  gallery_images: string[]
  prep_time_minutes: number
  cook_time_minutes: number
  total_time_minutes: number
  servings: number
  servings_unit: string
  difficulty: string
  diet_type: string
  meal_type: string
  cuisine: string
  is_featured: boolean
  is_published: boolean
  is_sponsored: boolean
  storage_instructions: string | null
  reheating_instructions: string | null
  // SEO
  meta_title: string | null
  meta_description: string | null
  og_image_url: string | null
  canonical_url: string | null
  // Related
  category_ids: string[]
  tag_names: string[]
  ingredients: Omit<RecipeIngredient, 'id' | 'recipe_id'>[]
  steps: Omit<RecipeStep, 'id' | 'recipe_id'>[]
  tips: string[]
  faqs: Omit<RecipeFaq, 'id' | 'recipe_id'>[]
  nutrition: Omit<RecipeNutrition, 'id' | 'recipe_id'> | null
  allergens: string[]
}

export interface AdminRecipeRow {
  id: string
  title: string
  slug: string
  diet_type: string
  meal_type: string
  cuisine: string
  is_published: boolean
  is_featured: boolean
  view_count: number
  average_rating: number
  review_count: number
  hero_image_url: string | null
  created_at: string
  updated_at: string
}

// ─── Image Upload ─────────────────────────────────────────────────────────────

/**
 * Uploads a file to Supabase Storage and returns its public URL.
 * Bucket: recipe-images (must exist + be public in your Supabase project)
 */
export async function uploadRecipeImage(
  file: File,
  folder: 'hero' | 'gallery' | 'steps' = 'hero'
): Promise<string> {
  const ext = file.name.split('.').pop()
  const name = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { error } = await supabase.storage
    .from('recipe-images')
    .upload(name, file, { cacheControl: '31536000', upsert: false })

  if (error) throw new Error(`Image upload failed: ${error.message}`)

  const { data } = supabase.storage.from('recipe-images').getPublicUrl(name)
  return data.publicUrl
}

// ─── Recipe CRUD ──────────────────────────────────────────────────────────────

/** Returns all recipes for the admin table (lightweight columns only). */
export async function adminListRecipes(): Promise<AdminRecipeRow[]> {
  const { data, error } = await supabase
    .from('recipes')
    .select(
      'id,title,slug,diet_type,meal_type,cuisine,is_published,is_featured,view_count,average_rating,review_count,hero_image_url,created_at,updated_at'
    )
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as AdminRecipeRow[]
}

const ADMIN_RECIPE_SELECT = `
  *,
  recipe_categories(categories(*)),
  recipe_tags(tags(*)),
  ingredients:recipe_ingredients(*),
  steps:recipe_steps(*),
  nutrition:recipe_nutrition(*),
  tips:recipe_tips(*),
  faqs:recipe_faqs(*)
`

type AdminRecipeDetailRow = Recipe & {
  recipe_categories?: { categories: Category | null }[]
  recipe_tags?: { tags: Tag | null }[]
}

function mapAdminRecipeRow(row: AdminRecipeDetailRow): Recipe {
  const { recipe_categories, recipe_tags, ...recipe } = row
  return {
    ...recipe,
    categories: (recipe_categories ?? [])
      .map(link => link.categories)
      .filter((c): c is Category => c != null),
    tags: (recipe_tags ?? [])
      .map(link => link.tags)
      .filter((t): t is Tag => t != null),
  }
}

/** Fetches a single recipe with all relations for the editor (by UUID or slug). */
export async function adminGetRecipe(idOrSlug: string): Promise<Recipe> {
  let query = supabase.from('recipes').select(ADMIN_RECIPE_SELECT)
  query = isUuid(idOrSlug) ? query.eq('id', idOrSlug) : query.eq('slug', idOrSlug)

  query = query
    .order('step_number', { foreignTable: 'recipe_steps', ascending: true })
    .order('display_order', { foreignTable: 'recipe_tips', ascending: true })
    .order('display_order', { foreignTable: 'recipe_faqs', ascending: true })

  const { data, error } = await query.single()

  if (error) {
    if (error.code === 'PGRST116' || error.message.includes('invalid input syntax for type uuid')) {
      throw new Error(
        'Recipe not found in the database. Import demo recipes from Admin → Seed Database, or create a new recipe.'
      )
    }
    throw error
  }

  return mapAdminRecipeRow(data as unknown as AdminRecipeDetailRow)
}

/** Creates a new recipe with all related data in one transaction-like sequence. */
export async function adminCreateRecipe(payload: AdminRecipePayload): Promise<string> {
  const now = new Date().toISOString()

  // 1. Insert core recipe row
  const { data: recipe, error: recipeErr } = await supabase
    .from('recipes')
    .insert({
      title: payload.title,
      slug: payload.slug,
      description: payload.description,
      excerpt: payload.excerpt,
      hero_image_url: payload.hero_image_url,
      gallery_images: payload.gallery_images,
      prep_time_minutes: payload.prep_time_minutes,
      cook_time_minutes: payload.cook_time_minutes,
      total_time_minutes: payload.total_time_minutes,
      servings: payload.servings,
      servings_unit: payload.servings_unit,
      difficulty: payload.difficulty,
      diet_type: payload.diet_type,
      meal_type: payload.meal_type,
      cuisine: payload.cuisine,
      is_featured: payload.is_featured,
      is_published: payload.is_published,
      is_sponsored: payload.is_sponsored,
      storage_instructions: payload.storage_instructions,
      reheating_instructions: payload.reheating_instructions,
      meta_title: payload.meta_title,
      meta_description: payload.meta_description,
      og_image_url: payload.og_image_url,
      canonical_url: payload.canonical_url,
      allergens: payload.allergens,
      view_count: 0,
      average_rating: 0,
      review_count: 0,
      status: payload.is_published ? 'published' : 'draft',
      published_at: payload.is_published ? now : null,
    })
    .select('id')
    .single()

  if (recipeErr) throw recipeErr
  const recipeId = recipe.id

  await Promise.all([
    // 2. Category links
    payload.category_ids.length > 0
      ? supabase.from('recipe_categories').insert(
          payload.category_ids.map(cat_id => ({ recipe_id: recipeId, category_id: cat_id }))
        )
      : Promise.resolve(),

    // 3. Tags — upsert then link
    upsertTagsAndLink(recipeId, payload.tag_names),

    // 4. Ingredients
    payload.ingredients.length > 0
      ? supabase.from('recipe_ingredients').insert(
          payload.ingredients.map((ing, i) => ({ ...ing, recipe_id: recipeId, display_order: i }))
        )
      : Promise.resolve(),

    // 5. Steps
    payload.steps.length > 0
      ? supabase.from('recipe_steps').insert(
          payload.steps.map((step, i) => ({ ...step, recipe_id: recipeId, step_number: i + 1 }))
        )
      : Promise.resolve(),

    // 6. Tips
    payload.tips.length > 0
      ? supabase.from('recipe_tips').insert(
          payload.tips.map((tip, i) => ({ recipe_id: recipeId, tip, display_order: i }))
        )
      : Promise.resolve(),

    // 7. FAQs
    payload.faqs.length > 0
      ? supabase.from('recipe_faqs').insert(
          payload.faqs.map((faq, i) => ({ ...faq, recipe_id: recipeId, display_order: i }))
        )
      : Promise.resolve(),

    // 8. Nutrition
    payload.nutrition
      ? supabase.from('recipe_nutrition').insert({ ...payload.nutrition, recipe_id: recipeId })
      : Promise.resolve(),
  ])

  return recipeId
}

/** Updates an existing recipe — replaces all child rows. */
export async function adminUpdateRecipe(
  id: string,
  payload: AdminRecipePayload
): Promise<void> {
  const now = new Date().toISOString()

  // 1. Update core row
  const { error: recipeErr } = await supabase
    .from('recipes')
    .update({
      title: payload.title,
      slug: payload.slug,
      description: payload.description,
      excerpt: payload.excerpt,
      hero_image_url: payload.hero_image_url,
      gallery_images: payload.gallery_images,
      prep_time_minutes: payload.prep_time_minutes,
      cook_time_minutes: payload.cook_time_minutes,
      total_time_minutes: payload.total_time_minutes,
      servings: payload.servings,
      servings_unit: payload.servings_unit,
      difficulty: payload.difficulty,
      diet_type: payload.diet_type,
      meal_type: payload.meal_type,
      cuisine: payload.cuisine,
      is_featured: payload.is_featured,
      is_published: payload.is_published,
      is_sponsored: payload.is_sponsored,
      storage_instructions: payload.storage_instructions,
      reheating_instructions: payload.reheating_instructions,
      meta_title: payload.meta_title,
      meta_description: payload.meta_description,
      og_image_url: payload.og_image_url,
      canonical_url: payload.canonical_url,
      allergens: payload.allergens,
      updated_at: now,
      status: payload.is_published ? 'published' : 'draft',
      published_at: payload.is_published ? now : null,
    })
    .eq('id', id)

  if (recipeErr) throw recipeErr

  // 2. Replace all child rows
  await Promise.all([
    supabase.from('recipe_categories').delete().eq('recipe_id', id),
    supabase.from('recipe_tags').delete().eq('recipe_id', id),
    supabase.from('recipe_ingredients').delete().eq('recipe_id', id),
    supabase.from('recipe_steps').delete().eq('recipe_id', id),
    supabase.from('recipe_tips').delete().eq('recipe_id', id),
    supabase.from('recipe_faqs').delete().eq('recipe_id', id),
    supabase.from('recipe_nutrition').delete().eq('recipe_id', id),
  ])

  await Promise.all([
    payload.category_ids.length > 0
      ? supabase.from('recipe_categories').insert(
          payload.category_ids.map(cat_id => ({ recipe_id: id, category_id: cat_id }))
        )
      : Promise.resolve(),
    upsertTagsAndLink(id, payload.tag_names),
    payload.ingredients.length > 0
      ? supabase.from('recipe_ingredients').insert(
          payload.ingredients.map((ing, i) => ({ ...ing, recipe_id: id, display_order: i }))
        )
      : Promise.resolve(),
    payload.steps.length > 0
      ? supabase.from('recipe_steps').insert(
          payload.steps.map((step, i) => ({ ...step, recipe_id: id, step_number: i + 1 }))
        )
      : Promise.resolve(),
    payload.tips.length > 0
      ? supabase.from('recipe_tips').insert(
          payload.tips.map((tip, i) => ({ recipe_id: id, tip, display_order: i }))
        )
      : Promise.resolve(),
    payload.faqs.length > 0
      ? supabase.from('recipe_faqs').insert(
          payload.faqs.map((faq, i) => ({ ...faq, recipe_id: id, display_order: i }))
        )
      : Promise.resolve(),
    payload.nutrition
      ? supabase.from('recipe_nutrition').insert({ ...payload.nutrition, recipe_id: id })
      : Promise.resolve(),
  ])
}

/** Soft-delete by unpublishing, or hard-delete. */
export async function adminDeleteRecipe(id: string): Promise<void> {
  const { error } = await supabase.from('recipes').delete().eq('id', id)
  if (error) throw error
}

/** Toggle published status. */
export async function adminTogglePublished(id: string, published: boolean): Promise<void> {
  const { error } = await supabase
    .from('recipes')
    .update({ is_published: published, published_at: published ? new Date().toISOString() : null })
    .eq('id', id)
  if (error) throw error
}

// ─── Category helpers ─────────────────────────────────────────────────────────

export async function adminListCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id,name,slug,parent_id,display_order')
    .eq('is_active', true)
    .order('display_order')
  if (error) throw error
  return data ?? []
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

async function upsertTagsAndLink(recipeId: string, tagNames: string[]) {
  if (!tagNames.length) return
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/\s+/g, '-')
    const { data: tag } = await supabase
      .from('tags')
      .upsert({ name, slug }, { onConflict: 'slug' })
      .select('id')
      .single()
    if (tag) {
      await supabase.from('recipe_tags').insert({ recipe_id: recipeId, tag_id: tag.id })
    }
  }
}
