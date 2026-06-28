export type ImportMode = 'sync' | 'append'

export interface RawRecipeRow {
  slug: string
  title: string
  short_description?: string
  long_description?: string
  description?: string // fallback
  recipe_type?: string
  cuisine?: string
  difficulty_level?: string
  cooking_skill_level?: string
  prep_time_minutes?: number | string
  cook_time_minutes?: number | string
  resting_time_minutes?: number | string
  servings?: number | string
  servings_unit?: string
  is_traditional?: boolean | string
  is_fusion?: boolean | string
  is_festival_recipe?: boolean | string
  is_seasonal?: boolean | string
  status?: string
  source_type?: string
}

export interface RawIngredientRow {
  recipe_slug: string
  ingredient_name: string
  quantity?: number | string
  unit?: string
  display_quantity?: string
  preparation_note?: string
  notes?: string // fallback
  ingredient_role?: string
  is_optional?: boolean | string
  is_core_ingredient?: boolean | string
  sequence_order?: number | string
}

export interface RawStepRow {
  recipe_slug: string
  step_number: number | string
  title?: string
  instruction: string
  description?: string // fallback
  estimated_time_minutes?: number | string
  duration_minutes?: number | string // fallback
  temperature_value?: number | string
  temperature_unit?: string
  flame_level?: string
  technique?: string
  visual_cue?: string
  sound_cue?: string
  smell_cue?: string
  common_mistake?: string
  correction_tip?: string
  image_url?: string
  video_url?: string
}

export interface RawNutritionRow {
  recipe_slug: string
  serving_size?: string
  calories?: number | string
  protein_g?: number | string
  carbohydrates_g?: number | string
  carbs_g?: number | string // fallback
  fat_g?: number | string
  saturated_fat_g?: number | string
  fiber_g?: number | string
  sugar_g?: number | string
  sodium_mg?: number | string
  calcium_mg?: number | string
  iron_mg?: number | string
  potassium_mg?: number | string
  nutrition_notes?: string
}

export interface RawTipRow {
  recipe_slug: string
  tip: string
  description?: string // fallback
  tip_type?: string
  title?: string
  display_order?: number | string
}

export interface RawFaqRow {
  recipe_slug: string
  question: string
  answer: string
  display_order?: number | string
}

export interface RawMediaRow {
  recipe_slug: string
  media_type: string
  url: string
  alt_text?: string
  caption?: string
  sequence_order?: number | string
  is_primary?: boolean | string
}

export interface RawCategoriesTagsRow {
  recipe_slug: string
  categories?: string
  tags?: string
}

export interface RawSeoRow {
  recipe_slug: string
  meta_title?: string
  meta_description?: string
  keywords?: string
  search_intent?: string
  canonical_url?: string
}

export interface RawStorageServingRow {
  recipe_slug: string
  serving_style?: string
  pair_with?: string
  plating_notes?: string
  traditional_serving_notes?: string
  room_temperature_shelf_life?: string
  refrigerated_shelf_life?: string
  freezer_shelf_life?: string
  storage_container?: string
  reheating_method?: string
  spoilage_signs?: string
  travel_friendly?: boolean | string
  lunchbox_friendly?: boolean | string
}

export interface RawEquipmentRow {
  recipe_slug: string
  equipment_name: string
  is_required?: boolean | string
  alternative_equipment?: string
}

export interface RawShoppingItemRow {
  recipe_slug: string
  ingredient_name: string
  default_quantity?: string
  buying_note?: string
  is_essential?: boolean | string
}

export interface RawCultureHistoryRow {
  recipe_slug: string
  origin_story?: string
  historical_period?: string
  estimated_origin_year?: number | string
  estimated_origin_century?: string
  cultural_significance?: string
  religious_significance?: string
  festival_connection?: string
  community_connection?: string
  evolution_notes?: string
  migration_story?: string
  royal_or_folk_origin?: string
  traditional_cooking_method?: string
  folklore_or_legend?: string
}

export interface RawVariantRow {
  parent_recipe_slug: string
  variant_name: string
  variant_type?: string
  description?: string
  difference_summary?: string
  ingredient_changes?: string // JSON or text
  step_changes?: string       // JSON or text
}

export interface RawOccasionRow {
  recipe_slug: string
  occasion_name: string
  significance_note?: string
}

export interface RawAiMetadataRow {
  recipe_slug: string
  ai_generated_summary?: string
  ai_cooking_difficulty_reason?: string
  ai_ingredient_substitutions?: string // JSON or text
  ai_health_analysis?: string          // JSON or text
  ai_regional_classification?: string  // JSON or text
  ai_history_summary?: string
  ai_confidence_score?: number | string
}

// Normalized payload format sent to the Edge Function
export interface NormalizedRecipePayload {
  recipes: RawRecipeRow[]
  ingredients: RawIngredientRow[]
  steps: RawStepRow[]
  nutrition: RawNutritionRow[]
  tips: RawTipRow[]
  faqs: RawFaqRow[]
  media: RawMediaRow[]
  categories_tags: RawCategoriesTagsRow[]
  seo: RawSeoRow[]
  storage_serving: RawStorageServingRow[]
  equipment: RawEquipmentRow[]
  shopping_items: RawShoppingItemRow[]
  culture_history: RawCultureHistoryRow[]
  variants: RawVariantRow[]
  occasions: RawOccasionRow[]
  ai_metadata: RawAiMetadataRow[]
}

export interface ImportRequestPayload {
  mode: ImportMode
  data: NormalizedRecipePayload
}

export interface ValidationError {
  sheet: string
  row?: number
  column?: string
  message: string
  severity: 'error' | 'warning'
}

export interface ImportReport {
  success: boolean
  message: string
  imported_recipes: string[]
  details: {
    recipes: number
    ingredients_linked: number
    steps_linked: number
    nutrition_linked: number
    tips_linked: number
    faqs_linked: number
    media_linked: number
    seo_linked: number
    categories_linked: number
    tags_linked: number
    equipment_linked: number
    occasions_linked: number
    shopping_items_linked: number
    culture_history_linked: number
    variants_linked: number
    ai_metadata_linked: number
  }
  warnings: string[]
  errors?: string[]
}
