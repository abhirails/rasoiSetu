-- ============================================================
-- RasoiSetu – Row Level Security (RLS) Policies
-- ============================================================

-- Enable RLS on all tables
alter table profiles            enable row level security;
alter table categories          enable row level security;
alter table tags                enable row level security;
alter table recipes             enable row level security;
alter table recipe_categories   enable row level security;
alter table recipe_tags         enable row level security;
alter table recipe_ingredients  enable row level security;
alter table recipe_steps        enable row level security;
alter table recipe_nutrition    enable row level security;
alter table recipe_tips         enable row level security;
alter table recipe_faqs         enable row level security;
alter table recipe_variations   enable row level security;
alter table reviews             enable row level security;
alter table saved_recipes       enable row level security;
alter table meal_plans          enable row level security;
alter table meal_plan_entries   enable row level security;
alter table shopping_lists      enable row level security;
alter table shopping_list_items enable row level security;

-- ============================================================
-- HELPER: check if current user is admin
-- ============================================================

create or replace function is_admin()
returns boolean language sql stable security definer as $$
  select coalesce(
    (select is_admin from profiles where id = auth.uid()),
    false
  );
$$;

-- ============================================================
-- PROFILES
-- ============================================================

-- Everyone can view profiles (for recipe author info)
create policy "profiles_select_public"
  on profiles for select using (true);

-- Users can only update their own profile
create policy "profiles_update_own"
  on profiles for update using (auth.uid() = id);

-- Admin can do anything
create policy "profiles_admin_all"
  on profiles for all using (is_admin());

-- ============================================================
-- CATEGORIES & TAGS  (public read, admin write)
-- ============================================================

create policy "categories_select_public"
  on categories for select using (is_active = true);

create policy "categories_admin_all"
  on categories for all using (is_admin());

create policy "tags_select_public"
  on tags for select using (true);

create policy "tags_admin_all"
  on tags for all using (is_admin());

-- ============================================================
-- RECIPES  (published = public, drafts = author/admin only)
-- ============================================================

create policy "recipes_select_published"
  on recipes for select
  using (is_published = true or auth.uid() = author_id or is_admin());

create policy "recipes_insert_admin"
  on recipes for insert with check (is_admin() or auth.uid() = author_id);

create policy "recipes_update_author_admin"
  on recipes for update
  using (auth.uid() = author_id or is_admin());

create policy "recipes_delete_admin"
  on recipes for delete using (is_admin());

-- Junction tables follow recipe visibility
create policy "recipe_categories_select"
  on recipe_categories for select using (true);

create policy "recipe_categories_admin"
  on recipe_categories for all using (is_admin());

create policy "recipe_tags_select"
  on recipe_tags for select using (true);

create policy "recipe_tags_admin"
  on recipe_tags for all using (is_admin());

-- ============================================================
-- RECIPE DETAIL TABLES  (same visibility as parent recipe)
-- ============================================================

create policy "recipe_ingredients_select"
  on recipe_ingredients for select using (
    exists (select 1 from recipes where id = recipe_id and (is_published or auth.uid() = author_id or is_admin()))
  );
create policy "recipe_ingredients_admin" on recipe_ingredients for all using (is_admin());

create policy "recipe_steps_select"
  on recipe_steps for select using (
    exists (select 1 from recipes where id = recipe_id and (is_published or auth.uid() = author_id or is_admin()))
  );
create policy "recipe_steps_admin" on recipe_steps for all using (is_admin());

create policy "recipe_nutrition_select"
  on recipe_nutrition for select using (
    exists (select 1 from recipes where id = recipe_id and (is_published or auth.uid() = author_id or is_admin()))
  );
create policy "recipe_nutrition_admin" on recipe_nutrition for all using (is_admin());

create policy "recipe_tips_select"
  on recipe_tips for select using (
    exists (select 1 from recipes where id = recipe_id and (is_published or auth.uid() = author_id or is_admin()))
  );
create policy "recipe_tips_admin" on recipe_tips for all using (is_admin());

create policy "recipe_faqs_select"
  on recipe_faqs for select using (
    exists (select 1 from recipes where id = recipe_id and (is_published or auth.uid() = author_id or is_admin()))
  );
create policy "recipe_faqs_admin" on recipe_faqs for all using (is_admin());

create policy "recipe_variations_select"
  on recipe_variations for select using (
    exists (select 1 from recipes where id = recipe_id and (is_published or auth.uid() = author_id or is_admin()))
  );
create policy "recipe_variations_admin" on recipe_variations for all using (is_admin());

-- ============================================================
-- REVIEWS
-- ============================================================

-- Public can see approved reviews
create policy "reviews_select_approved"
  on reviews for select
  using (is_approved = true or auth.uid() = user_id or is_admin());

-- Authenticated users can create reviews
create policy "reviews_insert_authenticated"
  on reviews for insert
  with check (auth.uid() = user_id and auth.uid() is not null);

-- Users can update their own review
create policy "reviews_update_own"
  on reviews for update using (auth.uid() = user_id);

-- Admin can do anything
create policy "reviews_admin_all"
  on reviews for all using (is_admin());

-- ============================================================
-- SAVED RECIPES
-- ============================================================

create policy "saved_recipes_own"
  on saved_recipes for all using (auth.uid() = user_id);

-- ============================================================
-- MEAL PLANS
-- ============================================================

create policy "meal_plans_own"
  on meal_plans for all using (auth.uid() = user_id);

create policy "meal_plan_entries_own"
  on meal_plan_entries for all
  using (
    exists (select 1 from meal_plans where id = meal_plan_id and user_id = auth.uid())
  );

-- ============================================================
-- SHOPPING LISTS
-- ============================================================

create policy "shopping_lists_own"
  on shopping_lists for all using (auth.uid() = user_id);

create policy "shopping_list_items_own"
  on shopping_list_items for all
  using (
    exists (select 1 from shopping_lists where id = shopping_list_id and user_id = auth.uid())
  );

-- ============================================================
-- Storage buckets (create in Supabase dashboard or via CLI)
-- ============================================================
-- bucket: recipe-images   (public, 5MB limit, image/* only)
-- bucket: avatars         (public, 1MB limit, image/* only)
--
-- Storage RLS: authenticated users can upload to their own folder
-- Folder structure: recipe-images/{recipe_id}/{filename}
--                   avatars/{user_id}/{filename}
