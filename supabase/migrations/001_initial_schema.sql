-- ============================================================
-- RasoiSetu – Initial Database Schema
-- Run against your Supabase project via SQL Editor or CLI
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";   -- for full-text similarity search

-- ============================================================
-- ENUMS
-- ============================================================

create type diet_type as enum (
  'vegetarian', 'non-vegetarian', 'vegan', 'eggetarian'
);

create type difficulty_level as enum (
  'beginner', 'easy', 'medium', 'hard', 'expert'
);

create type meal_type as enum (
  'breakfast', 'lunch', 'dinner', 'snack',
  'dessert', 'drink', 'appetizer', 'side'
);

create type cuisine_type as enum (
  'punjabi', 'gujarati', 'maharashtrian', 'south-indian', 'bengali',
  'rajasthani', 'goan', 'hyderabadi', 'kashmiri', 'north-east',
  'bihari', 'odia', 'mughlai', 'chettinad', 'kerala', 'andhra',
  'tamil', 'karnataka', 'indo-chinese', 'street-food', 'pan-indian'
);

-- ============================================================
-- PROFILES
-- Extends Supabase auth.users — created automatically via trigger
-- ============================================================

create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null,
  full_name    text,
  avatar_url   text,
  bio          text,
  is_admin     boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Auto-create profile on sign-up
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- CATEGORIES
-- ============================================================

create table categories (
  id               uuid primary key default uuid_generate_v4(),
  name             text not null,
  slug             text not null unique,
  description      text,
  image_url        text,
  icon             text,
  parent_id        uuid references categories(id) on delete set null,
  display_order    int not null default 0,
  is_active        boolean not null default true,
  meta_title       text,
  meta_description text,
  created_at       timestamptz not null default now()
);

create index idx_categories_slug on categories(slug);
create index idx_categories_parent on categories(parent_id);

-- ============================================================
-- TAGS
-- ============================================================

create table tags (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  slug       text not null unique,
  created_at timestamptz not null default now()
);

create index idx_tags_slug on tags(slug);

-- ============================================================
-- RECIPES
-- ============================================================

create table recipes (
  id                    uuid primary key default uuid_generate_v4(),
  title                 text not null,
  slug                  text not null unique,
  description           text not null,
  excerpt               text,
  hero_image_url        text,
  gallery_images        text[] not null default '{}',
  prep_time_minutes     int not null default 0 check (prep_time_minutes >= 0),
  cook_time_minutes     int not null default 0 check (cook_time_minutes >= 0),
  total_time_minutes    int not null default 0 check (total_time_minutes >= 0),
  servings              int not null default 4 check (servings > 0),
  servings_unit         text not null default 'servings',
  difficulty            difficulty_level not null default 'medium',
  diet_type             diet_type not null default 'vegetarian',
  meal_type             meal_type not null default 'lunch',
  cuisine               cuisine_type not null default 'pan-indian',
  allergens             text[] not null default '{}',
  storage_instructions  text,
  reheating_instructions text,
  is_featured           boolean not null default false,
  is_published          boolean not null default false,
  is_sponsored          boolean not null default false,
  view_count            bigint not null default 0,
  average_rating        numeric(3,2) not null default 0,
  review_count          int not null default 0,
  author_id             uuid references profiles(id) on delete set null,
  meta_title            text,
  meta_description      text,
  og_image_url          text,
  canonical_url         text,
  schema_markup         jsonb,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  published_at          timestamptz
);

-- Indexes
create index idx_recipes_slug        on recipes(slug);
create index idx_recipes_published   on recipes(is_published, published_at desc);
create index idx_recipes_featured    on recipes(is_featured, is_published);
create index idx_recipes_cuisine     on recipes(cuisine);
create index idx_recipes_meal_type   on recipes(meal_type);
create index idx_recipes_diet_type   on recipes(diet_type);
create index idx_recipes_difficulty  on recipes(difficulty);
create index idx_recipes_author      on recipes(author_id);
create index idx_recipes_view_count  on recipes(view_count desc);
create index idx_recipes_rating      on recipes(average_rating desc);

-- Full-text search index
create index idx_recipes_fts on recipes
  using gin(to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,'')));

-- Updated_at trigger
create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger recipes_updated_at
  before update on recipes
  for each row execute function touch_updated_at();

-- ============================================================
-- RECIPE ↔ CATEGORY (many-to-many)
-- ============================================================

create table recipe_categories (
  recipe_id   uuid not null references recipes(id)    on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  primary key (recipe_id, category_id)
);

create index idx_recipe_categories_category on recipe_categories(category_id);

-- ============================================================
-- RECIPE ↔ TAG (many-to-many)
-- ============================================================

create table recipe_tags (
  recipe_id uuid not null references recipes(id) on delete cascade,
  tag_id    uuid not null references tags(id)     on delete cascade,
  primary key (recipe_id, tag_id)
);

create index idx_recipe_tags_tag on recipe_tags(tag_id);

-- ============================================================
-- RECIPE INGREDIENTS
-- ============================================================

create table recipe_ingredients (
  id               uuid primary key default uuid_generate_v4(),
  recipe_id        uuid not null references recipes(id) on delete cascade,
  group_name       text,               -- e.g. "For the marinade"
  ingredient_name  text not null,
  quantity         text,               -- "2", "1/2", "a handful"
  unit             text,               -- "cups", "tbsp", "kg"
  notes            text,               -- "finely chopped"
  is_optional      boolean not null default false,
  display_order    int not null default 0
);

create index idx_ingredients_recipe on recipe_ingredients(recipe_id, display_order);

-- ============================================================
-- RECIPE STEPS
-- ============================================================

create table recipe_steps (
  id               uuid primary key default uuid_generate_v4(),
  recipe_id        uuid not null references recipes(id) on delete cascade,
  step_number      int not null,
  title            text,
  description      text not null,
  image_url        text,
  duration_minutes int,
  tips             text,
  unique (recipe_id, step_number)
);

create index idx_steps_recipe on recipe_steps(recipe_id, step_number);

-- ============================================================
-- RECIPE NUTRITION
-- ============================================================

create table recipe_nutrition (
  id               uuid primary key default uuid_generate_v4(),
  recipe_id        uuid not null unique references recipes(id) on delete cascade,
  serving_size     text not null default '1 serving',
  calories         numeric,
  protein_g        numeric,
  carbohydrates_g  numeric,
  fat_g            numeric,
  saturated_fat_g  numeric,
  fiber_g          numeric,
  sugar_g          numeric,
  sodium_mg        numeric,
  cholesterol_mg   numeric,
  vitamin_c_mg     numeric,
  calcium_mg       numeric,
  iron_mg          numeric
);

-- ============================================================
-- RECIPE TIPS
-- ============================================================

create table recipe_tips (
  id            uuid primary key default uuid_generate_v4(),
  recipe_id     uuid not null references recipes(id) on delete cascade,
  tip           text not null,
  display_order int not null default 0
);

create index idx_tips_recipe on recipe_tips(recipe_id, display_order);

-- ============================================================
-- RECIPE FAQs
-- ============================================================

create table recipe_faqs (
  id            uuid primary key default uuid_generate_v4(),
  recipe_id     uuid not null references recipes(id) on delete cascade,
  question      text not null,
  answer        text not null,
  display_order int not null default 0
);

create index idx_faqs_recipe on recipe_faqs(recipe_id, display_order);

-- ============================================================
-- RECIPE VARIATIONS
-- ============================================================

create table recipe_variations (
  id            uuid primary key default uuid_generate_v4(),
  recipe_id     uuid not null references recipes(id) on delete cascade,
  title         text not null,
  description   text not null,
  display_order int not null default 0
);

create index idx_variations_recipe on recipe_variations(recipe_id, display_order);

-- ============================================================
-- REVIEWS
-- ============================================================

create table reviews (
  id            uuid primary key default uuid_generate_v4(),
  recipe_id     uuid not null references recipes(id)    on delete cascade,
  user_id       uuid not null references profiles(id)   on delete cascade,
  rating        int not null check (rating between 1 and 5),
  title         text,
  body          text,
  is_approved   boolean not null default false,
  helpful_count int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (recipe_id, user_id)   -- one review per user per recipe
);

create index idx_reviews_recipe   on reviews(recipe_id, is_approved, created_at desc);
create index idx_reviews_user     on reviews(user_id);

create trigger reviews_updated_at
  before update on reviews
  for each row execute function touch_updated_at();

-- Auto-update recipe aggregate rating
create or replace function update_recipe_rating()
returns trigger language plpgsql as $$
begin
  update recipes
  set
    average_rating = (select coalesce(avg(rating), 0) from reviews where recipe_id = coalesce(new.recipe_id, old.recipe_id) and is_approved = true),
    review_count   = (select count(*) from reviews where recipe_id = coalesce(new.recipe_id, old.recipe_id) and is_approved = true)
  where id = coalesce(new.recipe_id, old.recipe_id);
  return new;
end;
$$;

create trigger reviews_update_recipe_rating
  after insert or update or delete on reviews
  for each row execute function update_recipe_rating();

-- ============================================================
-- SAVED RECIPES
-- ============================================================

create table saved_recipes (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references profiles(id) on delete cascade,
  recipe_id  uuid not null references recipes(id)  on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, recipe_id)
);

create index idx_saved_recipes_user on saved_recipes(user_id, created_at desc);

-- ============================================================
-- MEAL PLANS
-- ============================================================

create table meal_plans (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references profiles(id) on delete cascade,
  name        text not null default 'My Meal Plan',
  start_date  date not null,
  end_date    date not null,
  created_at  timestamptz not null default now(),
  check (end_date >= start_date)
);

create index idx_meal_plans_user on meal_plans(user_id);

create table meal_plan_entries (
  id            uuid primary key default uuid_generate_v4(),
  meal_plan_id  uuid not null references meal_plans(id) on delete cascade,
  recipe_id     uuid not null references recipes(id)    on delete cascade,
  planned_date  date not null,
  meal_type     meal_type not null,
  servings      int not null default 2 check (servings > 0)
);

create index idx_meal_plan_entries_plan on meal_plan_entries(meal_plan_id, planned_date);

-- ============================================================
-- SHOPPING LISTS
-- ============================================================

create table shopping_lists (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references profiles(id) on delete cascade,
  name         text not null default 'My Shopping List',
  is_completed boolean not null default false,
  created_at   timestamptz not null default now()
);

create index idx_shopping_lists_user on shopping_lists(user_id);

create table shopping_list_items (
  id               uuid primary key default uuid_generate_v4(),
  shopping_list_id uuid not null references shopping_lists(id) on delete cascade,
  ingredient_name  text not null,
  quantity         text,
  unit             text,
  is_checked       boolean not null default false,
  display_order    int not null default 0
);

create index idx_shopping_list_items_list on shopping_list_items(shopping_list_id, display_order);

-- ============================================================
-- UTILITY FUNCTIONS
-- ============================================================

-- Increment view count (atomic, no race condition)
create or replace function increment_recipe_views(recipe_id uuid)
returns void language sql as $$
  update recipes set view_count = view_count + 1 where id = recipe_id;
$$;

-- ============================================================
-- SEED CATEGORIES
-- ============================================================

insert into categories (name, slug, display_order) values
  ('Vegetarian',      'vegetarian',       1),
  ('Non-Vegetarian',  'non-vegetarian',   2),
  ('Breakfast',       'breakfast',        3),
  ('Lunch',           'lunch',            4),
  ('Dinner',          'dinner',           5),
  ('Snacks',          'snacks',           6),
  ('Street Food',     'street-food',      7),
  ('Desserts',        'desserts',         8),
  ('Drinks',          'drinks',           9),
  ('Healthy',         'healthy',          10),
  ('Quick Recipes',   'quick-recipes',    11),
  ('Festival Recipes','festival-recipes', 12),
  ('Kids Recipes',    'kids-recipes',     13),
  ('Seasonal',        'seasonal-recipes', 14),
  -- Regional
  ('Punjabi',         'punjabi',          20),
  ('Gujarati',        'gujarati',         21),
  ('Maharashtrian',   'maharashtrian',    22),
  ('South Indian',    'south-indian',     23),
  ('Bengali',         'bengali',          24),
  ('Rajasthani',      'rajasthani',       25),
  ('Goan',            'goan',             26),
  ('Hyderabadi',      'hyderabadi',       27),
  ('Kashmiri',        'kashmiri',         28),
  ('Kerala',          'kerala',           29)
on conflict (slug) do nothing;
