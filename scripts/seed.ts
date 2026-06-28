/**
 * RasoiSetu — Supabase Seed Script
 * Run: npx tsx scripts/seed.ts
 */
import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { MOCK_RECIPES } from '../src/services/mockData'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

function loadEnv() {
  const envPath = resolve(root, '.env')
  if (!existsSync(envPath)) return {}
  const lines = readFileSync(envPath, 'utf8').split('\n')
  const env: Record<string, string> = {}
  for (const line of lines) {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) env[m[1].trim()] = m[2].trim()
  }
  return env
}

const env = { ...loadEnv(), ...process.env }
const SUPABASE_URL = env.VITE_SUPABASE_URL
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env')
  process.exit(1)
}

const db = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
})

// ── helpers ──────────────────────────────────────────────────────────────────

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function log(msg: string) { process.stdout.write(msg + '\n') }

async function upsertCategories() {
  const rows = [
    { name: 'Vegetarian',       slug: 'vegetarian',       display_order: 1  },
    { name: 'Non-Vegetarian',   slug: 'non-vegetarian',   display_order: 2  },
    { name: 'Breakfast',        slug: 'breakfast',        display_order: 3  },
    { name: 'Lunch',            slug: 'lunch',            display_order: 4  },
    { name: 'Dinner',           slug: 'dinner',           display_order: 5  },
    { name: 'Snacks',           slug: 'snacks',           display_order: 6  },
    { name: 'Street Food',      slug: 'street-food',      display_order: 7  },
    { name: 'Desserts',         slug: 'desserts',         display_order: 8  },
    { name: 'Drinks',           slug: 'drinks',           display_order: 9  },
    { name: 'Healthy',          slug: 'healthy',          display_order: 10 },
    { name: 'Quick Recipes',    slug: 'quick-recipes',    display_order: 11 },
    { name: 'Festival Recipes', slug: 'festival-recipes', display_order: 12 },
    { name: 'Kids Recipes',     slug: 'kids-recipes',     display_order: 13 },
    { name: 'Seasonal',         slug: 'seasonal-recipes', display_order: 14 },
    { name: 'Punjabi',          slug: 'punjabi',          display_order: 20 },
    { name: 'Gujarati',         slug: 'gujarati',         display_order: 21 },
    { name: 'Maharashtrian',    slug: 'maharashtrian',    display_order: 22 },
    { name: 'South Indian',     slug: 'south-indian',     display_order: 23 },
    { name: 'Bengali',          slug: 'bengali',          display_order: 24 },
    { name: 'Rajasthani',       slug: 'rajasthani',       display_order: 25 },
    { name: 'Goan',             slug: 'goan',             display_order: 26 },
    { name: 'Hyderabadi',       slug: 'hyderabadi',       display_order: 27 },
    { name: 'Kashmiri',         slug: 'kashmiri',         display_order: 28 },
    { name: 'Kerala',           slug: 'kerala',           display_order: 29 },
  ]
  const { error } = await db.from('categories').upsert(rows, { onConflict: 'slug' })
  if (error) throw new Error(`categories: ${error.message}`)
  log(`  ✓ ${rows.length} categories`)
}

async function fetchCategoryMap(): Promise<Record<string, string>> {
  const { data, error } = await db.from('categories').select('id, slug')
  if (error) throw error
  return Object.fromEntries((data ?? []).map((c: any) => [c.slug, c.id]))
}

async function upsertTags(tagNames: string[]): Promise<Record<string, string>> {
  if (!tagNames.length) return {}
  const rows = tagNames.map(name => ({ name, slug: slugify(name) }))
  const { error } = await db.from('tags').upsert(rows, { onConflict: 'slug' })
  if (error) throw new Error(`tags: ${error.message}`)
  const { data } = await db.from('tags').select('id, slug').in('slug', rows.map(r => r.slug))
  return Object.fromEntries((data ?? []).map((t: any) => [t.slug, t.id]))
}

// Map mock category IDs (c1–c17) → slugs
const MOCK_CAT_SLUG: Record<string, string> = {
  c1: 'vegetarian', c2: 'non-vegetarian', c3: 'breakfast',
  c4: 'lunch', c5: 'dinner', c6: 'snacks', c7: 'street-food',
  c8: 'desserts', c9: 'drinks', c10: 'healthy', c11: 'quick-recipes',
  c12: 'festival-recipes', c15: 'punjabi', c16: 'hyderabadi', c17: 'south-indian',
}

async function seedRecipe(recipe: any, catMap: Record<string, string>) {
  // 1. Upsert core recipe row (skip id — let Supabase generate UUID)
  const { data: row, error: recErr } = await db.from('recipes').upsert({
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

  if (recErr) throw new Error(`recipe ${recipe.slug}: ${recErr.message}`)
  const rid = row.id

  // 2. Clear old relations
  await Promise.all([
    db.from('recipe_categories').delete().eq('recipe_id', rid),
    db.from('recipe_tags').delete().eq('recipe_id', rid),
    db.from('recipe_ingredients').delete().eq('recipe_id', rid),
    db.from('recipe_steps').delete().eq('recipe_id', rid),
    db.from('recipe_tips').delete().eq('recipe_id', rid),
    db.from('recipe_faqs').delete().eq('recipe_id', rid),
    db.from('recipe_nutrition').delete().eq('recipe_id', rid),
  ])

  // 3. Categories
  const catIds = (recipe.categories ?? [])
    .map((c: any) => catMap[MOCK_CAT_SLUG[c.id] ?? c.slug])
    .filter(Boolean)
  if (catIds.length) {
    await db.from('recipe_categories').insert(catIds.map((category_id: string) => ({ recipe_id: rid, category_id })))
  }

  // 4. Tags
  const tagNames: string[] = (recipe.tags ?? []).map((t: any) => t.name)
  if (tagNames.length) {
    const tagMap = await upsertTags(tagNames)
    const tagIds = tagNames.map(n => tagMap[slugify(n)]).filter(Boolean)
    if (tagIds.length) {
      await db.from('recipe_tags').insert(tagIds.map((tag_id: string) => ({ recipe_id: rid, tag_id })))
    }
  }

  // 5. Ingredients
  if ((recipe.ingredients ?? []).length) {
    await db.from('recipe_ingredients').insert(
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

  // 6. Steps
  if ((recipe.steps ?? []).length) {
    await db.from('recipe_steps').insert(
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

  // 7. Tips
  const tips: string[] = (recipe.tips ?? []).map((t: any) =>
    typeof t === 'string' ? t : t.tip
  ).filter(Boolean)
  if (tips.length) {
    await db.from('recipe_tips').insert(
      tips.map((tip, i) => ({ recipe_id: rid, tip, display_order: i }))
    )
  }

  // 8. FAQs
  if ((recipe.faqs ?? []).length) {
    await db.from('recipe_faqs').insert(
      recipe.faqs.map((f: any, i: number) => ({
        recipe_id: rid,
        question: f.question,
        answer: f.answer,
        display_order: i,
      }))
    )
  }

  // 9. Nutrition
  if (recipe.nutrition) {
    await db.from('recipe_nutrition').insert({ ...recipe.nutrition, recipe_id: rid, id: undefined })
  }
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  log('\n🌱 RasoiSetu Seed Script\n')

  log('📂 Upserting categories…')
  await upsertCategories()

  const catMap = await fetchCategoryMap()
  log(`  ✓ Category map: ${Object.keys(catMap).length} slugs`)

  log(`\n🍛 Seeding ${MOCK_RECIPES.length} recipes…`)
  let ok = 0, fail = 0
  for (const recipe of MOCK_RECIPES) {
    try {
      await seedRecipe(recipe, catMap)
      log(`  ✓ ${recipe.title}`)
      ok++
    } catch (e: any) {
      log(`  ✗ ${recipe.slug}: ${e.message}`)
      fail++
    }
  }

  log(`\n✅ Done — ${ok} seeded, ${fail} failed\n`)
}

main().catch(err => { console.error(err); process.exit(1) })
