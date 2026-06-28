import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RawRow {
  [key: string]: any
}

// Helper to slugify text
const slugify = (text: string) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Helper to convert boolean-like values
const toBool = (val: any): boolean => {
  if (typeof val === 'boolean') return val
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase()
    return s === 'true' || s === 'yes' || s === '1'
  }
  if (typeof val === 'number') return val !== 0
  return false
}

// Helper to convert number-like values
const toNum = (val: any): number => {
  if (typeof val === 'number') return val
  if (typeof val === 'string') {
    const num = parseFloat(val)
    return isNaN(num) ? 0 : num
  }
  return 0
}

// Helper to parse JSON strings
const parseJson = (val: any): any => {
  if (!val) return {}
  if (typeof val === 'object') return val
  try {
    return JSON.parse(val)
  } catch {
    return {}
  }
}

serve(async (req) => {
  // Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 1. Authorize calling user
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const token = authHeader.replace('Bearer ', '')
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    // User client to verify token
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    })

    const { data: { user }, error: userError } = await userClient.auth.getUser()
    if (userError || !user) {
      return new Response(JSON.stringify({ error: `Unauthorized: ${userError?.message || 'Invalid token'}` }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Admin client with service_role privileges
    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    })

    // Query profiles to confirm is_admin
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (profileError || !profile || !profile.is_admin) {
      return new Response(JSON.stringify({ error: 'Forbidden: Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Parse Body
    const { mode = 'sync', data } = await req.json()
    if (!data || !data.recipes || data.recipes.length === 0) {
      return new Response(JSON.stringify({ error: 'Invalid payload: No recipes provided' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 2. Validate Payload
    const validationErrors: string[] = []
    const recipeSlugs = new Set<string>()

    data.recipes.forEach((r: RawRow, i: number) => {
      const slug = slugify(r.slug || '')
      if (!slug) validationErrors.push(`Recipes[row ${i+2}]: Missing slug.`)
      else recipeSlugs.add(slug)

      if (!r.title) validationErrors.push(`Recipes[row ${i+2}]: Missing title for slug "${slug}".`)
      if (!r.description && !r.long_description) {
        validationErrors.push(`Recipes[row ${i+2}]: Missing description for slug "${slug}".`)
      }
    })

    if (validationErrors.length > 0) {
      return new Response(JSON.stringify({ error: 'Validation failed on backend', details: validationErrors }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 3. Upsert Master Tables
    // -- Cuisines --
    const cuisinesToUpsert: RawRow[] = []
    const cuisinesSet = new Set<string>()
    data.recipes.forEach((r: RawRow) => {
      const name = String(r.cuisine || '').trim()
      if (name) {
        const slug = slugify(name)
        if (!cuisinesSet.has(slug)) {
          cuisinesSet.add(slug)
          cuisinesToUpsert.push({ name, slug, country: 'India' })
        }
      }
    })
    if (cuisinesToUpsert.length > 0) {
      const { error: err } = await adminClient.from('cuisines').upsert(cuisinesToUpsert, { onConflict: 'slug' })
      if (err) throw new Error(`Failed to upsert cuisines: ${err.message}`)
    }

    // -- Categories & Tags (from Categories_Tags sheet) --
    const categoriesToUpsert: RawRow[] = []
    const tagsToUpsert: RawRow[] = []
    const categoriesSet = new Set<string>()
    const tagsSet = new Set<string>()

    data.categories_tags?.forEach((ct: RawRow) => {
      const cats = String(ct.categories || '').split(',').map(s => s.trim()).filter(Boolean)
      const tags = String(ct.tags || '').split(',').map(s => s.trim()).filter(Boolean)

      cats.forEach(name => {
        const slug = slugify(name)
        if (!categoriesSet.has(slug)) {
          categoriesSet.add(slug)
          categoriesToUpsert.push({ name, slug })
        }
      })

      tags.forEach(name => {
        const slug = slugify(name)
        if (!tagsSet.has(slug)) {
          tagsSet.add(slug)
          tagsToUpsert.push({ name, slug })
        }
      })
    })

    if (categoriesToUpsert.length > 0) {
      const { error: err } = await adminClient.from('categories').upsert(categoriesToUpsert, { onConflict: 'slug' })
      if (err) throw new Error(`Failed to upsert categories: ${err.message}`)
    }
    if (tagsToUpsert.length > 0) {
      const { error: err } = await adminClient.from('tags').upsert(tagsToUpsert, { onConflict: 'slug' })
      if (err) throw new Error(`Failed to upsert tags: ${err.message}`)
    }

    // -- Ingredients (from Ingredients sheet) --
    const ingredientsToUpsert: RawRow[] = []
    const ingredientsSet = new Set<string>()
    data.ingredients?.forEach((ing: RawRow) => {
      const name = String(ing.ingredient_name || '').trim()
      if (name) {
        const slug = slugify(name)
        if (!ingredientsSet.has(slug)) {
          ingredientsSet.add(slug)
          ingredientsToUpsert.push({ name, slug, english_name: name })
        }
      }
    })
    if (ingredientsToUpsert.length > 0) {
      const { error: err } = await adminClient.from('ingredients').upsert(ingredientsToUpsert, { onConflict: 'slug' })
      if (err) throw new Error(`Failed to upsert ingredients: ${err.message}`)
    }

    // -- Equipment (from Equipment sheet) --
    const equipmentToUpsert: RawRow[] = []
    const equipmentSet = new Set<string>()
    data.equipment?.forEach((eq: RawRow) => {
      const name = String(eq.equipment_name || '').trim()
      if (name) {
        const slug = slugify(name)
        if (!equipmentSet.has(slug)) {
          equipmentSet.add(slug)
          equipmentToUpsert.push({ name, slug })
        }
      }
    })
    if (equipmentToUpsert.length > 0) {
      const { error: err } = await adminClient.from('equipment').upsert(equipmentToUpsert, { onConflict: 'slug' })
      if (err) throw new Error(`Failed to upsert equipment: ${err.message}`)
    }

    // -- Occasions (from Occasions sheet) --
    const occasionsToUpsert: RawRow[] = []
    const occasionsSet = new Set<string>()
    data.occasions?.forEach((oc: RawRow) => {
      const name = String(oc.occasion_name || '').trim()
      if (name) {
        const slug = slugify(name)
        if (!occasionsSet.has(slug)) {
          occasionsSet.add(slug)
          occasionsToUpsert.push({ name, slug })
        }
      }
    })
    if (occasionsToUpsert.length > 0) {
      const { error: err } = await adminClient.from('occasions').upsert(occasionsToUpsert, { onConflict: 'slug' })
      if (err) throw new Error(`Failed to upsert occasions: ${err.message}`)
    }

    // 4. Build Lookup Maps
    const [
      { data: cuisinesList },
      { data: categoriesList },
      { data: tagsList },
      { data: ingredientsList },
      { data: equipmentList },
      { data: occasionsList }
    ] = await Promise.all([
      adminClient.from('cuisines').select('id, slug'),
      adminClient.from('categories').select('id, slug'),
      adminClient.from('tags').select('id, slug'),
      adminClient.from('ingredients').select('id, slug'),
      adminClient.from('equipment').select('id, slug'),
      adminClient.from('occasions').select('id, slug')
    ])

    const cuisinesMap = Object.fromEntries((cuisinesList || []).map(x => [x.slug, x.id]))
    const categoriesMap = Object.fromEntries((categoriesList || []).map(x => [x.slug, x.id]))
    const tagsMap = Object.fromEntries((tagsList || []).map(x => [x.slug, x.id]))
    const ingredientsMap = Object.fromEntries((ingredientsList || []).map(x => [x.slug, x.id]))
    const equipmentMap = Object.fromEntries((equipmentList || []).map(x => [x.slug, x.id]))
    const occasionsMap = Object.fromEntries((occasionsList || []).map(x => [x.slug, x.id]))

    // 5. Upsert Recipes
    const recipesPayload = data.recipes.map((r: RawRow) => {
      const cuisineSlug = slugify(r.cuisine || '')
      return {
        title: r.title,
        slug: slugify(r.slug),
        description: r.description || r.long_description,
        excerpt: r.excerpt || r.short_description || '',
        hero_image_url: r.hero_image_url || null,
        gallery_images: Array.isArray(r.gallery_images) ? r.gallery_images : [],
        prep_time_minutes: toNum(r.prep_time_minutes),
        cook_time_minutes: toNum(r.cook_time_minutes),
        resting_time_minutes: toNum(r.resting_time_minutes),
        servings: toNum(r.servings || 4),
        servings_unit: r.servings_unit || 'servings',
        difficulty: (r.difficulty_level || r.difficulty || 'medium').toLowerCase(),
        diet_type: (r.diet_type || 'vegetarian').toLowerCase(),
        meal_type: (r.recipe_type || r.meal_type || 'lunch').toLowerCase(),
        cuisine: (r.cuisine || 'pan-indian').toLowerCase(),
        cuisine_id: cuisinesMap[cuisineSlug] || null,
        cooking_skill_level: r.cooking_skill_level || 'home_cook',
        yield_quantity: r.yield_quantity || null,
        is_traditional: toBool(r.is_traditional),
        is_fusion: toBool(r.is_fusion),
        is_festival_recipe: toBool(r.is_festival_recipe),
        is_seasonal: toBool(r.is_seasonal),
        status: (r.status || 'published').toLowerCase(),
        source_type: r.source_type || null,
        is_published: toBool(r.is_published !== undefined ? r.is_published : true),
        is_featured: toBool(r.is_featured),
        is_sponsored: toBool(r.is_sponsored),
        updated_at: new Date().toISOString()
      }
    })

    const { data: upsertedRecipes, error: recipesErr } = await adminClient
      .from('recipes')
      .upsert(recipesPayload, { onConflict: 'slug' })
      .select('id, slug')

    if (recipesErr) {
      throw new Error(`Failed to upsert recipes: ${recipesErr.message}`)
    }

    // 6. Build Recipe Slug Map
    const recipeSlugToIdMap = Object.fromEntries(
      (upsertedRecipes || []).map(r => [r.slug, r.id])
    )
    const recipeIds = Object.values(recipeSlugToIdMap)

    // 7. If sync mode, delete existing child rows
    if (mode === 'sync') {
      const childDeleteTables = [
        { table: 'recipe_ai_metadata', fk: 'recipe_id' },
        { table: 'recipe_shopping_items', fk: 'recipe_id' },
        { table: 'recipe_occasions', fk: 'recipe_id' },
        { table: 'recipe_equipment', fk: 'recipe_id' },
        { table: 'recipe_variants', fk: 'parent_recipe_id' },
        { table: 'recipe_variations', fk: 'recipe_id' },
        { table: 'recipe_timeline_events', fk: 'recipe_id' },
        { table: 'recipe_history', fk: 'recipe_id' },
        { table: 'recipe_storage', fk: 'recipe_id' },
        { table: 'recipe_serving_suggestions', fk: 'recipe_id' },
        { table: 'recipe_seo', fk: 'recipe_id' },
        { table: 'recipe_media', fk: 'recipe_id' },
        { table: 'recipe_faqs', fk: 'recipe_id' },
        { table: 'recipe_tips', fk: 'recipe_id' },
        { table: 'recipe_nutrition', fk: 'recipe_id' },
        { table: 'recipe_steps', fk: 'recipe_id' },
        { table: 'recipe_ingredients', fk: 'recipe_id' },
        { table: 'recipe_tags', fk: 'recipe_id' },
        { table: 'recipe_categories', fk: 'recipe_id' }
      ]

      for (const t of childDeleteTables) {
        const { error: delErr } = await adminClient
          .from(t.table)
          .delete()
          .in(t.fk, recipeIds)
        if (delErr) {
          console.warn(`Warning deleting rows from ${t.table}:`, delErr.message)
        }
      }
    }

    // 8. Insert fresh child rows
    // -- 8.1 Categories Junction --
    const catJunctions: RawRow[] = []
    data.categories_tags?.forEach((ct: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(ct.recipe_slug)]
      if (rid) {
        const cats = String(ct.categories || '').split(',').map(s => s.trim()).filter(Boolean)
        cats.forEach(name => {
          const cid = categoriesMap[slugify(name)]
          if (cid) {
            catJunctions.push({ recipe_id: rid, category_id: cid })
          }
        })
      }
    })
    if (catJunctions.length > 0) {
      await adminClient.from('recipe_categories').upsert(catJunctions, { onConflict: 'recipe_id,category_id' })
    }

    // -- 8.2 Tags Junction --
    const tagJunctions: RawRow[] = []
    data.categories_tags?.forEach((ct: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(ct.recipe_slug)]
      if (rid) {
        const tags = String(ct.tags || '').split(',').map(s => s.trim()).filter(Boolean)
        tags.forEach(name => {
          const tid = tagsMap[slugify(name)]
          if (tid) {
            tagJunctions.push({ recipe_id: rid, tag_id: tid })
          }
        })
      }
    })
    if (tagJunctions.length > 0) {
      await adminClient.from('recipe_tags').upsert(tagJunctions, { onConflict: 'recipe_id,tag_id' })
    }

    // -- 8.3 Ingredients Junction --
    const ingRows: RawRow[] = []
    data.ingredients?.forEach((ing: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(ing.recipe_slug)]
      const ingName = String(ing.ingredient_name || '').trim()
      const iid = ingredientsMap[slugify(ingName)]
      if (rid && ingName) {
        ingRows.push({
          recipe_id: rid,
          ingredient_id: iid || null,
          ingredient_name: ingName,
          quantity: ing.quantity ? String(ing.quantity) : null,
          unit: ing.unit || null,
          display_quantity: ing.display_quantity || null,
          preparation_note: ing.preparation_note || ing.notes || null,
          ingredient_role: ing.ingredient_role || 'main',
          is_optional: toBool(ing.is_optional),
          is_core_ingredient: toBool(ing.is_core_ingredient),
          sequence_order: toNum(ing.sequence_order)
        })
      }
    })
    if (ingRows.length > 0) {
      await adminClient.from('recipe_ingredients').insert(ingRows)
    }

    // -- 8.4 Steps --
    const stepRows: RawRow[] = []
    data.steps?.forEach((step: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(step.recipe_slug)]
      if (rid) {
        stepRows.push({
          recipe_id: rid,
          step_number: toNum(step.step_number),
          title: step.title || null,
          description: step.instruction || step.description || '',
          estimated_time_minutes: toNum(step.estimated_time_minutes || step.duration_minutes),
          temperature_value: step.temperature_value ? toNum(step.temperature_value) : null,
          temperature_unit: step.temperature_unit || null,
          flame_level: step.flame_level || null,
          technique: step.technique || null,
          visual_cue: step.visual_cue || null,
          sound_cue: step.sound_cue || null,
          smell_cue: step.smell_cue || null,
          common_mistake: step.common_mistake || null,
          correction_tip: step.correction_tip || null,
          image_url: step.image_url || null,
          video_url: step.video_url || null,
          sequence_order: toNum(step.step_number)
        })
      }
    })
    if (stepRows.length > 0) {
      await adminClient.from('recipe_steps').insert(stepRows)
    }

    // -- 8.5 Nutrition --
    const nutrRows: RawRow[] = []
    data.nutrition?.forEach((n: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(n.recipe_slug)]
      if (rid) {
        nutrRows.push({
          recipe_id: rid,
          serving_size: n.serving_size || '1 serving',
          calories: n.calories ? toNum(n.calories) : null,
          protein_g: n.protein_g ? toNum(n.protein_g) : null,
          carbohydrates_g: n.carbohydrates_g ? toNum(n.carbohydrates_g) : (n.carbs_g ? toNum(n.carbs_g) : null),
          fat_g: n.fat_g ? toNum(n.fat_g) : null,
          saturated_fat_g: n.saturated_fat_g ? toNum(n.saturated_fat_g) : null,
          fiber_g: n.fiber_g ? toNum(n.fiber_g) : null,
          sugar_g: n.sugar_g ? toNum(n.sugar_g) : null,
          sodium_mg: n.sodium_mg ? toNum(n.sodium_mg) : null,
          calcium_mg: n.calcium_mg ? toNum(n.calcium_mg) : null,
          iron_mg: n.iron_mg ? toNum(n.iron_mg) : null,
          potassium_mg: n.potassium_mg ? toNum(n.potassium_mg) : null,
          nutrition_notes: n.nutrition_notes || null,
          is_estimated: true
        })
      }
    })
    if (nutrRows.length > 0) {
      await adminClient.from('recipe_nutrition').insert(nutrRows)
    }

    // -- 8.6 Tips --
    const tipRows: RawRow[] = []
    data.tips?.forEach((t: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(t.recipe_slug)]
      if (rid) {
        tipRows.push({
          recipe_id: rid,
          tip: t.tip || t.description || '',
          tip_type: t.tip_type || 'expert_tip',
          title: t.title || null,
          display_order: toNum(t.display_order)
        })
      }
    })
    if (tipRows.length > 0) {
      await adminClient.from('recipe_tips').insert(tipRows)
    }

    // -- 8.7 FAQs --
    const faqRows: RawRow[] = []
    data.faqs?.forEach((f: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(f.recipe_slug)]
      if (rid) {
        faqRows.push({
          recipe_id: rid,
          question: f.question,
          answer: f.answer,
          display_order: toNum(f.display_order)
        })
      }
    })
    if (faqRows.length > 0) {
      await adminClient.from('recipe_faqs').insert(faqRows)
    }

    // -- 8.8 Media --
    const mediaRows: RawRow[] = []
    data.media?.forEach((m: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(m.recipe_slug)]
      if (rid) {
        mediaRows.push({
          recipe_id: rid,
          media_type: m.media_type || 'image',
          url: m.url,
          alt_text: m.alt_text || null,
          caption: m.caption || null,
          sequence_order: toNum(m.sequence_order),
          is_primary: toBool(m.is_primary)
        })
      }
    })
    if (mediaRows.length > 0) {
      await adminClient.from('recipe_media').insert(mediaRows)
    }

    // -- 8.9 SEO --
    const seoRows: RawRow[] = []
    data.seo?.forEach((s: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(s.recipe_slug)]
      if (rid) {
        let kw: any = []
        if (typeof s.keywords === 'string') {
          kw = s.keywords.split(',').map((x: string) => x.trim()).filter(Boolean)
        } else if (Array.isArray(s.keywords)) {
          kw = s.keywords
        }
        seoRows.push({
          recipe_id: rid,
          meta_title: s.meta_title || null,
          meta_description: s.meta_description || null,
          keywords: kw,
          search_intent: s.search_intent || null,
          canonical_url: s.canonical_url || null
        })
      }
    })
    if (seoRows.length > 0) {
      await adminClient.from('recipe_seo').insert(seoRows)
    }

    // -- 8.10 Serving & Storage suggestions --
    const servingRows: RawRow[] = []
    const storageRows: RawRow[] = []
    data.storage_serving?.forEach((ss: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(ss.recipe_slug)]
      if (rid) {
        if (ss.serving_style || ss.pair_with || ss.plating_notes || ss.traditional_serving_notes) {
          servingRows.push({
            recipe_id: rid,
            serving_style: ss.serving_style || null,
            pair_with: ss.pair_with || null,
            plating_notes: ss.plating_notes || null,
            traditional_serving_notes: ss.traditional_serving_notes || null
          })
        }
        if (ss.room_temperature_shelf_life || ss.refrigerated_shelf_life || ss.freezer_shelf_life || ss.storage_container || ss.reheating_method || ss.spoilage_signs) {
          storageRows.push({
            recipe_id: rid,
            room_temperature_shelf_life: ss.room_temperature_shelf_life || null,
            refrigerated_shelf_life: ss.refrigerated_shelf_life || null,
            freezer_shelf_life: ss.freezer_shelf_life || null,
            storage_container: ss.storage_container || null,
            reheating_method: ss.reheating_method || null,
            spoilage_signs: ss.spoilage_signs || null,
            travel_friendly: toBool(ss.travel_friendly),
            lunchbox_friendly: toBool(ss.lunchbox_friendly)
          })
        }
      }
    })
    if (servingRows.length > 0) {
      await adminClient.from('recipe_serving_suggestions').insert(servingRows)
    }
    if (storageRows.length > 0) {
      await adminClient.from('recipe_storage').insert(storageRows)
    }

    // -- 8.11 History & Timeline --
    const historyRows: RawRow[] = []
    const timelineRows: RawRow[] = []
    data.culture_history?.forEach((ch: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(ch.recipe_slug)]
      if (rid) {
        historyRows.push({
          recipe_id: rid,
          origin_story: ch.origin_story || null,
          historical_period: ch.historical_period || null,
          estimated_origin_year: ch.estimated_origin_year ? toNum(ch.estimated_origin_year) : null,
          estimated_origin_century: ch.estimated_origin_century || null,
          cultural_significance: ch.cultural_significance || null,
          religious_significance: ch.religious_significance || null,
          festival_connection: ch.festival_connection || null,
          community_connection: ch.community_connection || null,
          evolution_notes: ch.evolution_notes || null,
          migration_story: ch.migration_story || null,
          royal_or_folk_origin: ch.royal_or_folk_origin || null,
          traditional_cooking_method: ch.traditional_cooking_method || null,
          folklore_or_legend: ch.folklore_or_legend || null,
          old_names: [],
          source_references: []
        })
      }
    })
    if (historyRows.length > 0) {
      await adminClient.from('recipe_history').insert(historyRows)
    }

    // -- 8.12 Variants --
    const variantRows: RawRow[] = []
    data.variants?.forEach((v: RawRow) => {
      const pid = recipeSlugToIdMap[slugify(v.parent_recipe_slug)]
      if (pid) {
        variantRows.push({
          parent_recipe_id: pid,
          variant_name: v.variant_name,
          variant_type: v.variant_type || null,
          description: v.description || null,
          difference_summary: v.difference_summary || null,
          ingredient_changes: parseJson(v.ingredient_changes),
          step_changes: parseJson(v.step_changes)
        })
      }
    })
    if (variantRows.length > 0) {
      await adminClient.from('recipe_variants').insert(variantRows)
    }

    // -- 8.13 Equipment Junction --
    const eqJunctions: RawRow[] = []
    data.equipment?.forEach((eq: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(eq.recipe_slug)]
      const eqid = equipmentMap[slugify(eq.equipment_name)]
      if (rid && eqid) {
        eqJunctions.push({
          recipe_id: rid,
          equipment_id: eqid,
          is_required: toBool(eq.is_required),
          alternative_equipment: eq.alternative_equipment || null
        })
      }
    })
    if (eqJunctions.length > 0) {
      await adminClient.from('recipe_equipment').upsert(eqJunctions, { onConflict: 'recipe_id,equipment_id' })
    }

    // -- 8.14 Occasions Junction --
    const ocJunctions: RawRow[] = []
    data.occasions?.forEach((oc: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(oc.recipe_slug)]
      const ocid = occasionsMap[slugify(oc.occasion_name)]
      if (rid && ocid) {
        ocJunctions.push({
          recipe_id: rid,
          occasion_id: ocid,
          significance_note: oc.significance_note || null
        })
      }
    })
    if (ocJunctions.length > 0) {
      await adminClient.from('recipe_occasions').upsert(ocJunctions, { onConflict: 'recipe_id,occasion_id' })
    }

    // -- 8.15 Shopping Items --
    const shopRows: RawRow[] = []
    data.shopping_items?.forEach((sh: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(sh.recipe_slug)]
      const iid = ingredientsMap[slugify(sh.ingredient_name)]
      if (rid) {
        shopRows.push({
          recipe_id: rid,
          ingredient_id: iid || null,
          default_quantity: sh.default_quantity || null,
          buying_note: sh.buying_note || null,
          is_essential: toBool(sh.is_essential)
        })
      }
    })
    if (shopRows.length > 0) {
      await adminClient.from('recipe_shopping_items').insert(shopRows)
    }

    // -- 8.16 AI Metadata --
    const aiRows: RawRow[] = []
    data.ai_metadata?.forEach((ai: RawRow) => {
      const rid = recipeSlugToIdMap[slugify(ai.recipe_slug)]
      if (rid) {
        aiRows.push({
          recipe_id: rid,
          ai_generated_summary: ai.ai_generated_summary || null,
          ai_cooking_difficulty_reason: ai.ai_cooking_difficulty_reason || null,
          ai_ingredient_substitutions: parseJson(ai.ai_ingredient_substitutions),
          ai_health_analysis: parseJson(ai.ai_health_analysis),
          ai_regional_classification: parseJson(ai.ai_regional_classification),
          ai_history_summary: ai.ai_history_summary || null,
          ai_confidence_score: ai.ai_confidence_score ? toNum(ai.ai_confidence_score) : null
        })
      }
    })
    if (aiRows.length > 0) {
      await adminClient.from('recipe_ai_metadata').insert(aiRows)
    }

    // 9. Return import report
    const report = {
      success: true,
      message: `Import completed successfully in ${mode} mode.`,
      imported_recipes: Object.keys(recipeSlugToIdMap),
      details: {
        recipes: recipesPayload.length,
        ingredients_linked: ingRows.length,
        steps_linked: stepRows.length,
        nutrition_linked: nutrRows.length,
        tips_linked: tipRows.length,
        faqs_linked: faqRows.length,
        media_linked: mediaRows.length,
        seo_linked: seoRows.length,
        categories_linked: catJunctions.length,
        tags_linked: tagJunctions.length,
        equipment_linked: eqJunctions.length,
        occasions_linked: ocJunctions.length,
        shopping_items_linked: shopRows.length,
        culture_history_linked: historyRows.length,
        variants_linked: variantRows.length,
        ai_metadata_linked: aiRows.length
      },
      warnings: []
    }

    return new Response(JSON.stringify(report), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (err: any) {
    console.error('Fatal Edge Function Error:', err)
    return new Response(JSON.stringify({ error: err.message || 'Fatal error during import execution' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
