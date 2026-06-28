// TypeScript types matching the Supabase schema.
// Regenerate from Supabase when available, then preserve project-specific joined shapes.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type DietType = 'vegetarian' | 'non-vegetarian' | 'vegan' | 'eggetarian'
export type DifficultyLevel = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert'
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert' | 'drink' | 'appetizer' | 'side'
export type CuisineType =
  | 'punjabi' | 'gujarati' | 'maharashtrian' | 'south-indian' | 'bengali'
  | 'rajasthani' | 'goan' | 'hyderabadi' | 'kashmiri' | 'north-east'
  | 'bihari' | 'odia' | 'mughlai' | 'chettinad' | 'kerala' | 'andhra'
  | 'tamil' | 'karnataka' | 'indo-chinese' | 'street-food' | 'pan-indian'

export type RecipeStatus = 'draft' | 'published' | 'archived'
export type ShoppingRequestStatus = 'draft' | 'quote_requested' | 'quoted' | 'ordered' | 'delivered' | 'cancelled'
export type ModerationStatus = 'pending' | 'approved' | 'rejected'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  is_admin: boolean
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  icon: string | null
  parent_id: string | null
  display_order: number
  is_active: boolean
  meta_title: string | null
  meta_description: string | null
  created_at: string
}

export interface Tag {
  id: string
  name: string
  slug: string
  created_at: string
}

export interface Cuisine {
  id: string
  name: string
  slug: string
  description: string | null
  country: string
  cultural_notes: string | null
  created_at: string
}

export interface Region {
  id: string
  country: string
  state: string | null
  district: string | null
  city_or_area: string | null
  region_name: string
  slug: string
  geo_notes: string | null
  food_culture_notes: string | null
  created_at: string
}

export interface Ingredient {
  id: string
  name: string
  slug: string
  english_name: string | null
  hindi_name: string | null
  marathi_name: string | null
  regional_names: Json
  category: string | null
  description: string | null
  seasonal_availability: Json
  nutrition_profile: Json
  storage_tips: string | null
  buying_tips: string | null
  common_substitutes: Json
  allergen_flag: boolean
  created_at: string
}

export interface Recipe {
  id: string
  title: string
  slug: string
  description: string
  excerpt: string | null
  hero_image_url: string | null
  gallery_images: string[]
  prep_time_minutes: number
  cook_time_minutes: number
  total_time_minutes: number
  servings: number
  servings_unit: string
  difficulty: DifficultyLevel
  diet_type: DietType
  meal_type: MealType
  cuisine: CuisineType
  is_featured: boolean
  is_published: boolean
  is_sponsored: boolean
  view_count: number
  average_rating: number
  review_count: number
  author_id: string | null
  meta_title: string | null
  meta_description: string | null
  og_image_url: string | null
  canonical_url: string | null
  schema_markup: Json | null
  short_description?: string | null
  long_description?: string | null
  recipe_type?: string | null
  cuisine_id?: string | null
  region_id?: string | null
  cooking_skill_level?: string | null
  resting_time_minutes?: number
  yield_quantity?: string | null
  taste_profile?: Json
  texture_profile?: Json
  diet_tags?: Json
  meal_context?: Json
  health_tags?: Json
  allergen_tags?: Json
  spice_level?: number | null
  is_traditional?: boolean
  is_fusion?: boolean
  is_festival_recipe?: boolean
  is_seasonal?: boolean
  status?: RecipeStatus
  source_type?: string | null
  created_at: string
  updated_at: string
  published_at: string | null
  // Joined fields
  author?: Profile
  categories?: Category[]
  tags?: Tag[]
  ingredients?: RecipeIngredient[]
  steps?: RecipeStep[]
  nutrition?: RecipeNutrition
  tips?: RecipeTip[]
  faqs?: RecipeFaq[]
  variations?: RecipeVariation[]
  allergens?: string[]
  storage_instructions?: string | null
  reheating_instructions?: string | null
  cuisine_record?: Cuisine | null
  region?: Region | null
  history?: RecipeHistory | null
  timeline_events?: RecipeTimelineEvent[]
  advanced_variants?: RecipeVariant[]
  occasions?: RecipeOccasion[]
  serving_suggestions?: RecipeServingSuggestion[]
  storage?: RecipeStorage | null
  media?: RecipeMedia[]
  seo?: RecipeSeo | null
  ai_metadata?: RecipeAiMetadata[]
}

export interface RecipeIngredient {
  id: string
  recipe_id: string
  ingredient_id?: string | null
  group_name: string | null
  ingredient_name: string
  quantity: string | null
  unit: string | null
  notes: string | null
  is_optional: boolean
  display_order: number
  display_quantity?: string | null
  preparation_note?: string | null
  ingredient_role?: string | null
  is_core_ingredient?: boolean
  sequence_order?: number | null
  ingredient?: Ingredient | null
}

export interface RecipeStep {
  id: string
  recipe_id: string
  step_number: number
  title: string | null
  description: string
  image_url: string | null
  duration_minutes: number | null
  tips: string | null
  estimated_time_minutes?: number | null
  temperature_value?: number | null
  temperature_unit?: string | null
  flame_level?: string | null
  technique?: string | null
  visual_cue?: string | null
  sound_cue?: string | null
  smell_cue?: string | null
  common_mistake?: string | null
  correction_tip?: string | null
  video_url?: string | null
  sequence_order?: number | null
}

export interface RecipeNutrition {
  id: string
  recipe_id: string
  serving_size: string
  calories: number | null
  protein_g: number | null
  carbohydrates_g: number | null
  fat_g: number | null
  saturated_fat_g: number | null
  fiber_g: number | null
  sugar_g: number | null
  sodium_mg: number | null
  cholesterol_mg: number | null
  vitamin_c_mg: number | null
  calcium_mg: number | null
  iron_mg: number | null
  potassium_mg?: number | null
  nutrition_notes?: string | null
  is_estimated?: boolean
  updated_at?: string
}

export interface RecipeTip {
  id: string
  recipe_id: string
  tip: string
  display_order: number
  tip_type?: string | null
  title?: string | null
  description?: string | null
}

export interface RecipeFaq {
  id: string
  recipe_id: string
  question: string
  answer: string
  display_order: number
}

export interface RecipeVariation {
  id: string
  recipe_id: string
  title: string
  description: string
  display_order: number
}

export interface Review {
  id: string
  recipe_id: string
  user_id: string
  rating: number
  title: string | null
  body: string | null
  is_approved: boolean
  helpful_count: number
  created_at: string
  updated_at: string
  user_variation?: string | null
  image_url?: string | null
  moderation_status?: ModerationStatus
  // Joined
  user?: Profile
}

export interface SavedRecipe {
  id: string
  user_id: string
  recipe_id: string
  created_at: string
  recipe?: Recipe
}

export interface MealPlan {
  id: string
  user_id: string
  name: string
  start_date: string
  end_date: string
  created_at: string
  entries?: MealPlanEntry[]
}

export interface MealPlanEntry {
  id: string
  meal_plan_id: string
  recipe_id: string
  planned_date: string
  meal_type: MealType
  servings: number
  recipe?: Recipe
}

export interface ShoppingList {
  id: string
  user_id: string
  name: string
  is_completed: boolean
  created_at: string
  items?: ShoppingListItem[]
}

export interface ShoppingListItem {
  id: string
  shopping_list_id: string
  ingredient_name: string
  quantity: string | null
  unit: string | null
  is_checked: boolean
  display_order: number
}

export interface RecipeHistory {
  id: string
  recipe_id: string
  origin_story: string | null
  historical_period: string | null
  estimated_origin_year: number | null
  estimated_origin_century: string | null
  origin_region_id: string | null
  cultural_significance: string | null
  religious_significance: string | null
  festival_connection: string | null
  community_connection: string | null
  evolution_notes: string | null
  migration_story: string | null
  royal_or_folk_origin: string | null
  traditional_cooking_method: string | null
  old_names: Json
  folklore_or_legend: string | null
  source_references: Json
  confidence_score: number | null
  created_at: string
  updated_at: string
  origin_region?: Region | null
}

export interface RecipeTimelineEvent {
  id: string
  recipe_id: string
  event_year: number | null
  event_period: string | null
  event_title: string
  event_description: string | null
  location: string | null
  source_reference: string | null
  created_at: string
}

export interface CookingTechnique {
  id: string
  name: string
  slug: string
  description: string | null
  traditional_method: string | null
  modern_method: string | null
  common_mistakes: string | null
  expert_tips: string | null
  related_equipment: Json
  created_at: string
}

export interface Equipment {
  id: string
  name: string
  slug: string
  equipment_type: string | null
  traditional_name: string | null
  description: string | null
  buying_tips: string | null
  created_at: string
}

export interface RecipeEquipment {
  id: string
  recipe_id: string
  equipment_id: string
  is_required: boolean
  alternative_equipment: string | null
  created_at: string
  equipment?: Equipment | null
}

export interface RecipeVariant {
  id: string
  parent_recipe_id: string
  variant_recipe_id: string | null
  variant_name: string
  variant_type: string | null
  region_id: string | null
  description: string | null
  difference_summary: string | null
  ingredient_changes: Json
  step_changes: Json
  created_at: string
  region?: Region | null
  variant_recipe?: Recipe | null
}

export interface Occasion {
  id: string
  name: string
  slug: string
  occasion_type: string | null
  religion_or_community: string | null
  region_id: string | null
  description: string | null
  food_significance: string | null
  created_at: string
  region?: Region | null
}

export interface RecipeOccasion {
  id: string
  recipe_id: string
  occasion_id: string
  significance_note: string | null
  created_at: string
  occasion?: Occasion | null
}

export interface RecipeServingSuggestion {
  id: string
  recipe_id: string
  serving_style: string | null
  pair_with: string | null
  plating_notes: string | null
  traditional_serving_notes: string | null
  created_at: string
}

export interface RecipeStorage {
  id: string
  recipe_id: string
  room_temperature_shelf_life: string | null
  refrigerated_shelf_life: string | null
  freezer_shelf_life: string | null
  storage_container: string | null
  reheating_method: string | null
  spoilage_signs: string | null
  travel_friendly: boolean
  lunchbox_friendly: boolean
  created_at: string
}

export interface RecipeMedia {
  id: string
  recipe_id: string
  media_type: string
  url: string
  alt_text: string | null
  caption: string | null
  sequence_order: number | null
  is_primary: boolean
  created_at: string
}

export interface RecipeSeo {
  id: string
  recipe_id: string
  meta_title: string | null
  meta_description: string | null
  keywords: Json
  search_intent: string | null
  faq_schema: Json
  recipe_schema_jsonld: Json | null
  canonical_url: string | null
  created_at: string
  updated_at: string
}

export interface UserRecipeInteraction {
  id: string
  user_id: string
  recipe_id: string
  is_saved: boolean
  is_cooked: boolean
  is_liked: boolean
  rating: number | null
  personal_notes: string | null
  last_viewed_at: string | null
  cooked_at: string | null
  created_at: string
  recipe?: Recipe
}

export interface RecipeShoppingItem {
  id: string
  recipe_id: string
  ingredient_id: string | null
  default_quantity: string | null
  buying_note: string | null
  is_essential: boolean
  created_at: string
  ingredient?: Ingredient | null
}

export interface UserRecipeShoppingList {
  id: string
  user_id: string
  recipe_id: string | null
  serving_size: number | null
  missing_items: Json
  locality: string | null
  pincode: string | null
  status: ShoppingRequestStatus
  created_at: string
  recipe?: Recipe | null
}

export interface RecipeAiMetadata {
  id: string
  recipe_id: string
  ai_generated_summary: string | null
  ai_cooking_difficulty_reason: string | null
  ai_ingredient_substitutions: Json
  ai_health_analysis: Json
  ai_regional_classification: Json
  ai_history_summary: string | null
  ai_confidence_score: number | null
  source_text: string | null
  source_url: string | null
  model_name: string | null
  created_at: string
}

export interface RecipeAiReviewJob {
  id: string
  recipe_id: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'applied' | 'rejected'
  review_type: string
  model_name: string | null
  started_at: string | null
  completed_at: string | null
  error_message: string | null
  created_by: string | null
  created_at: string
}

export interface RecipeAiReviewReport {
  id: string
  job_id: string
  recipe_id: string
  overall_score: number | null
  execution_score: number | null
  ingredient_score: number | null
  seo_score: number | null
  cultural_score: number | null
  shopping_score: number | null
  cook_with_me_score: number | null
  findings: Json
  warnings: Json
  proposed_updates: Json
  source_summary: Json
  created_at: string
}

export interface RecipeAiSourceCheck {
  id: string
  job_id: string
  recipe_id: string
  source_url: string | null
  source_title: string | null
  source_domain: string | null
  evidence_type: string | null
  extracted_claims: Json
  confidence_score: number | null
  created_at: string
}

export interface RecipeQualityOverview {
  recipe_id: string
  title: string
  slug: string
  status: 'draft' | 'published' | 'archived'
  is_published: boolean
  published_at: string | null
  diet_type: 'vegetarian' | 'non-vegetarian' | 'vegan' | 'eggetarian'
  meal_type: string
  cuisine: string
  hero_image_url: string | null
  recipe_meta_title: string | null
  recipe_meta_description: string | null
  ingredients_count: number
  steps_count: number
  steps_with_cues_count: number
  tips_count: number
  faqs_count: number
  history_count: number
  nutrition_count: number
  media_count: number
  latest_ai_job_status: 'pending' | 'running' | 'completed' | 'failed' | 'applied' | 'rejected' | null
  latest_completed_ai_overall_score: number | null
  latest_completed_ai_cook_with_me_score: number | null
  latest_completed_ai_findings: string[] | null
  latest_completed_ai_warnings: string[] | null
  seo_ready: boolean
  image_ready: boolean
  shopping_ready: boolean
  cook_with_me_ready: boolean
  history_ready: boolean
  nutrition_ready: boolean
  low_quality_score: boolean
  ai_review_running: boolean
  needs_ai_review: boolean
  ready_to_publish: boolean
}

