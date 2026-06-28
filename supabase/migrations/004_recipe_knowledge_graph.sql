-- ============================================================
-- RasoiSetu - Recipe Knowledge Graph Expansion
-- Additive schema for culture, history, nutrition, shopping,
-- media, SEO, AI metadata, and normalized ingredient intelligence.
-- ============================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ============================================================
-- SHARED HELPERS
-- ============================================================

create or replace function public.slugify_text(value text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(value, '')), '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.can_view_recipe(target_recipe_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.recipes
    where id = target_recipe_id
      and (
        is_published = true
        or author_id = auth.uid()
        or public.is_admin()
      )
  );
$$;

-- ============================================================
-- MASTER DATA: CUISINES, REGIONS, INGREDIENTS
-- ============================================================

create table if not exists public.cuisines (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  slug           text not null unique,
  description    text,
  country        text not null default 'India',
  cultural_notes text,
  created_at     timestamptz not null default now()
);

create table if not exists public.regions (
  id                 uuid primary key default gen_random_uuid(),
  country            text not null default 'India',
  state              text,
  district           text,
  city_or_area       text,
  region_name        text not null,
  slug               text not null unique,
  geo_notes          text,
  food_culture_notes text,
  created_at         timestamptz not null default now()
);

create table if not exists public.ingredients (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  slug                  text not null unique,
  english_name          text,
  hindi_name            text,
  marathi_name          text,
  regional_names        jsonb not null default '{}'::jsonb,
  category              text,
  description           text,
  seasonal_availability jsonb not null default '[]'::jsonb,
  nutrition_profile     jsonb not null default '{}'::jsonb,
  storage_tips          text,
  buying_tips           text,
  common_substitutes    jsonb not null default '[]'::jsonb,
  allergen_flag         boolean not null default false,
  created_at            timestamptz not null default now()
);

create index if not exists idx_cuisines_slug on public.cuisines(slug);
create index if not exists idx_regions_slug on public.regions(slug);
create index if not exists idx_ingredients_slug on public.ingredients(slug);
create index if not exists idx_ingredients_category on public.ingredients(category);
create index if not exists idx_ingredients_name_trgm on public.ingredients using gin(name gin_trgm_ops);
create index if not exists idx_ingredients_regional_names on public.ingredients using gin(regional_names);

-- ============================================================
-- RECIPES: ADD KNOWLEDGE-GRAPH FIELDS WITHOUT BREAKING UI
-- ============================================================

alter table public.recipes
  add column if not exists short_description text,
  add column if not exists long_description text,
  add column if not exists recipe_type text,
  add column if not exists cuisine_id uuid references public.cuisines(id) on delete set null,
  add column if not exists region_id uuid references public.regions(id) on delete set null,
  add column if not exists cooking_skill_level text,
  add column if not exists resting_time_minutes int not null default 0 check (resting_time_minutes >= 0),
  add column if not exists yield_quantity text,
  add column if not exists taste_profile jsonb not null default '{}'::jsonb,
  add column if not exists texture_profile jsonb not null default '[]'::jsonb,
  add column if not exists diet_tags jsonb not null default '[]'::jsonb,
  add column if not exists meal_context jsonb not null default '[]'::jsonb,
  add column if not exists health_tags jsonb not null default '[]'::jsonb,
  add column if not exists allergen_tags jsonb not null default '[]'::jsonb,
  add column if not exists spice_level int check (spice_level between 0 and 5),
  add column if not exists is_traditional boolean not null default false,
  add column if not exists is_fusion boolean not null default false,
  add column if not exists is_festival_recipe boolean not null default false,
  add column if not exists is_seasonal boolean not null default false,
  add column if not exists status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  add column if not exists source_type text;

create index if not exists idx_recipes_cuisine_id on public.recipes(cuisine_id);
create index if not exists idx_recipes_region_id on public.recipes(region_id);
create index if not exists idx_recipes_status on public.recipes(status);
create index if not exists idx_recipes_spice_level on public.recipes(spice_level);
create index if not exists idx_recipes_diet_tags on public.recipes using gin(diet_tags);
create index if not exists idx_recipes_meal_context on public.recipes using gin(meal_context);
create index if not exists idx_recipes_health_tags on public.recipes using gin(health_tags);
create index if not exists idx_recipes_allergen_tags on public.recipes using gin(allergen_tags);

create or replace function public.sync_recipe_graph_fields()
returns trigger
language plpgsql
as $$
begin
  new.short_description := coalesce(new.short_description, new.excerpt, new.description);
  new.long_description := coalesce(new.long_description, new.description);
  new.recipe_type := coalesce(new.recipe_type, new.meal_type::text);

  if new.cuisine_id is null then
    select id
    into new.cuisine_id
    from public.cuisines
    where slug = new.cuisine::text
    limit 1;
  end if;

  if new.is_published then
    new.status := 'published';
  elsif new.status = 'published' then
    new.status := 'draft';
  end if;

  if new.diet_tags is null or new.diet_tags = '[]'::jsonb then
    new.diet_tags := jsonb_build_array(new.diet_type::text);
  end if;

  if new.meal_context is null or new.meal_context = '[]'::jsonb then
    new.meal_context := jsonb_build_array(new.meal_type::text);
  end if;

  if new.allergen_tags is null or new.allergen_tags = '[]'::jsonb then
    new.allergen_tags := to_jsonb(new.allergens);
  end if;

  return new;
end;
$$;

-- ============================================================
-- CULTURE: HISTORY AND TIMELINE
-- ============================================================

create table if not exists public.recipe_history (
  id                         uuid primary key default gen_random_uuid(),
  recipe_id                  uuid not null unique references public.recipes(id) on delete cascade,
  origin_story               text,
  historical_period          text,
  estimated_origin_year      int,
  estimated_origin_century   text,
  origin_region_id           uuid references public.regions(id) on delete set null,
  cultural_significance      text,
  religious_significance     text,
  festival_connection        text,
  community_connection       text,
  evolution_notes            text,
  migration_story            text,
  royal_or_folk_origin       text,
  traditional_cooking_method text,
  old_names                  jsonb not null default '[]'::jsonb,
  folklore_or_legend         text,
  source_references          jsonb not null default '[]'::jsonb,
  confidence_score           numeric(3,2) check (confidence_score between 0 and 1),
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);

create table if not exists public.recipe_timeline_events (
  id                uuid primary key default gen_random_uuid(),
  recipe_id         uuid not null references public.recipes(id) on delete cascade,
  event_year        int,
  event_period      text,
  event_title       text not null,
  event_description text,
  location          text,
  source_reference  text,
  created_at        timestamptz not null default now()
);

create index if not exists idx_recipe_history_recipe on public.recipe_history(recipe_id);
create index if not exists idx_recipe_history_origin_region on public.recipe_history(origin_region_id);
create index if not exists idx_recipe_timeline_recipe on public.recipe_timeline_events(recipe_id, event_year);

-- ============================================================
-- EXECUTION: INGREDIENTS, STEPS, TECHNIQUES, EQUIPMENT
-- ============================================================

alter table public.recipe_ingredients
  add column if not exists ingredient_id uuid references public.ingredients(id) on delete set null,
  add column if not exists display_quantity text,
  add column if not exists preparation_note text,
  add column if not exists ingredient_role text,
  add column if not exists is_core_ingredient boolean not null default false,
  add column if not exists sequence_order int;

alter table public.recipe_steps
  add column if not exists estimated_time_minutes int,
  add column if not exists temperature_value numeric,
  add column if not exists temperature_unit text,
  add column if not exists flame_level text,
  add column if not exists technique text,
  add column if not exists visual_cue text,
  add column if not exists sound_cue text,
  add column if not exists smell_cue text,
  add column if not exists common_mistake text,
  add column if not exists correction_tip text,
  add column if not exists video_url text,
  add column if not exists sequence_order int;

create table if not exists public.cooking_techniques (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  slug              text not null unique,
  description       text,
  traditional_method text,
  modern_method     text,
  common_mistakes   text,
  expert_tips       text,
  related_equipment jsonb not null default '[]'::jsonb,
  created_at        timestamptz not null default now()
);

create table if not exists public.equipment (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  slug             text not null unique,
  equipment_type   text,
  traditional_name text,
  description      text,
  buying_tips      text,
  created_at       timestamptz not null default now()
);

create table if not exists public.recipe_equipment (
  id                    uuid primary key default gen_random_uuid(),
  recipe_id             uuid not null references public.recipes(id) on delete cascade,
  equipment_id          uuid not null references public.equipment(id) on delete cascade,
  is_required           boolean not null default true,
  alternative_equipment text,
  created_at            timestamptz not null default now(),
  unique (recipe_id, equipment_id)
);

create index if not exists idx_recipe_ingredients_ingredient on public.recipe_ingredients(ingredient_id);
create index if not exists idx_recipe_ingredients_sequence on public.recipe_ingredients(recipe_id, sequence_order);
create index if not exists idx_recipe_steps_sequence on public.recipe_steps(recipe_id, sequence_order);
create index if not exists idx_recipe_steps_technique on public.recipe_steps(technique);
create index if not exists idx_cooking_techniques_slug on public.cooking_techniques(slug);
create index if not exists idx_equipment_slug on public.equipment(slug);
create index if not exists idx_recipe_equipment_recipe on public.recipe_equipment(recipe_id);
create index if not exists idx_recipe_equipment_equipment on public.recipe_equipment(equipment_id);

create or replace function public.sync_recipe_ingredient_graph_fields()
returns trigger
language plpgsql
as $$
declare
  ingredient_slug text;
begin
  new.sequence_order := coalesce(new.sequence_order, new.display_order);
  new.display_quantity := coalesce(
    new.display_quantity,
    nullif(trim(both ' ' from concat_ws(' ', new.quantity, new.unit)), '')
  );
  new.preparation_note := coalesce(new.preparation_note, new.notes);

  ingredient_slug := public.slugify_text(new.ingredient_name);

  if new.ingredient_id is null and ingredient_slug <> '' then
    insert into public.ingredients as target (name, slug, english_name)
    values (new.ingredient_name, ingredient_slug, new.ingredient_name)
    on conflict (slug) do update
    set
      name = excluded.name,
      english_name = coalesce(target.english_name, excluded.english_name)
    returning id into new.ingredient_id;
  end if;

  return new;
end;
$$;

create or replace function public.sync_recipe_step_graph_fields()
returns trigger
language plpgsql
as $$
begin
  new.sequence_order := coalesce(new.sequence_order, new.step_number);
  new.estimated_time_minutes := coalesce(new.estimated_time_minutes, new.duration_minutes);
  return new;
end;
$$;

-- ============================================================
-- NUTRITION, VARIANTS, OCCASIONS, SERVING, STORAGE
-- ============================================================

alter table public.recipe_nutrition
  add column if not exists potassium_mg numeric,
  add column if not exists nutrition_notes text,
  add column if not exists is_estimated boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.recipe_variants (
  id                 uuid primary key default gen_random_uuid(),
  parent_recipe_id   uuid not null references public.recipes(id) on delete cascade,
  variant_recipe_id  uuid references public.recipes(id) on delete set null,
  variant_name       text not null,
  variant_type       text,
  region_id          uuid references public.regions(id) on delete set null,
  description        text,
  difference_summary text,
  ingredient_changes jsonb not null default '{}'::jsonb,
  step_changes       jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  unique (parent_recipe_id, variant_name)
);

create table if not exists public.occasions (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  slug                  text not null unique,
  occasion_type         text,
  religion_or_community text,
  region_id             uuid references public.regions(id) on delete set null,
  description           text,
  food_significance     text,
  created_at            timestamptz not null default now()
);

create table if not exists public.recipe_occasions (
  id                uuid primary key default gen_random_uuid(),
  recipe_id         uuid not null references public.recipes(id) on delete cascade,
  occasion_id       uuid not null references public.occasions(id) on delete cascade,
  significance_note text,
  created_at        timestamptz not null default now(),
  unique (recipe_id, occasion_id)
);

create table if not exists public.recipe_serving_suggestions (
  id                        uuid primary key default gen_random_uuid(),
  recipe_id                 uuid not null references public.recipes(id) on delete cascade,
  serving_style             text,
  pair_with                 text,
  plating_notes             text,
  traditional_serving_notes text,
  created_at                timestamptz not null default now()
);

create table if not exists public.recipe_storage (
  id                          uuid primary key default gen_random_uuid(),
  recipe_id                   uuid not null unique references public.recipes(id) on delete cascade,
  room_temperature_shelf_life text,
  refrigerated_shelf_life     text,
  freezer_shelf_life          text,
  storage_container           text,
  reheating_method            text,
  spoilage_signs              text,
  travel_friendly             boolean not null default false,
  lunchbox_friendly           boolean not null default false,
  created_at                  timestamptz not null default now()
);

alter table public.recipe_tips
  add column if not exists tip_type text,
  add column if not exists title text,
  add column if not exists description text;

create index if not exists idx_recipe_nutrition_estimated on public.recipe_nutrition(is_estimated);
create index if not exists idx_recipe_variants_parent on public.recipe_variants(parent_recipe_id);
create index if not exists idx_recipe_variants_region on public.recipe_variants(region_id);
create index if not exists idx_occasions_slug on public.occasions(slug);
create index if not exists idx_recipe_occasions_recipe on public.recipe_occasions(recipe_id);
create index if not exists idx_recipe_occasions_occasion on public.recipe_occasions(occasion_id);
create index if not exists idx_recipe_serving_recipe on public.recipe_serving_suggestions(recipe_id);
create index if not exists idx_recipe_storage_recipe on public.recipe_storage(recipe_id);
create index if not exists idx_recipe_tips_type on public.recipe_tips(tip_type);

-- ============================================================
-- MEDIA, SEO, PERSONALIZATION, COMMERCE, AI
-- ============================================================

create table if not exists public.recipe_media (
  id             uuid primary key default gen_random_uuid(),
  recipe_id      uuid not null references public.recipes(id) on delete cascade,
  media_type     text not null,
  url            text not null,
  alt_text       text,
  caption        text,
  sequence_order int,
  is_primary     boolean not null default false,
  created_at     timestamptz not null default now()
);

create table if not exists public.recipe_seo (
  id                   uuid primary key default gen_random_uuid(),
  recipe_id            uuid not null unique references public.recipes(id) on delete cascade,
  meta_title           text,
  meta_description     text,
  keywords             jsonb not null default '[]'::jsonb,
  search_intent        text,
  faq_schema           jsonb not null default '[]'::jsonb,
  recipe_schema_jsonld jsonb,
  canonical_url        text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table if not exists public.user_recipe_interactions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  recipe_id      uuid not null references public.recipes(id) on delete cascade,
  is_saved       boolean not null default false,
  is_cooked      boolean not null default false,
  is_liked       boolean not null default false,
  rating         int check (rating between 1 and 5),
  personal_notes text,
  last_viewed_at timestamptz,
  cooked_at      timestamptz,
  created_at     timestamptz not null default now(),
  unique (user_id, recipe_id)
);

alter table public.reviews
  add column if not exists user_variation text,
  add column if not exists image_url text,
  add column if not exists moderation_status text not null default 'pending'
    check (moderation_status in ('pending', 'approved', 'rejected'));

create table if not exists public.recipe_shopping_items (
  id               uuid primary key default gen_random_uuid(),
  recipe_id        uuid not null references public.recipes(id) on delete cascade,
  ingredient_id    uuid references public.ingredients(id) on delete set null,
  default_quantity text,
  buying_note      text,
  is_essential     boolean not null default true,
  created_at       timestamptz not null default now()
);

create table if not exists public.user_recipe_shopping_lists (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  recipe_id     uuid references public.recipes(id) on delete set null,
  serving_size  int,
  missing_items jsonb not null default '[]'::jsonb,
  locality      text,
  pincode       text,
  status        text not null default 'draft'
    check (status in ('draft', 'quote_requested', 'quoted', 'ordered', 'delivered', 'cancelled')),
  created_at    timestamptz not null default now()
);

create table if not exists public.recipe_ai_metadata (
  id                              uuid primary key default gen_random_uuid(),
  recipe_id                       uuid not null references public.recipes(id) on delete cascade,
  ai_generated_summary            text,
  ai_cooking_difficulty_reason    text,
  ai_ingredient_substitutions     jsonb not null default '[]'::jsonb,
  ai_health_analysis              jsonb not null default '{}'::jsonb,
  ai_regional_classification      jsonb not null default '{}'::jsonb,
  ai_history_summary              text,
  ai_confidence_score             numeric(3,2) check (ai_confidence_score between 0 and 1),
  source_text                     text,
  source_url                      text,
  model_name                      text,
  created_at                      timestamptz not null default now()
);

create index if not exists idx_recipe_media_recipe on public.recipe_media(recipe_id, sequence_order);
create unique index if not exists idx_recipe_media_recipe_url on public.recipe_media(recipe_id, url);
create index if not exists idx_recipe_media_primary on public.recipe_media(recipe_id, is_primary);
create index if not exists idx_recipe_seo_recipe on public.recipe_seo(recipe_id);
create index if not exists idx_recipe_seo_keywords on public.recipe_seo using gin(keywords);
create index if not exists idx_user_recipe_interactions_user on public.user_recipe_interactions(user_id);
create index if not exists idx_user_recipe_interactions_recipe on public.user_recipe_interactions(recipe_id);
create index if not exists idx_reviews_moderation_status on public.reviews(moderation_status);
create index if not exists idx_recipe_shopping_items_recipe on public.recipe_shopping_items(recipe_id);
create index if not exists idx_recipe_shopping_items_ingredient on public.recipe_shopping_items(ingredient_id);
create index if not exists idx_user_recipe_shopping_lists_user on public.user_recipe_shopping_lists(user_id, created_at desc);
create index if not exists idx_user_recipe_shopping_lists_recipe on public.user_recipe_shopping_lists(recipe_id);
create index if not exists idx_recipe_ai_metadata_recipe on public.recipe_ai_metadata(recipe_id, created_at desc);

-- ============================================================
-- TRIGGERS
-- ============================================================

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'recipe_history_updated_at'
  ) then
    create trigger recipe_history_updated_at
      before update on public.recipe_history
      for each row execute function public.touch_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger where tgname = 'recipe_nutrition_updated_at'
  ) then
    create trigger recipe_nutrition_updated_at
      before update on public.recipe_nutrition
      for each row execute function public.touch_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger where tgname = 'recipe_seo_updated_at'
  ) then
    create trigger recipe_seo_updated_at
      before update on public.recipe_seo
      for each row execute function public.touch_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger where tgname = 'recipes_graph_fields'
  ) then
    create trigger recipes_graph_fields
      before insert or update on public.recipes
      for each row execute function public.sync_recipe_graph_fields();
  end if;

  if not exists (
    select 1 from pg_trigger where tgname = 'recipe_ingredients_graph_fields'
  ) then
    create trigger recipe_ingredients_graph_fields
      before insert or update on public.recipe_ingredients
      for each row execute function public.sync_recipe_ingredient_graph_fields();
  end if;

  if not exists (
    select 1 from pg_trigger where tgname = 'recipe_steps_graph_fields'
  ) then
    create trigger recipe_steps_graph_fields
      before insert or update on public.recipe_steps
      for each row execute function public.sync_recipe_step_graph_fields();
  end if;
end $$;

-- ============================================================
-- BACKFILL EXISTING CONTENT INTO THE GRAPH LAYER
-- ============================================================

insert into public.cuisines (name, slug, description, cultural_notes)
values
  ('Pan Indian', 'pan-indian', 'Recipes cooked widely across India.', 'Useful for dishes that are not strongly tied to one state.'),
  ('Punjabi', 'punjabi', 'Food traditions from Punjab and North India.', 'Known for tandoor, dairy-rich gravies, parathas, and dals.'),
  ('Gujarati', 'gujarati', 'Food traditions from Gujarat.', 'Balances sweet, sour, salty, and spicy flavors.'),
  ('Maharashtrian', 'maharashtrian', 'Food traditions from Maharashtra.', 'Includes coastal Konkan, Vidarbha, Marathwada, and festive home cooking.'),
  ('South Indian', 'south-indian', 'Broad South Indian cooking traditions.', 'Includes rice, lentils, coconut, tamarind, fermentation, and regional spice blends.'),
  ('Bengali', 'bengali', 'Food traditions from Bengal.', 'Known for fish, rice, mustard, sweets, and festive dishes.'),
  ('Rajasthani', 'rajasthani', 'Food traditions from Rajasthan.', 'Adapted to arid climate with dried ingredients, gram flour, ghee, and robust spices.'),
  ('Goan', 'goan', 'Food traditions from Goa.', 'Coastal cuisine with coconut, kokum, vinegar, seafood, and Portuguese influence.'),
  ('Hyderabadi', 'hyderabadi', 'Food traditions from Hyderabad.', 'Known for dum biryani, slow cooking, aromatics, and royal kitchen influences.'),
  ('Kashmiri', 'kashmiri', 'Food traditions from Kashmir.', 'Known for warming spices, rice, meat dishes, lotus stem, and wazwan traditions.'),
  ('North East', 'north-east', 'Food traditions from North East India.', 'Often uses fermented foods, bamboo shoot, herbs, smoked meats, and rice.'),
  ('Bihari', 'bihari', 'Food traditions from Bihar.', 'Known for litti chokha, sattu, seasonal vegetables, and rustic cooking.'),
  ('Odia', 'odia', 'Food traditions from Odisha.', 'Known for temple food, pakhala, seafood, rice, and subtle spicing.'),
  ('Mughlai', 'mughlai', 'Mughal-influenced cooking traditions.', 'Known for rich gravies, kebabs, biryani, nuts, dairy, and slow cooking.'),
  ('Chettinad', 'chettinad', 'Food traditions from Chettinad in Tamil Nadu.', 'Known for bold spice blends, pepper, curry leaves, and roasted masalas.'),
  ('Kerala', 'kerala', 'Food traditions from Kerala.', 'Known for coconut, curry leaves, seafood, appam, stew, and sadya.'),
  ('Andhra', 'andhra', 'Food traditions from Andhra Pradesh.', 'Known for heat, pickles, pappu, gongura, and rice-based meals.'),
  ('Tamil', 'tamil', 'Food traditions from Tamil Nadu.', 'Known for idli, dosa, sambar, rasam, poriyal, and temple food.'),
  ('Karnataka', 'karnataka', 'Food traditions from Karnataka.', 'Includes Udupi, Mysore, North Karnataka, and coastal styles.'),
  ('Indo-Chinese', 'indo-chinese', 'Indian street and restaurant adaptations of Chinese cooking.', 'Popular urban cuisine with Indian spice preferences.'),
  ('Street Food', 'street-food', 'Street-side Indian snack and meal traditions.', 'Fast, flavorful, local, and often vendor-specific.'),
  ('Konkani', 'konkani', 'Food traditions from the Konkan coast.', 'Coconut, kokum, rice, seafood, and seasonal produce are central.'),
  ('Awadhi', 'awadhi', 'Food traditions from Awadh.', 'Known for dum pukht, kebabs, biryani, and refined courtly cooking.')
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  cultural_notes = excluded.cultural_notes;

insert into public.regions (country, state, district, city_or_area, region_name, slug, geo_notes, food_culture_notes)
values
  ('India', 'Maharashtra', null, null, 'Maharashtra', 'maharashtra', 'Western India with coastal, plateau, and dry interior regions.', 'Varies from coconut-rich Konkan food to fiery Vidarbha and festive sweets.'),
  ('India', 'Maharashtra', null, 'Konkan Coast', 'Konkan', 'konkan', 'Coastal belt along the Arabian Sea.', 'Coconut, kokum, rice, fish, jackfruit, and seasonal produce dominate.'),
  ('India', 'Maharashtra', null, null, 'Vidarbha', 'vidarbha', 'Eastern Maharashtra with hot, dry climate.', 'Known for bold spice, peanuts, sesame, and Saoji-style dishes.'),
  ('India', 'Maharashtra', null, null, 'Marathwada', 'marathwada', 'Interior Maharashtra.', 'Millets, pulses, peanuts, and robust everyday food traditions.'),
  ('India', 'Punjab', null, null, 'Punjab', 'punjab', 'Fertile north-western plains.', 'Wheat, dairy, tandoor, sarson, dals, and hearty meals.'),
  ('India', 'Gujarat', null, null, 'Gujarat', 'gujarat', 'Western coastal and semi-arid region.', 'Sweet-sour balance, farsan, pulses, millets, and seasonal pickles.'),
  ('India', 'Gujarat', null, 'Kathiawar', 'Kathiawar', 'kathiawar', 'Saurashtra peninsula.', 'Known for spicy, rustic, ghee-rich food and millet rotlas.'),
  ('India', 'Tamil Nadu', null, 'Chettinad', 'Chettinad', 'chettinad', 'Region around Sivaganga and Karaikudi.', 'Famous for roasted spices, pepper, sun-dried ingredients, and layered masalas.'),
  ('India', 'Kerala', null, 'Malabar', 'Malabar', 'malabar', 'Northern Kerala coastal belt.', 'Rice, coconut, seafood, biryani, pathiri, and Moplah food traditions.'),
  ('India', 'Telangana', null, 'Hyderabad', 'Hyderabad', 'hyderabad', 'Deccan city and surrounding region.', 'Dum biryani, haleem, baghara dishes, and rich courtly food culture.'),
  ('India', 'West Bengal', null, null, 'Bengal', 'bengal', 'Eastern India and the Ganga delta.', 'Rice, fish, mustard, sweets, posto, and festival food.'),
  ('India', 'Rajasthan', null, 'Marwar', 'Marwar', 'marwar', 'Arid western Rajasthan.', 'Dried foods, gram flour, ghee, pickles, and travel-friendly dishes.'),
  ('India', 'Jammu and Kashmir', null, 'Kashmir Valley', 'Kashmir Valley', 'kashmir-valley', 'Mountain valley with cold winters.', 'Warming spices, rice, meat, lotus stem, and wazwan.'),
  ('India', 'Goa', null, null, 'Goa', 'goa', 'Western coastal state.', 'Coconut, kokum, vinegar, seafood, pork, and Indo-Portuguese influences.'),
  ('India', 'Karnataka', null, null, 'Karnataka', 'karnataka', 'South-western India with coastal, plateau, and hill regions.', 'Udupi vegetarian food, coastal coconut dishes, and millet-based meals.'),
  ('India', 'Andhra Pradesh', null, null, 'Andhra', 'andhra', 'South-eastern India.', 'Rice, fiery pickles, gongura, pappu, and tamarind-forward dishes.'),
  ('India', 'Uttar Pradesh', null, 'Awadh', 'Awadh', 'awadh', 'Central Uttar Pradesh around Lucknow.', 'Dum cooking, kebabs, biryani, kormas, and refined courtly techniques.')
on conflict (slug) do update
set
  state = excluded.state,
  district = excluded.district,
  city_or_area = excluded.city_or_area,
  region_name = excluded.region_name,
  geo_notes = excluded.geo_notes,
  food_culture_notes = excluded.food_culture_notes;

insert into public.occasions (name, slug, occasion_type, religion_or_community, description, food_significance)
values
  ('Ganesh Chaturthi', 'ganesh-chaturthi', 'festival', 'Hindu', 'Festival celebrating Lord Ganesha.', 'Modak and other naivedya dishes are central offerings.'),
  ('Diwali', 'diwali', 'festival', 'Hindu/Jain/Sikh', 'Festival of lights.', 'Sweets, farsan, snacks, and festive family recipes.'),
  ('Holi', 'holi', 'festival', 'Hindu', 'Spring festival.', 'Gujiya, thandai, malpua, and celebratory snacks.'),
  ('Eid', 'eid', 'festival', 'Muslim', 'Festival marking Eid celebrations.', 'Sheer khurma, biryani, kebabs, and family feasts.'),
  ('Pongal', 'pongal', 'festival', 'Tamil', 'Harvest festival in Tamil Nadu.', 'Sweet and savory pongal are symbolic harvest dishes.'),
  ('Onam', 'onam', 'festival', 'Kerala', 'Harvest festival in Kerala.', 'Sadya meal served on banana leaf.'),
  ('Navratri', 'navratri', 'festival', 'Hindu', 'Nine-night festival.', 'Fasting foods and satvik dishes are common.'),
  ('Vrat/Fasting', 'vrat-fasting', 'fasting', 'Pan Indian', 'Ritual fasting days.', 'Uses fasting-approved grains, salts, fruits, and dairy.'),
  ('Monsoon', 'monsoon', 'seasonal', 'Pan Indian', 'Rainy season context.', 'Hot snacks, pakoras, tea, and comfort food.'),
  ('Winter', 'winter', 'seasonal', 'Pan Indian', 'Cold season context.', 'Warming spices, sesame, jaggery, ghee, and hearty foods.'),
  ('Wedding', 'wedding', 'wedding', 'Pan Indian', 'Wedding and celebration meals.', 'Regional feast menus, sweets, and ceremonial dishes.')
on conflict (slug) do update
set
  occasion_type = excluded.occasion_type,
  religion_or_community = excluded.religion_or_community,
  description = excluded.description,
  food_significance = excluded.food_significance;

insert into public.cooking_techniques (name, slug, description, traditional_method, modern_method, common_mistakes, expert_tips)
values
  ('Tadka / Tempering', 'tadka-tempering', 'Blooming spices in hot fat to release aroma.', 'Small iron or brass tempering ladle over flame.', 'Small pan or tadka pan on stovetop.', 'Adding spices before oil is hot enough or burning delicate spices.', 'Add mustard, cumin, curry leaves, hing, or chilies in the right order.'),
  ('Dum Cooking', 'dum-cooking', 'Slow sealed cooking using trapped steam.', 'Handi sealed with dough over low coal or flame.', 'Heavy pot with tight lid, oven, or low stovetop heat.', 'Too much direct heat burns the bottom before steam cooks the dish.', 'Use a heavy base and rest before opening.'),
  ('Fermentation', 'fermentation', 'Microbial transformation used for batters and pickles.', 'Stone grinding and overnight ambient fermentation.', 'Mixer grinder plus warm fermentation spot.', 'Too much salt, cold temperature, or over-washing grains can slow fermentation.', 'Use warm water sparingly and allow batter room to rise.'),
  ('Stone Grinding', 'stone-grinding', 'Grinding ingredients slowly for texture and aroma.', 'Silbatta or wet stone grinder.', 'Mixer grinder with pulse control.', 'Overheating in a mixer can dull fresh flavors.', 'Pulse in short bursts and scrape often.'),
  ('Pressure Cooking', 'pressure-cooking', 'Cooking under steam pressure for speed and softness.', 'Stovetop pressure cooker.', 'Electric pressure cooker or Instant Pot.', 'Too little liquid or wrong whistle timing affects texture.', 'Use soaking time and natural release for dals and beans.'),
  ('Steaming', 'steaming', 'Cooking with steam for soft, moist texture.', 'Idli steamer, modak steamer, or banana leaf-lined pot.', 'Steamer basket or pressure cooker without whistle.', 'Over-steaming dries delicate dumplings and cakes.', 'Preheat steam and keep lid condensation away from batter.'),
  ('Bhuno', 'bhuno', 'Slow frying masala until moisture reduces and fat separates.', 'Kadai over medium-low flame.', 'Heavy pan with controlled heat.', 'Rushing the step leaves raw spice taste.', 'Cook until masala darkens slightly and oil separates.'),
  ('Slow Roasting', 'slow-roasting', 'Roasting spices, flour, or grains slowly for nutty aroma.', 'Kadai or iron pan.', 'Heavy skillet or oven.', 'High heat burns outside before aroma develops.', 'Use low heat and stir continuously.')
on conflict (slug) do update
set
  description = excluded.description,
  traditional_method = excluded.traditional_method,
  modern_method = excluded.modern_method,
  common_mistakes = excluded.common_mistakes,
  expert_tips = excluded.expert_tips;

insert into public.equipment (name, slug, equipment_type, traditional_name, description, buying_tips)
values
  ('Kadai', 'kadai', 'pan', 'Kadhai', 'Deep rounded pan used for frying, sauteing, and curries.', 'Choose heavy-gauge iron, steel, or triply for even heat.'),
  ('Tawa', 'tawa', 'pan', 'Tava', 'Flat or slightly concave griddle for rotis, dosas, and roasting.', 'Cast iron gives excellent browning but needs seasoning.'),
  ('Pressure Cooker', 'pressure-cooker', 'pressure_cooker', null, 'Sealed vessel for fast dal, rice, beans, and meat cooking.', 'Check gasket quality, safety valve, and capacity.'),
  ('Handi', 'handi', 'pot', 'Handi', 'Rounded pot used for slow cooking and dum dishes.', 'A thick base helps prevent burning.'),
  ('Silbatta', 'silbatta', 'grinder', 'Sil Batta', 'Traditional flat grinding stone.', 'Look for stable stone and enough surface area for chutneys and masalas.'),
  ('Khalbatta', 'khalbatta', 'mortar_pestle', 'Khalbatta', 'Mortar and pestle for crushing spices and chutneys.', 'Stone or brass versions give good control and texture.'),
  ('Idli Steamer', 'idli-steamer', 'steamer', null, 'Tiered steamer for idli, dhokla, modak, and other steamed foods.', 'Choose plates that fit your family serving size.'),
  ('Appam Chatti', 'appam-chatti', 'pan', 'Appachatti', 'Curved pan for appam.', 'Nonstick is convenient; iron gives traditional browning.'),
  ('Mixer Grinder', 'mixer-grinder', 'grinder', 'Mixie', 'Electric grinder for chutneys, masalas, batters, and purees.', 'Look for strong jars, service availability, and overload protection.'),
  ('Clay Pot', 'clay-pot', 'pot', 'Mitti Handi', 'Earthen pot for slow cooking and earthy flavor.', 'Season before use and avoid sudden temperature shocks.')
on conflict (slug) do update
set
  equipment_type = excluded.equipment_type,
  traditional_name = excluded.traditional_name,
  description = excluded.description,
  buying_tips = excluded.buying_tips;

update public.recipes
set
  short_description = coalesce(short_description, excerpt, description),
  long_description = coalesce(long_description, description),
  recipe_type = coalesce(recipe_type, meal_type::text),
  status = case when is_published then 'published' else status end,
  diet_tags = case when diet_tags = '[]'::jsonb then jsonb_build_array(diet_type::text) else diet_tags end,
  meal_context = case when meal_context = '[]'::jsonb then jsonb_build_array(meal_type::text) else meal_context end,
  allergen_tags = case when allergen_tags = '[]'::jsonb then to_jsonb(allergens) else allergen_tags end;

update public.recipes r
set cuisine_id = c.id
from public.cuisines c
where r.cuisine_id is null
  and c.slug = r.cuisine::text;

with source_ingredients as (
  select distinct on (public.slugify_text(ingredient_name))
    ingredient_name as name,
    public.slugify_text(ingredient_name) as slug
  from public.recipe_ingredients
  where ingredient_name is not null
    and public.slugify_text(ingredient_name) <> ''
  order by public.slugify_text(ingredient_name), ingredient_name
)
insert into public.ingredients (name, slug, english_name)
select name, slug, name
from source_ingredients
on conflict (slug) do nothing;

update public.recipe_ingredients ri
set
  ingredient_id = coalesce(ri.ingredient_id, i.id),
  display_quantity = coalesce(
    ri.display_quantity,
    nullif(trim(both ' ' from concat_ws(' ', ri.quantity, ri.unit)), '')
  ),
  preparation_note = coalesce(ri.preparation_note, ri.notes),
  sequence_order = coalesce(ri.sequence_order, ri.display_order)
from public.ingredients i
where i.slug = public.slugify_text(ri.ingredient_name);

update public.recipe_steps
set
  sequence_order = coalesce(sequence_order, step_number),
  estimated_time_minutes = coalesce(estimated_time_minutes, duration_minutes)
where sequence_order is null
   or estimated_time_minutes is null;

insert into public.recipe_media (recipe_id, media_type, url, alt_text, sequence_order, is_primary)
select id, 'image', hero_image_url, title || ' recipe image', 0, true
from public.recipes
where hero_image_url is not null
on conflict (recipe_id, url) do update
set
  alt_text = excluded.alt_text,
  is_primary = true;

insert into public.recipe_seo (recipe_id, meta_title, meta_description, recipe_schema_jsonld, canonical_url)
select id, meta_title, meta_description, schema_markup, canonical_url
from public.recipes
where meta_title is not null
   or meta_description is not null
   or schema_markup is not null
   or canonical_url is not null
on conflict (recipe_id) do update
set
  meta_title = excluded.meta_title,
  meta_description = excluded.meta_description,
  recipe_schema_jsonld = excluded.recipe_schema_jsonld,
  canonical_url = excluded.canonical_url,
  updated_at = now();

update public.reviews
set moderation_status = case when is_approved then 'approved' else moderation_status end
where moderation_status = 'pending';

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.cuisines enable row level security;
alter table public.regions enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipe_history enable row level security;
alter table public.recipe_timeline_events enable row level security;
alter table public.cooking_techniques enable row level security;
alter table public.equipment enable row level security;
alter table public.recipe_equipment enable row level security;
alter table public.recipe_variants enable row level security;
alter table public.occasions enable row level security;
alter table public.recipe_occasions enable row level security;
alter table public.recipe_serving_suggestions enable row level security;
alter table public.recipe_storage enable row level security;
alter table public.recipe_media enable row level security;
alter table public.recipe_seo enable row level security;
alter table public.user_recipe_interactions enable row level security;
alter table public.recipe_shopping_items enable row level security;
alter table public.user_recipe_shopping_lists enable row level security;
alter table public.recipe_ai_metadata enable row level security;

create policy "cuisines_select_public"
  on public.cuisines for select using (true);
create policy "cuisines_admin_all"
  on public.cuisines for all using (public.is_admin()) with check (public.is_admin());

create policy "regions_select_public"
  on public.regions for select using (true);
create policy "regions_admin_all"
  on public.regions for all using (public.is_admin()) with check (public.is_admin());

create policy "ingredients_select_public"
  on public.ingredients for select using (true);
create policy "ingredients_admin_all"
  on public.ingredients for all using (public.is_admin()) with check (public.is_admin());

create policy "cooking_techniques_select_public"
  on public.cooking_techniques for select using (true);
create policy "cooking_techniques_admin_all"
  on public.cooking_techniques for all using (public.is_admin()) with check (public.is_admin());

create policy "equipment_select_public"
  on public.equipment for select using (true);
create policy "equipment_admin_all"
  on public.equipment for all using (public.is_admin()) with check (public.is_admin());

create policy "occasions_select_public"
  on public.occasions for select using (true);
create policy "occasions_admin_all"
  on public.occasions for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_history_select"
  on public.recipe_history for select using (public.can_view_recipe(recipe_id));
create policy "recipe_history_admin_all"
  on public.recipe_history for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_timeline_events_select"
  on public.recipe_timeline_events for select using (public.can_view_recipe(recipe_id));
create policy "recipe_timeline_events_admin_all"
  on public.recipe_timeline_events for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_equipment_select"
  on public.recipe_equipment for select using (public.can_view_recipe(recipe_id));
create policy "recipe_equipment_admin_all"
  on public.recipe_equipment for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_variants_select"
  on public.recipe_variants for select using (public.can_view_recipe(parent_recipe_id));
create policy "recipe_variants_admin_all"
  on public.recipe_variants for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_occasions_select"
  on public.recipe_occasions for select using (public.can_view_recipe(recipe_id));
create policy "recipe_occasions_admin_all"
  on public.recipe_occasions for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_serving_suggestions_select"
  on public.recipe_serving_suggestions for select using (public.can_view_recipe(recipe_id));
create policy "recipe_serving_suggestions_admin_all"
  on public.recipe_serving_suggestions for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_storage_select"
  on public.recipe_storage for select using (public.can_view_recipe(recipe_id));
create policy "recipe_storage_admin_all"
  on public.recipe_storage for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_media_select"
  on public.recipe_media for select using (public.can_view_recipe(recipe_id));
create policy "recipe_media_admin_all"
  on public.recipe_media for all using (public.is_admin()) with check (public.is_admin());

create policy "recipe_seo_select"
  on public.recipe_seo for select using (public.can_view_recipe(recipe_id));
create policy "recipe_seo_admin_all"
  on public.recipe_seo for all using (public.is_admin()) with check (public.is_admin());

create policy "user_recipe_interactions_own"
  on public.user_recipe_interactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "recipe_shopping_items_select"
  on public.recipe_shopping_items for select using (public.can_view_recipe(recipe_id));
create policy "recipe_shopping_items_admin_all"
  on public.recipe_shopping_items for all using (public.is_admin()) with check (public.is_admin());

create policy "user_recipe_shopping_lists_own"
  on public.user_recipe_shopping_lists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "recipe_ai_metadata_select"
  on public.recipe_ai_metadata for select using (public.can_view_recipe(recipe_id));
create policy "recipe_ai_metadata_admin_all"
  on public.recipe_ai_metadata for all using (public.is_admin()) with check (public.is_admin());
