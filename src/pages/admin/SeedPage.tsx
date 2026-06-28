import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { useNavigate } from 'react-router-dom'
import { MOCK_RECIPES } from '@/services/mockData'
import { useAuth } from '@/contexts/AuthContext'

function getDb() {
  const url = import.meta.env.VITE_SUPABASE_URL as string
  const key = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY as string
  if (!url || !key) {
    throw new Error(
      'Set VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_ROLE_KEY in .env, then restart the dev server.'
    )
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const MOCK_CAT_SLUG: Record<string, string> = {
  c1: 'vegetarian', c2: 'non-vegetarian', c3: 'breakfast',
  c4: 'lunch', c5: 'dinner', c6: 'snacks', c7: 'street-food',
  c8: 'desserts', c9: 'drinks', c10: 'healthy', c11: 'quick-recipes',
  c12: 'festival-recipes', c15: 'punjabi', c16: 'hyderabadi', c17: 'south-indian',
}

async function upsertCategories() {
  const rows = [
    { name: 'Vegetarian',        slug: 'vegetarian',        display_order: 1  },
    { name: 'Non-Vegetarian',    slug: 'non-vegetarian',    display_order: 2  },
    { name: 'Breakfast',         slug: 'breakfast',         display_order: 3  },
    { name: 'Lunch',             slug: 'lunch',             display_order: 4  },
    { name: 'Dinner',            slug: 'dinner',            display_order: 5  },
    { name: 'Snacks',            slug: 'snacks',            display_order: 6  },
    { name: 'Street Food',       slug: 'street-food',       display_order: 7  },
    { name: 'Desserts',          slug: 'desserts',          display_order: 8  },
    { name: 'Drinks',            slug: 'drinks',            display_order: 9  },
    { name: 'Healthy',           slug: 'healthy',           display_order: 10 },
    { name: 'Quick Recipes',     slug: 'quick-recipes',     display_order: 11 },
    { name: 'Festival Recipes',  slug: 'festival-recipes',  display_order: 12 },
    { name: 'Kids Recipes',      slug: 'kids-recipes',      display_order: 13 },
    { name: 'Seasonal',          slug: 'seasonal-recipes',  display_order: 14 },
    { name: 'Punjabi',           slug: 'punjabi',           display_order: 20 },
    { name: 'Gujarati',          slug: 'gujarati',          display_order: 21 },
    { name: 'Maharashtrian',     slug: 'maharashtrian',     display_order: 22 },
    { name: 'South Indian',      slug: 'south-indian',      display_order: 23 },
    { name: 'Bengali',           slug: 'bengali',           display_order: 24 },
    { name: 'Rajasthani',        slug: 'rajasthani',        display_order: 25 },
    { name: 'Goan',              slug: 'goan',              display_order: 26 },
    { name: 'Hyderabadi',        slug: 'hyderabadi',        display_order: 27 },
    { name: 'Kashmiri',          slug: 'kashmiri',          display_order: 28 },
    { name: 'Kerala',            slug: 'kerala',            display_order: 29 },
  ]
  const { error } = await getDb().from('categories').upsert(rows, { onConflict: 'slug' })
  if (error) throw new Error(`categories: ${error.message}`)
  return rows.length
}

async function fetchCategoryMap(): Promise<Record<string, string>> {
  const { data, error } = await getDb().from('categories').select('id, slug')
  if (error) throw error
  return Object.fromEntries((data ?? []).map((c: any) => [c.slug, c.id]))
}

async function upsertTags(tagNames: string[]): Promise<Record<string, string>> {
  if (!tagNames.length) return {}
  const rows = tagNames.map(name => ({ name, slug: slugify(name) }))
  await getDb().from('tags').upsert(rows, { onConflict: 'slug' })
  const { data } = await getDb().from('tags').select('id, slug').in('slug', rows.map(r => r.slug))
  return Object.fromEntries((data ?? []).map((t: any) => [t.slug, t.id]))
}

async function seedRecipe(recipe: any, catMap: Record<string, string>) {
  const { data: row, error: recErr } = await getDb().from('recipes').upsert({
    title: recipe.title,
    slug: recipe.slug,
    description: recipe.description,
    excerpt: recipe.excerpt ?? '',
    hero_image_url: recipe.hero_image_url ?? null,
    gallery_images: recipe.gallery_images ?? [],
    prep_time_minutes: recipe.prep_time_minutes ?? 0,
    cook_time_minutes: recipe.cook_time_minutes ?? 0,
    total_time_minutes: recipe.total_time_minutes ?? 0,
    servings: recipe.servings ?? 4,
    servings_unit: recipe.servings_unit ?? 'servings',
    difficulty: recipe.difficulty ?? 'medium',
    diet_type: recipe.diet_type ?? 'vegetarian',
    meal_type: recipe.meal_type ?? 'lunch',
    cuisine: recipe.cuisine ?? 'pan-indian',
    allergens: recipe.allergens ?? [],
    storage_instructions: recipe.storage_instructions ?? null,
    reheating_instructions: recipe.reheating_instructions ?? null,
    is_featured: recipe.is_featured ?? false,
    is_published: recipe.is_published ?? true,
    is_sponsored: recipe.is_sponsored ?? false,
    view_count: recipe.view_count ?? 0,
    average_rating: recipe.average_rating ?? 0,
    review_count: recipe.review_count ?? 0,
    meta_title: recipe.meta_title ?? null,
    meta_description: recipe.meta_description ?? null,
    og_image_url: recipe.og_image_url ?? null,
    canonical_url: recipe.canonical_url ?? null,
    published_at: recipe.published_at ?? recipe.created_at ?? new Date().toISOString(),
  }, { onConflict: 'slug' }).select('id').single()

  if (recErr) throw new Error(recErr.message)
  const rid = row.id

  await Promise.all([
    getDb().from('recipe_categories').delete().eq('recipe_id', rid),
    getDb().from('recipe_tags').delete().eq('recipe_id', rid),
    getDb().from('recipe_ingredients').delete().eq('recipe_id', rid),
    getDb().from('recipe_steps').delete().eq('recipe_id', rid),
    getDb().from('recipe_tips').delete().eq('recipe_id', rid),
    getDb().from('recipe_faqs').delete().eq('recipe_id', rid),
    getDb().from('recipe_nutrition').delete().eq('recipe_id', rid),
  ])

  const catIds = (recipe.categories ?? [])
    .map((c: any) => catMap[MOCK_CAT_SLUG[c.id] ?? c.slug])
    .filter(Boolean)
  if (catIds.length) {
    await getDb().from('recipe_categories').insert(catIds.map((category_id: string) => ({ recipe_id: rid, category_id })))
  }

  const tagNames: string[] = (recipe.tags ?? []).map((t: any) => t.name)
  if (tagNames.length) {
    const tagMap = await upsertTags(tagNames)
    const tagIds = tagNames.map(n => tagMap[slugify(n)]).filter(Boolean)
    if (tagIds.length) {
      await getDb().from('recipe_tags').insert(tagIds.map((tag_id: string) => ({ recipe_id: rid, tag_id })))
    }
  }

  if ((recipe.ingredients ?? []).length) {
    await getDb().from('recipe_ingredients').insert(
      recipe.ingredients.map((ing: any, i: number) => ({
        recipe_id: rid,
        ingredient_name: ing.ingredient_name,
        quantity: ing.quantity ?? null,
        unit: ing.unit ?? null,
        notes: ing.notes ?? null,
        group_name: ing.group_name ?? null,
        is_optional: ing.is_optional ?? false,
        display_order: i,
      }))
    )
  }

  if ((recipe.steps ?? []).length) {
    await getDb().from('recipe_steps').insert(
      recipe.steps.map((s: any, i: number) => ({
        recipe_id: rid,
        step_number: i + 1,
        title: s.title ?? null,
        description: s.description,
        image_url: s.image_url ?? null,
        duration_minutes: s.duration_minutes ?? null,
        tips: s.tips ?? null,
      }))
    )
  }

  const tips: string[] = (recipe.tips ?? []).map((t: any) =>
    typeof t === 'string' ? t : t.tip
  ).filter(Boolean)
  if (tips.length) {
    await getDb().from('recipe_tips').insert(
      tips.map((tip, i) => ({ recipe_id: rid, tip, display_order: i }))
    )
  }

  if ((recipe.faqs ?? []).length) {
    await getDb().from('recipe_faqs').insert(
      recipe.faqs.map((f: any, i: number) => ({
        recipe_id: rid, question: f.question, answer: f.answer, display_order: i,
      }))
    )
  }

  if (recipe.nutrition) {
    const { id: _id, recipe_id: _rid, ...nutr } = recipe.nutrition as any
    await getDb().from('recipe_nutrition').insert({ ...nutr, recipe_id: rid })
  }
}

// ── Component ──────────────────────────────────────────────────────────────────
type LogEntry = { text: string; type: 'info' | 'ok' | 'err' | 'head' }

export default function SeedPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [log, setLog] = useState<LogEntry[]>([])

  if (profile && !profile.is_admin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500 text-lg">Access denied — admins only.</p>
      </div>
    )
  }

  function push(text: string, type: LogEntry['type'] = 'info') {
    setLog(prev => [...prev, { text, type }])
  }

  async function runSeed() {
    setRunning(true)
    setDone(false)
    setLog([])

    try {
      push('🌱 Starting RasoiSetu seed…', 'head')

      push('📂 Upserting categories…', 'info')
      const catCount = await upsertCategories()
      push(`  ✓ ${catCount} categories upserted`, 'ok')

      const catMap = await fetchCategoryMap()
      push(`  ✓ Category map: ${Object.keys(catMap).length} slugs`, 'ok')

      push(`\n🍛 Seeding ${MOCK_RECIPES.length} recipes…`, 'head')
      let ok = 0, fail = 0

      for (const recipe of MOCK_RECIPES) {
        try {
          await seedRecipe(recipe, catMap)
          push(`  ✓ ${recipe.title}`, 'ok')
          ok++
        } catch (e: any) {
          push(`  ✗ ${recipe.slug}: ${e.message}`, 'err')
          fail++
        }
      }

      push(`\n✅ Done — ${ok} seeded, ${fail} failed`, 'head')
      setDone(true)
    } catch (e: any) {
      push(`\n💥 Fatal: ${e.message}`, 'err')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/admin')}
            className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            ← Admin
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            🌱 Seed Database
          </h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 mb-6">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This will populate Supabase with all <strong>{MOCK_RECIPES.length} recipes</strong> from
            mockData.ts — including ingredients, steps, tips, FAQs, nutrition and categories.
            Safe to re-run (uses upsert).
          </p>

          <div className="flex gap-3">
            <button
              onClick={runSeed}
              disabled={running}
              className="px-6 py-2.5 bg-saffron-500 hover:bg-saffron-600 disabled:bg-saffron-300 text-white font-semibold rounded-xl transition"
            >
              {running ? '⏳ Seeding…' : '🚀 Run Seed'}
            </button>
            {done && (
              <button
                onClick={() => navigate('/admin/recipes')}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition"
              >
                View Recipes →
              </button>
            )}
          </div>
        </div>

        {log.length > 0 && (
          <div className="bg-gray-900 rounded-2xl p-4 font-mono text-sm overflow-auto max-h-[60vh]">
            {log.map((entry, i) => (
              <div
                key={i}
                className={
                  entry.type === 'ok'   ? 'text-green-400' :
                  entry.type === 'err'  ? 'text-red-400' :
                  entry.type === 'head' ? 'text-saffron-400 font-bold mt-2' :
                  'text-gray-300'
                }
              >
                {entry.text}
              </div>
            ))}
            {running && (
              <div className="text-gray-500 animate-pulse mt-1">▋</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
