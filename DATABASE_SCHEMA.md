# RasoiSetu Database Schema

This document describes the current RasoiSetu Supabase/PostgreSQL schema from:

- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_rls_policies.sql`
- `supabase/migrations/003_create_admin_user.sql`
- `supabase/migrations/004_recipe_knowledge_graph.sql`

The model is intentionally more than a recipe table. It is a recipe knowledge graph covering execution, nutrition, culture, history, SEO, media, personalization, shopping, and AI enrichment.

## Extensions

| Extension | Purpose |
| --- | --- |
| `uuid-ossp` | UUID generation for the initial schema via `uuid_generate_v4()`. |
| `pgcrypto` | UUID generation via `gen_random_uuid()` and password hashing in admin seed SQL. |
| `pg_trgm` | Trigram indexes for ingredient/name search. |

## Enums

### `diet_type`

Values:

```text
vegetarian
non-vegetarian
vegan
eggetarian
```

### `difficulty_level`

Values:

```text
beginner
easy
medium
hard
expert
```

### `meal_type`

Values:

```text
breakfast
lunch
dinner
snack
dessert
drink
appetizer
side
```

### `cuisine_type`

Values:

```text
punjabi
gujarati
maharashtrian
south-indian
bengali
rajasthani
goan
hyderabadi
kashmiri
north-east
bihari
odia
mughlai
chettinad
kerala
andhra
tamil
karnataka
indo-chinese
street-food
pan-indian
```

## Core Tables

### `profiles`

Extends Supabase `auth.users`.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key references auth.users(id) on delete cascade` |
| `email` | `text not null` |
| `full_name` | `text` |
| `avatar_url` | `text` |
| `bio` | `text` |
| `is_admin` | `boolean not null default false` |
| `created_at` | `timestamptz not null default now()` |
| `updated_at` | `timestamptz not null default now()` |

### `categories`

Navigation, taxonomy, SEO category pages, and recipe grouping.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `name` | `text not null` |
| `slug` | `text not null unique` |
| `description` | `text` |
| `image_url` | `text` |
| `icon` | `text` |
| `parent_id` | `uuid references categories(id) on delete set null` |
| `display_order` | `int not null default 0` |
| `is_active` | `boolean not null default true` |
| `meta_title` | `text` |
| `meta_description` | `text` |
| `created_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_categories_slug on categories(slug)
idx_categories_parent on categories(parent_id)
```

### `tags`

Flexible labels for recipes.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `name` | `text not null` |
| `slug` | `text not null unique` |
| `created_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_tags_slug on tags(slug)
```

## Recipe Entity

### `recipes`

Main recipe record. This table contains the original recipe page fields plus knowledge-graph fields from migration `004`.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `title` | `text not null` |
| `slug` | `text not null unique` |
| `description` | `text not null` |
| `excerpt` | `text` |
| `hero_image_url` | `text` |
| `gallery_images` | `text[] not null default '{}'` |
| `prep_time_minutes` | `int not null default 0 check (prep_time_minutes >= 0)` |
| `cook_time_minutes` | `int not null default 0 check (cook_time_minutes >= 0)` |
| `total_time_minutes` | `int not null default 0 check (total_time_minutes >= 0)` |
| `servings` | `int not null default 4 check (servings > 0)` |
| `servings_unit` | `text not null default 'servings'` |
| `difficulty` | `difficulty_level not null default 'medium'` |
| `diet_type` | `diet_type not null default 'vegetarian'` |
| `meal_type` | `meal_type not null default 'lunch'` |
| `cuisine` | `cuisine_type not null default 'pan-indian'` |
| `allergens` | `text[] not null default '{}'` |
| `storage_instructions` | `text` |
| `reheating_instructions` | `text` |
| `is_featured` | `boolean not null default false` |
| `is_published` | `boolean not null default false` |
| `is_sponsored` | `boolean not null default false` |
| `view_count` | `bigint not null default 0` |
| `average_rating` | `numeric(3,2) not null default 0` |
| `review_count` | `int not null default 0` |
| `author_id` | `uuid references profiles(id) on delete set null` |
| `meta_title` | `text` |
| `meta_description` | `text` |
| `og_image_url` | `text` |
| `canonical_url` | `text` |
| `schema_markup` | `jsonb` |
| `short_description` | `text` |
| `long_description` | `text` |
| `recipe_type` | `text` |
| `cuisine_id` | `uuid references cuisines(id) on delete set null` |
| `region_id` | `uuid references regions(id) on delete set null` |
| `cooking_skill_level` | `text` |
| `resting_time_minutes` | `int not null default 0 check (resting_time_minutes >= 0)` |
| `yield_quantity` | `text` |
| `taste_profile` | `jsonb not null default '{}'::jsonb` |
| `texture_profile` | `jsonb not null default '[]'::jsonb` |
| `diet_tags` | `jsonb not null default '[]'::jsonb` |
| `meal_context` | `jsonb not null default '[]'::jsonb` |
| `health_tags` | `jsonb not null default '[]'::jsonb` |
| `allergen_tags` | `jsonb not null default '[]'::jsonb` |
| `spice_level` | `int check (spice_level between 0 and 5)` |
| `is_traditional` | `boolean not null default false` |
| `is_fusion` | `boolean not null default false` |
| `is_festival_recipe` | `boolean not null default false` |
| `is_seasonal` | `boolean not null default false` |
| `status` | `text not null default 'draft' check (status in ('draft', 'published', 'archived'))` |
| `source_type` | `text` |
| `created_at` | `timestamptz not null default now()` |
| `updated_at` | `timestamptz not null default now()` |
| `published_at` | `timestamptz` |

Indexes:

```sql
idx_recipes_slug on recipes(slug)
idx_recipes_published on recipes(is_published, published_at desc)
idx_recipes_featured on recipes(is_featured, is_published)
idx_recipes_cuisine on recipes(cuisine)
idx_recipes_meal_type on recipes(meal_type)
idx_recipes_diet_type on recipes(diet_type)
idx_recipes_difficulty on recipes(difficulty)
idx_recipes_author on recipes(author_id)
idx_recipes_view_count on recipes(view_count desc)
idx_recipes_rating on recipes(average_rating desc)
idx_recipes_fts using gin(to_tsvector('english', title + description))
idx_recipes_cuisine_id on recipes(cuisine_id)
idx_recipes_region_id on recipes(region_id)
idx_recipes_status on recipes(status)
idx_recipes_spice_level on recipes(spice_level)
idx_recipes_diet_tags using gin(diet_tags)
idx_recipes_meal_context using gin(meal_context)
idx_recipes_health_tags using gin(health_tags)
idx_recipes_allergen_tags using gin(allergen_tags)
```

## Junction Tables

### `recipe_categories`

Many-to-many recipe/category links.

| Column | Type / Constraints |
| --- | --- |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `category_id` | `uuid not null references categories(id) on delete cascade` |

Primary key:

```sql
primary key (recipe_id, category_id)
```

Index:

```sql
idx_recipe_categories_category on recipe_categories(category_id)
```

### `recipe_tags`

Many-to-many recipe/tag links.

| Column | Type / Constraints |
| --- | --- |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `tag_id` | `uuid not null references tags(id) on delete cascade` |

Primary key:

```sql
primary key (recipe_id, tag_id)
```

Index:

```sql
idx_recipe_tags_tag on recipe_tags(tag_id)
```

## Recipe Execution Tables

### `recipe_ingredients`

Recipe-specific ingredient amounts plus normalized ingredient reference.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `group_name` | `text` |
| `ingredient_name` | `text not null` |
| `quantity` | `text` |
| `unit` | `text` |
| `notes` | `text` |
| `is_optional` | `boolean not null default false` |
| `display_order` | `int not null default 0` |
| `ingredient_id` | `uuid references ingredients(id) on delete set null` |
| `display_quantity` | `text` |
| `preparation_note` | `text` |
| `ingredient_role` | `text` |
| `is_core_ingredient` | `boolean not null default false` |
| `sequence_order` | `int` |

Indexes:

```sql
idx_ingredients_recipe on recipe_ingredients(recipe_id, display_order)
idx_recipe_ingredients_ingredient on recipe_ingredients(ingredient_id)
idx_recipe_ingredients_sequence on recipe_ingredients(recipe_id, sequence_order)
```

### `recipe_steps`

Step-by-step cooking instructions plus sensory cues.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `step_number` | `int not null` |
| `title` | `text` |
| `description` | `text not null` |
| `image_url` | `text` |
| `duration_minutes` | `int` |
| `tips` | `text` |
| `estimated_time_minutes` | `int` |
| `temperature_value` | `numeric` |
| `temperature_unit` | `text` |
| `flame_level` | `text` |
| `technique` | `text` |
| `visual_cue` | `text` |
| `sound_cue` | `text` |
| `smell_cue` | `text` |
| `common_mistake` | `text` |
| `correction_tip` | `text` |
| `video_url` | `text` |
| `sequence_order` | `int` |

Constraints:

```sql
unique (recipe_id, step_number)
```

Indexes:

```sql
idx_steps_recipe on recipe_steps(recipe_id, step_number)
idx_recipe_steps_sequence on recipe_steps(recipe_id, sequence_order)
idx_recipe_steps_technique on recipe_steps(technique)
```

### `cooking_techniques`

Reusable cooking method knowledge.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `name` | `text not null` |
| `slug` | `text not null unique` |
| `description` | `text` |
| `traditional_method` | `text` |
| `modern_method` | `text` |
| `common_mistakes` | `text` |
| `expert_tips` | `text` |
| `related_equipment` | `jsonb not null default '[]'::jsonb` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_cooking_techniques_slug on cooking_techniques(slug)
```

### `equipment`

Kitchen equipment master table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `name` | `text not null` |
| `slug` | `text not null unique` |
| `equipment_type` | `text` |
| `traditional_name` | `text` |
| `description` | `text` |
| `buying_tips` | `text` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_equipment_slug on equipment(slug)
```

### `recipe_equipment`

Recipe/equipment link table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `equipment_id` | `uuid not null references equipment(id) on delete cascade` |
| `is_required` | `boolean not null default true` |
| `alternative_equipment` | `text` |
| `created_at` | `timestamptz not null default now()` |

Constraints:

```sql
unique (recipe_id, equipment_id)
```

Indexes:

```sql
idx_recipe_equipment_recipe on recipe_equipment(recipe_id)
idx_recipe_equipment_equipment on recipe_equipment(equipment_id)
```

## Nutrition And Tips

### `recipe_nutrition`

Nutrition facts per recipe.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `recipe_id` | `uuid not null unique references recipes(id) on delete cascade` |
| `serving_size` | `text not null default '1 serving'` |
| `calories` | `numeric` |
| `protein_g` | `numeric` |
| `carbohydrates_g` | `numeric` |
| `fat_g` | `numeric` |
| `saturated_fat_g` | `numeric` |
| `fiber_g` | `numeric` |
| `sugar_g` | `numeric` |
| `sodium_mg` | `numeric` |
| `cholesterol_mg` | `numeric` |
| `vitamin_c_mg` | `numeric` |
| `calcium_mg` | `numeric` |
| `iron_mg` | `numeric` |
| `potassium_mg` | `numeric` |
| `nutrition_notes` | `text` |
| `is_estimated` | `boolean not null default true` |
| `updated_at` | `timestamptz not null default now()` |

Index:

```sql
idx_recipe_nutrition_estimated on recipe_nutrition(is_estimated)
```

### `recipe_tips`

Tips, mistakes, shortcuts, and troubleshooting notes.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `tip` | `text not null` |
| `display_order` | `int not null default 0` |
| `tip_type` | `text` |
| `title` | `text` |
| `description` | `text` |

Indexes:

```sql
idx_tips_recipe on recipe_tips(recipe_id, display_order)
idx_recipe_tips_type on recipe_tips(tip_type)
```

### `recipe_faqs`

Recipe FAQ content for page UX and FAQ schema.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `question` | `text not null` |
| `answer` | `text not null` |
| `display_order` | `int not null default 0` |

Index:

```sql
idx_faqs_recipe on recipe_faqs(recipe_id, display_order)
```

## Culture And Knowledge Graph

### `cuisines`

Cuisine master table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `name` | `text not null` |
| `slug` | `text not null unique` |
| `description` | `text` |
| `country` | `text not null default 'India'` |
| `cultural_notes` | `text` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_cuisines_slug on cuisines(slug)
```

### `regions`

Geographic food culture master table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `country` | `text not null default 'India'` |
| `state` | `text` |
| `district` | `text` |
| `city_or_area` | `text` |
| `region_name` | `text not null` |
| `slug` | `text not null unique` |
| `geo_notes` | `text` |
| `food_culture_notes` | `text` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_regions_slug on regions(slug)
```

### `recipe_history`

Historical and cultural layer for a recipe.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null unique references recipes(id) on delete cascade` |
| `origin_story` | `text` |
| `historical_period` | `text` |
| `estimated_origin_year` | `int` |
| `estimated_origin_century` | `text` |
| `origin_region_id` | `uuid references regions(id) on delete set null` |
| `cultural_significance` | `text` |
| `religious_significance` | `text` |
| `festival_connection` | `text` |
| `community_connection` | `text` |
| `evolution_notes` | `text` |
| `migration_story` | `text` |
| `royal_or_folk_origin` | `text` |
| `traditional_cooking_method` | `text` |
| `old_names` | `jsonb not null default '[]'::jsonb` |
| `folklore_or_legend` | `text` |
| `source_references` | `jsonb not null default '[]'::jsonb` |
| `confidence_score` | `numeric(3,2) check (confidence_score between 0 and 1)` |
| `created_at` | `timestamptz not null default now()` |
| `updated_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_recipe_history_recipe on recipe_history(recipe_id)
idx_recipe_history_origin_region on recipe_history(origin_region_id)
```

### `recipe_timeline_events`

Timeline entries for recipe history/evolution.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `event_year` | `int` |
| `event_period` | `text` |
| `event_title` | `text not null` |
| `event_description` | `text` |
| `location` | `text` |
| `source_reference` | `text` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_recipe_timeline_recipe on recipe_timeline_events(recipe_id, event_year)
```

## Ingredients Master

### `ingredients`

Normalized ingredient intelligence table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `name` | `text not null` |
| `slug` | `text not null unique` |
| `english_name` | `text` |
| `hindi_name` | `text` |
| `marathi_name` | `text` |
| `regional_names` | `jsonb not null default '{}'::jsonb` |
| `category` | `text` |
| `description` | `text` |
| `seasonal_availability` | `jsonb not null default '[]'::jsonb` |
| `nutrition_profile` | `jsonb not null default '{}'::jsonb` |
| `storage_tips` | `text` |
| `buying_tips` | `text` |
| `common_substitutes` | `jsonb not null default '[]'::jsonb` |
| `allergen_flag` | `boolean not null default false` |
| `created_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_ingredients_slug on ingredients(slug)
idx_ingredients_category on ingredients(category)
idx_ingredients_name_trgm on ingredients using gin(name gin_trgm_ops)
idx_ingredients_regional_names on ingredients using gin(regional_names)
```

## Variants And Occasions

### `recipe_variations`

Legacy/simple recipe variation text table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `title` | `text not null` |
| `description` | `text not null` |
| `display_order` | `int not null default 0` |

Index:

```sql
idx_variations_recipe on recipe_variations(recipe_id, display_order)
```

### `recipe_variants`

Knowledge-graph variant table for regional, dietary, modern, restaurant, street, and festival variants.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `parent_recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `variant_recipe_id` | `uuid references recipes(id) on delete set null` |
| `variant_name` | `text not null` |
| `variant_type` | `text` |
| `region_id` | `uuid references regions(id) on delete set null` |
| `description` | `text` |
| `difference_summary` | `text` |
| `ingredient_changes` | `jsonb not null default '{}'::jsonb` |
| `step_changes` | `jsonb not null default '{}'::jsonb` |
| `created_at` | `timestamptz not null default now()` |

Constraints:

```sql
unique (parent_recipe_id, variant_name)
```

Indexes:

```sql
idx_recipe_variants_parent on recipe_variants(parent_recipe_id)
idx_recipe_variants_region on recipe_variants(region_id)
```

### `occasions`

Festival, ritual, fasting, wedding, and seasonal occasion master table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `name` | `text not null` |
| `slug` | `text not null unique` |
| `occasion_type` | `text` |
| `religion_or_community` | `text` |
| `region_id` | `uuid references regions(id) on delete set null` |
| `description` | `text` |
| `food_significance` | `text` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_occasions_slug on occasions(slug)
```

### `recipe_occasions`

Recipe/occasion link table.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `occasion_id` | `uuid not null references occasions(id) on delete cascade` |
| `significance_note` | `text` |
| `created_at` | `timestamptz not null default now()` |

Constraints:

```sql
unique (recipe_id, occasion_id)
```

Indexes:

```sql
idx_recipe_occasions_recipe on recipe_occasions(recipe_id)
idx_recipe_occasions_occasion on recipe_occasions(occasion_id)
```

## Serving And Storage

### `recipe_serving_suggestions`

Serving style, pairings, and plating notes.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `serving_style` | `text` |
| `pair_with` | `text` |
| `plating_notes` | `text` |
| `traditional_serving_notes` | `text` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_recipe_serving_recipe on recipe_serving_suggestions(recipe_id)
```

### `recipe_storage`

Shelf life, storage, reheating, and portability metadata.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null unique references recipes(id) on delete cascade` |
| `room_temperature_shelf_life` | `text` |
| `refrigerated_shelf_life` | `text` |
| `freezer_shelf_life` | `text` |
| `storage_container` | `text` |
| `reheating_method` | `text` |
| `spoilage_signs` | `text` |
| `travel_friendly` | `boolean not null default false` |
| `lunchbox_friendly` | `boolean not null default false` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_recipe_storage_recipe on recipe_storage(recipe_id)
```

## Media And SEO

### `recipe_media`

Images, videos, reels, thumbnails, step media, and captions.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `media_type` | `text not null` |
| `url` | `text not null` |
| `alt_text` | `text` |
| `caption` | `text` |
| `sequence_order` | `int` |
| `is_primary` | `boolean not null default false` |
| `created_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_recipe_media_recipe on recipe_media(recipe_id, sequence_order)
idx_recipe_media_recipe_url unique on recipe_media(recipe_id, url)
idx_recipe_media_primary on recipe_media(recipe_id, is_primary)
```

### `recipe_seo`

SEO and structured-data metadata.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null unique references recipes(id) on delete cascade` |
| `meta_title` | `text` |
| `meta_description` | `text` |
| `keywords` | `jsonb not null default '[]'::jsonb` |
| `search_intent` | `text` |
| `faq_schema` | `jsonb not null default '[]'::jsonb` |
| `recipe_schema_jsonld` | `jsonb` |
| `canonical_url` | `text` |
| `created_at` | `timestamptz not null default now()` |
| `updated_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_recipe_seo_recipe on recipe_seo(recipe_id)
idx_recipe_seo_keywords on recipe_seo using gin(keywords)
```

## Reviews And Personalization

### `reviews`

Community reviews, ratings, moderation, and user variations.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `user_id` | `uuid not null references profiles(id) on delete cascade` |
| `rating` | `int not null check (rating between 1 and 5)` |
| `title` | `text` |
| `body` | `text` |
| `is_approved` | `boolean not null default false` |
| `helpful_count` | `int not null default 0` |
| `user_variation` | `text` |
| `image_url` | `text` |
| `moderation_status` | `text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected'))` |
| `created_at` | `timestamptz not null default now()` |
| `updated_at` | `timestamptz not null default now()` |

Constraints:

```sql
unique (recipe_id, user_id)
```

Indexes:

```sql
idx_reviews_recipe on reviews(recipe_id, is_approved, created_at desc)
idx_reviews_user on reviews(user_id)
idx_reviews_moderation_status on reviews(moderation_status)
```

### `saved_recipes`

Saved recipe records.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `user_id` | `uuid not null references profiles(id) on delete cascade` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `created_at` | `timestamptz not null default now()` |

Constraints:

```sql
unique (user_id, recipe_id)
```

Index:

```sql
idx_saved_recipes_user on saved_recipes(user_id, created_at desc)
```

### `user_recipe_interactions`

Richer personalization table for saved, cooked, liked, rated, and noted recipes.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `user_id` | `uuid not null references profiles(id) on delete cascade` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `is_saved` | `boolean not null default false` |
| `is_cooked` | `boolean not null default false` |
| `is_liked` | `boolean not null default false` |
| `rating` | `int check (rating between 1 and 5)` |
| `personal_notes` | `text` |
| `last_viewed_at` | `timestamptz` |
| `cooked_at` | `timestamptz` |
| `created_at` | `timestamptz not null default now()` |

Constraints:

```sql
unique (user_id, recipe_id)
```

Indexes:

```sql
idx_user_recipe_interactions_user on user_recipe_interactions(user_id)
idx_user_recipe_interactions_recipe on user_recipe_interactions(recipe_id)
```

## Meal Planning

### `meal_plans`

User meal plan headers.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `user_id` | `uuid not null references profiles(id) on delete cascade` |
| `name` | `text not null default 'My Meal Plan'` |
| `start_date` | `date not null` |
| `end_date` | `date not null` |
| `created_at` | `timestamptz not null default now()` |

Constraints:

```sql
check (end_date >= start_date)
```

Index:

```sql
idx_meal_plans_user on meal_plans(user_id)
```

### `meal_plan_entries`

Recipe assignments inside a meal plan.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `meal_plan_id` | `uuid not null references meal_plans(id) on delete cascade` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `planned_date` | `date not null` |
| `meal_type` | `meal_type not null` |
| `servings` | `int not null default 2 check (servings > 0)` |

Index:

```sql
idx_meal_plan_entries_plan on meal_plan_entries(meal_plan_id, planned_date)
```

## Shopping And Commerce

### `shopping_lists`

General user shopping list headers.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `user_id` | `uuid not null references profiles(id) on delete cascade` |
| `name` | `text not null default 'My Shopping List'` |
| `is_completed` | `boolean not null default false` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_shopping_lists_user on shopping_lists(user_id)
```

### `shopping_list_items`

Items inside general shopping lists.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default uuid_generate_v4()` |
| `shopping_list_id` | `uuid not null references shopping_lists(id) on delete cascade` |
| `ingredient_name` | `text not null` |
| `quantity` | `text` |
| `unit` | `text` |
| `is_checked` | `boolean not null default false` |
| `display_order` | `int not null default 0` |

Index:

```sql
idx_shopping_list_items_list on shopping_list_items(shopping_list_id, display_order)
```

### `recipe_shopping_items`

Recipe default buy list tied to normalized ingredients.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `ingredient_id` | `uuid references ingredients(id) on delete set null` |
| `default_quantity` | `text` |
| `buying_note` | `text` |
| `is_essential` | `boolean not null default true` |
| `created_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_recipe_shopping_items_recipe on recipe_shopping_items(recipe_id)
idx_recipe_shopping_items_ingredient on recipe_shopping_items(ingredient_id)
```

### `user_recipe_shopping_lists`

Recipe-aware missing-ingredient and quote/order workflow.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `user_id` | `uuid not null references profiles(id) on delete cascade` |
| `recipe_id` | `uuid references recipes(id) on delete set null` |
| `serving_size` | `int` |
| `missing_items` | `jsonb not null default '[]'::jsonb` |
| `locality` | `text` |
| `pincode` | `text` |
| `status` | `text not null default 'draft' check (status in ('draft', 'quote_requested', 'quoted', 'ordered', 'delivered', 'cancelled'))` |
| `created_at` | `timestamptz not null default now()` |

Indexes:

```sql
idx_user_recipe_shopping_lists_user on user_recipe_shopping_lists(user_id, created_at desc)
idx_user_recipe_shopping_lists_recipe on user_recipe_shopping_lists(recipe_id)
```

## AI Enrichment

### `recipe_ai_metadata`

AI-generated enrichment, substitutions, health analysis, regional classification, and provenance.

| Column | Type / Constraints |
| --- | --- |
| `id` | `uuid primary key default gen_random_uuid()` |
| `recipe_id` | `uuid not null references recipes(id) on delete cascade` |
| `ai_generated_summary` | `text` |
| `ai_cooking_difficulty_reason` | `text` |
| `ai_ingredient_substitutions` | `jsonb not null default '[]'::jsonb` |
| `ai_health_analysis` | `jsonb not null default '{}'::jsonb` |
| `ai_regional_classification` | `jsonb not null default '{}'::jsonb` |
| `ai_history_summary` | `text` |
| `ai_confidence_score` | `numeric(3,2) check (ai_confidence_score between 0 and 1)` |
| `source_text` | `text` |
| `source_url` | `text` |
| `model_name` | `text` |
| `created_at` | `timestamptz not null default now()` |

Index:

```sql
idx_recipe_ai_metadata_recipe on recipe_ai_metadata(recipe_id, created_at desc)
```

## Functions

| Function | Purpose |
| --- | --- |
| `handle_new_user()` | Creates a `profiles` row after Supabase auth signup. |
| `touch_updated_at()` | Updates `updated_at` on row updates. |
| `update_recipe_rating()` | Recalculates `recipes.average_rating` and `recipes.review_count` from approved reviews. |
| `increment_recipe_views(recipe_id uuid)` | Atomically increments recipe view count. |
| `is_admin()` | Checks whether `auth.uid()` belongs to an admin profile. |
| `slugify_text(value text)` | Converts text to a stable lowercase URL-safe slug. |
| `can_view_recipe(target_recipe_id uuid)` | Shared RLS helper for recipe detail tables. |
| `sync_recipe_graph_fields()` | Keeps graph recipe fields synced from existing recipe columns. |
| `sync_recipe_ingredient_graph_fields()` | Auto-creates/links normalized ingredients and fills quantity/prep metadata. |
| `sync_recipe_step_graph_fields()` | Syncs step sequence and estimated time metadata. |

## Triggers

| Trigger | Table | Timing | Function |
| --- | --- | --- | --- |
| `on_auth_user_created` | `auth.users` | `after insert` | `handle_new_user()` |
| `recipes_updated_at` | `recipes` | `before update` | `touch_updated_at()` |
| `reviews_updated_at` | `reviews` | `before update` | `touch_updated_at()` |
| `reviews_update_recipe_rating` | `reviews` | `after insert/update/delete` | `update_recipe_rating()` |
| `recipe_history_updated_at` | `recipe_history` | `before update` | `touch_updated_at()` |
| `recipe_nutrition_updated_at` | `recipe_nutrition` | `before update` | `touch_updated_at()` |
| `recipe_seo_updated_at` | `recipe_seo` | `before update` | `touch_updated_at()` |
| `recipes_graph_fields` | `recipes` | `before insert/update` | `sync_recipe_graph_fields()` |
| `recipe_ingredients_graph_fields` | `recipe_ingredients` | `before insert/update` | `sync_recipe_ingredient_graph_fields()` |
| `recipe_steps_graph_fields` | `recipe_steps` | `before insert/update` | `sync_recipe_step_graph_fields()` |

## RLS Policy Summary

### Public read tables

These are readable by the public:

```text
profiles
categories
tags
cuisines
regions
ingredients
cooking_techniques
equipment
occasions
```

### Recipe visibility

Public users can read published recipes. Recipe authors and admins can read drafts they own or manage.

Recipe detail tables use parent recipe visibility:

```text
recipe_ingredients
recipe_steps
recipe_nutrition
recipe_tips
recipe_faqs
recipe_variations
recipe_history
recipe_timeline_events
recipe_equipment
recipe_variants
recipe_occasions
recipe_serving_suggestions
recipe_storage
recipe_media
recipe_seo
recipe_shopping_items
recipe_ai_metadata
```

### Admin-managed tables

Admins can write recipe content, taxonomy, graph metadata, SEO, shopping defaults, AI metadata, and moderation-related data.

### User-owned tables

Users manage only their own rows in:

```text
saved_recipes
meal_plans
meal_plan_entries
shopping_lists
shopping_list_items
user_recipe_interactions
user_recipe_shopping_lists
reviews
```

## Storage Buckets

Expected Supabase Storage buckets:

| Bucket | Access / Purpose |
| --- | --- |
| `recipe-images` | Public, image uploads under `recipe-images/{recipe_id}/{filename}`. |
| `avatars` | Public, avatar uploads under `avatars/{user_id}/{filename}`. |

## Seed Data

### Seeded categories

```text
Vegetarian
Non-Vegetarian
Breakfast
Lunch
Dinner
Snacks
Street Food
Desserts
Drinks
Healthy
Quick Recipes
Festival Recipes
Kids Recipes
Seasonal
Punjabi
Gujarati
Maharashtrian
South Indian
Bengali
Rajasthani
Goan
Hyderabadi
Kashmiri
Kerala
```

### Seeded reference masters

Migration `004` seeds initial records for:

```text
cuisines
regions
occasions
cooking_techniques
equipment
```

## Recommended Product Pillars

| Pillar | Tables |
| --- | --- |
| Recipe Execution | `recipes`, `recipe_ingredients`, `ingredients`, `recipe_steps`, `cooking_techniques`, `equipment`, `recipe_equipment` |
| Recipe Intelligence | `recipe_nutrition`, `recipe_tips`, `recipe_faqs`, `recipe_ai_metadata`, `recipe_seo` |
| Recipe Culture | `cuisines`, `regions`, `recipe_history`, `recipe_timeline_events`, `occasions`, `recipe_occasions`, `recipe_variants` |
| Recipe Commerce | `recipe_shopping_items`, `user_recipe_shopping_lists`, `shopping_lists`, `shopping_list_items` |
| User Experience | `profiles`, `reviews`, `saved_recipes`, `user_recipe_interactions`, `meal_plans`, `meal_plan_entries` |

