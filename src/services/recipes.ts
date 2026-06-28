import { supabase } from '@/lib/supabase'
import type { Recipe, PaginatedResponse, SearchFilters } from '@/types'
import { RECIPES_PER_PAGE } from '@/utils/constants'
import { MOCK_RECIPES } from './mockData'

const RECIPE_SELECT = `
  *,
  author:profiles(id, full_name, avatar_url),
  categories(*),
  tags(*),
  ingredients:recipe_ingredients(*),
  steps:recipe_steps(*),
  nutrition:recipe_nutrition(*),
  tips:recipe_tips(*),
  faqs:recipe_faqs(*),
  variations:recipe_variations(*)
`

const RECIPE_CARD_SELECT = `
  id, title, slug, description, excerpt,
  hero_image_url, prep_time_minutes, cook_time_minutes, total_time_minutes,
  servings, servings_unit, difficulty, diet_type, meal_type, cuisine,
  is_featured, is_sponsored, average_rating, review_count, view_count,
  published_at, created_at,
  author:profiles(id, full_name, avatar_url),
  tags(id, name, slug)
`

// --- Mock Data Fallbacks ---

function mockFeatured(limit: number): Recipe[] {
  return MOCK_RECIPES.filter(r => r.is_featured).slice(0, limit)
}

function mockLatest(limit: number): Recipe[] {
  return [...MOCK_RECIPES].sort((a, b) => b.id.localeCompare(a.id)).slice(0, limit)
}

function mockPopular(limit: number): Recipe[] {
  return [...MOCK_RECIPES].sort((a, b) => (b.view_count || 0) - (a.view_count || 0)).slice(0, limit)
}

function mockBySlug(slug: string): Recipe | null {
  return MOCK_RECIPES.find(r => r.slug === slug) || null
}

function mockSearch(filters: SearchFilters): PaginatedResponse<Recipe> {
  let list = [...MOCK_RECIPES]
  const { query, cuisine, mealType, dietType, difficulty, maxTime, minRating, page = 1, limit = RECIPES_PER_PAGE } = filters

  if (query) {
    const q = query.toLowerCase()
    list = list.filter(r => r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q))
  }
  if (cuisine)    list = list.filter(r => r.cuisine === cuisine)
  if (mealType)   list = list.filter(r => r.meal_type === mealType)
  if (dietType)   list = list.filter(r => r.diet_type === dietType)
  if (difficulty) list = list.filter(r => r.difficulty === difficulty)
  if (maxTime)    list = list.filter(r => r.total_time_minutes <= maxTime)
  if (minRating)  list = list.filter(r => r.average_rating >= minRating)

  const from = (page - 1) * limit
  const to = from + limit
  return { data: list.slice(from, to), count: list.length, page, limit, hasMore: to < list.length }
}

function mockByCategory(categorySlug: string, page = 1, limit = RECIPES_PER_PAGE): PaginatedResponse<Recipe> {
  const list = MOCK_RECIPES.filter(r => r.categories?.some(c => c.slug === categorySlug))
  const from = (page - 1) * limit
  const to = from + limit
  return { data: list.slice(from, to), count: list.length, page, limit, hasMore: to < list.length }
}

function mockRelated(recipeId: string, cuisine: string, mealType: string, limit = 4): Recipe[] {
  return MOCK_RECIPES
    .filter(r => r.id !== recipeId && (r.cuisine === cuisine || r.meal_type === mealType))
    .sort((a, b) => b.average_rating - a.average_rating)
    .slice(0, limit)
}

// --- Active API Methods with Transparent Mock Fallbacks ---
// When Supabase DB is empty (migrations not yet run), all functions fall back to mock data.

export async function getFeaturedRecipes(limit = 6): Promise<Recipe[]> {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(RECIPE_CARD_SELECT)
      .eq('is_published', true)
      .eq('is_featured', true)
      .order('published_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    if (!data || data.length === 0) return mockFeatured(limit)
    return data as unknown as Recipe[]
  } catch (err) {
    console.warn('[RasoiSetu] Supabase unavailable — using mock data.', err)
    return mockFeatured(limit)
  }
}

export async function getLatestRecipes(limit = 12): Promise<Recipe[]> {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(RECIPE_CARD_SELECT)
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    if (!data || data.length === 0) return mockLatest(limit)
    return data as unknown as Recipe[]
  } catch (err) {
    console.warn('[RasoiSetu] Supabase unavailable — using mock data.', err)
    return mockLatest(limit)
  }
}

export async function getPopularRecipes(limit = 8): Promise<Recipe[]> {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(RECIPE_CARD_SELECT)
      .eq('is_published', true)
      .order('view_count', { ascending: false })
      .limit(limit)

    if (error) throw error
    if (!data || data.length === 0) return mockPopular(limit)
    return data as unknown as Recipe[]
  } catch (err) {
    console.warn('[RasoiSetu] Supabase unavailable — using mock data.', err)
    return mockPopular(limit)
  }
}

export async function getRecipeBySlug(slug: string): Promise<Recipe | null> {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(RECIPE_SELECT)
      .eq('slug', slug)
      .eq('is_published', true)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return mockBySlug(slug)
      throw error
    }

    if (!data) return mockBySlug(slug)

    // Increment view count (fire-and-forget)
    try {
      supabase.rpc('increment_recipe_views', { recipe_id: data.id }).then(null, () => {})
    } catch {}

    return data as unknown as Recipe
  } catch (err) {
    console.warn(`[RasoiSetu] Slug fetch failed for "${slug}" — using mock.`, err)
    return mockBySlug(slug)
  }
}

export async function searchRecipes(filters: SearchFilters): Promise<PaginatedResponse<Recipe>> {
  const { query, cuisine, mealType, dietType, difficulty, maxTime, minRating, page = 1, limit = RECIPES_PER_PAGE } = filters

  try {
    const from = (page - 1) * limit
    const to = from + limit - 1

    let q = supabase
      .from('recipes')
      .select(RECIPE_CARD_SELECT, { count: 'exact' })
      .eq('is_published', true)
      .range(from, to)

    if (query)      q = q.or(`title.ilike.%${query}%,description.ilike.%${query}%`)
    if (cuisine)    q = q.eq('cuisine', cuisine)
    if (mealType)   q = q.eq('meal_type', mealType)
    if (dietType)   q = q.eq('diet_type', dietType)
    if (difficulty) q = q.eq('difficulty', difficulty)
    if (maxTime)    q = q.lte('total_time_minutes', maxTime)
    if (minRating)  q = q.gte('average_rating', minRating)

    const { data, error, count } = await q.order('published_at', { ascending: false })

    if (error) throw error
    if (!data || data.length === 0) return mockSearch(filters)

    const total = count ?? 0
    return { data: data as unknown as Recipe[], count: total, page, limit, hasMore: from + limit < total }
  } catch (err) {
    console.warn('[RasoiSetu] Search failed — using mock.', err)
    return mockSearch(filters)
  }
}

export async function getRecipesByCategory(
  categorySlug: string,
  page = 1,
  limit = RECIPES_PER_PAGE
): Promise<PaginatedResponse<Recipe>> {
  try {
    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data, error, count } = await supabase
      .from('recipes')
      .select(`${RECIPE_CARD_SELECT}, categories!inner(slug)`, { count: 'exact' })
      .eq('is_published', true)
      .eq('categories.slug', categorySlug)
      .order('published_at', { ascending: false })
      .range(from, to)

    if (error) throw error
    const total = count ?? 0
    if (total === 0 || !data || data.length === 0) return mockByCategory(categorySlug, page, limit)

    return { data: data as unknown as Recipe[], count: total, page, limit, hasMore: from + limit < total }
  } catch (err) {
    console.warn(`[RasoiSetu] Category fetch for "${categorySlug}" failed — using mock.`, err)
    return mockByCategory(categorySlug, page, limit)
  }
}

export async function getRelatedRecipes(
  recipeId: string,
  cuisine: string,
  mealType: string,
  limit = 4
): Promise<Recipe[]> {
  try {
    const { data, error } = await supabase
      .from('recipes')
      .select(RECIPE_CARD_SELECT)
      .eq('is_published', true)
      .neq('id', recipeId)
      .or(`cuisine.eq.${cuisine},meal_type.eq.${mealType}`)
      .order('average_rating', { ascending: false })
      .limit(limit)

    if (error) throw error
    if (!data || data.length === 0) return mockRelated(recipeId, cuisine, mealType, limit)
    return data as unknown as Recipe[]
  } catch (err) {
    console.warn('[RasoiSetu] Related recipes fetch failed — using mock.', err)
    return mockRelated(recipeId, cuisine, mealType, limit)
  }
}
