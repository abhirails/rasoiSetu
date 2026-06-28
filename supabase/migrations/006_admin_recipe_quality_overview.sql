-- ============================================================
-- SQL Migration: Admin Recipe Quality Overview View
-- ============================================================

-- Create indexes to optimize latest job and report lookups
create index if not exists idx_recipe_ai_review_jobs_recipe_created
on public.recipe_ai_review_jobs(recipe_id, created_at desc);

create index if not exists idx_recipe_ai_review_reports_recipe_created
on public.recipe_ai_review_reports(recipe_id, created_at desc);

-- Drop existing if exists
drop view if exists public.admin_recipe_quality_overview;

-- Create the secured quality overview view
create or replace view public.admin_recipe_quality_overview as
with 
ingredient_counts as (
  select
    recipe_id,
    count(*) as ingredients_count
  from public.recipe_ingredients
  group by recipe_id
),

step_counts as (
  select
    recipe_id,
    count(*) as steps_count,
    count(case when nullif(trim(visual_cue), '') is not null or nullif(trim(sound_cue), '') is not null or nullif(trim(smell_cue), '') is not null then 1 end) as steps_with_cues_count
  from public.recipe_steps
  group by recipe_id
),

tips_counts as (
  select
    recipe_id,
    count(*) as tips_count
  from public.recipe_tips
  group by recipe_id
),

faqs_counts as (
  select
    recipe_id,
    count(*) as faqs_count
  from public.recipe_faqs
  group by recipe_id
),

history_counts as (
  select
    recipe_id,
    count(*) as history_count
  from public.recipe_history
  group by recipe_id
),

nutrition_counts as (
  select
    recipe_id,
    count(*) as nutrition_count
  from public.recipe_nutrition
  group by recipe_id
),

media_counts as (
  select
    recipe_id,
    count(*) as media_count
  from public.recipe_media
  group by recipe_id
),

latest_jobs as (
  select distinct on (recipe_id)
    recipe_id,
    status as latest_ai_job_status
  from public.recipe_ai_review_jobs
  order by recipe_id, created_at desc
),

latest_completed_reports as (
  select distinct on (r.recipe_id)
    r.recipe_id,
    r.overall_score,
    r.cook_with_me_score,
    r.findings,
    r.warnings
  from public.recipe_ai_review_reports r
  join public.recipe_ai_review_jobs j on r.job_id = j.id
  where j.status in ('completed', 'applied')
  order by r.recipe_id, r.created_at desc
),

seo_rows as (
  select
    recipe_id,
    meta_title,
    meta_description
  from public.recipe_seo
)

select
  -- Recipe core attributes
  r.id as recipe_id,
  r.title,
  r.slug,
  r.status,
  r.is_published,
  r.published_at,
  r.diet_type,
  r.meal_type,
  r.cuisine,
  r.hero_image_url,
  r.meta_title as recipe_meta_title,
  r.meta_description as recipe_meta_description,

  -- Related counts
  coalesce(ic.ingredients_count, 0) as ingredients_count,
  coalesce(sc.steps_count, 0) as steps_count,
  coalesce(sc.steps_with_cues_count, 0) as steps_with_cues_count,
  coalesce(tc.tips_count, 0) as tips_count,
  coalesce(fc.faqs_count, 0) as faqs_count,
  coalesce(hc.history_count, 0) as history_count,
  coalesce(nc.nutrition_count, 0) as nutrition_count,
  coalesce(mc.media_count, 0) as media_count,

  -- Latest AI Review stats
  lj.latest_ai_job_status,
  lcr.overall_score as latest_completed_ai_overall_score,
  lcr.cook_with_me_score as latest_completed_ai_cook_with_me_score,
  lcr.findings as latest_completed_ai_findings,
  lcr.warnings as latest_completed_ai_warnings,

  -- Readiness Calculations
  (
    (nullif(trim(r.meta_title), '') is not null and nullif(trim(r.meta_description), '') is not null)
    or
    (nullif(trim(s.meta_title), '') is not null and nullif(trim(s.meta_description), '') is not null)
  ) as seo_ready,

  (nullif(trim(r.hero_image_url), '') is not null) as image_ready,

  (coalesce(ic.ingredients_count, 0) > 0) as shopping_ready,

  (
    coalesce(sc.steps_count, 0) > 0 
    and coalesce(ic.ingredients_count, 0) > 0 
    and (
      coalesce(lcr.cook_with_me_score, 0) >= 80 
      or coalesce(sc.steps_with_cues_count, 0) >= (coalesce(sc.steps_count, 0)::float / 2.0)
    )
  ) as cook_with_me_ready,

  (coalesce(hc.history_count, 0) > 0) as history_ready,

  (coalesce(nc.nutrition_count, 0) > 0) as nutrition_ready,

  (lcr.overall_score is not null and lcr.overall_score < 75) as low_quality_score,

  (coalesce(lj.latest_ai_job_status, '') in ('pending', 'running')) as ai_review_running,

  (lcr.overall_score is null or coalesce(lj.latest_ai_job_status, '') in ('failed', 'rejected')) as needs_ai_review,

  (
    r.status = 'draft'
    and coalesce(ic.ingredients_count, 0) > 0
    and coalesce(sc.steps_count, 0) > 0
    and (
      (nullif(trim(r.meta_title), '') is not null and nullif(trim(r.meta_description), '') is not null)
      or (nullif(trim(s.meta_title), '') is not null and nullif(trim(s.meta_description), '') is not null)
    )
    and nullif(trim(r.hero_image_url), '') is not null
    and (
      coalesce(sc.steps_count, 0) > 0 
      and coalesce(ic.ingredients_count, 0) > 0 
      and (
        coalesce(lcr.cook_with_me_score, 0) >= 80 
        or coalesce(sc.steps_with_cues_count, 0) >= (coalesce(sc.steps_count, 0)::float / 2.0)
      )
    )
    and (lcr.overall_score >= 75 or lcr.overall_score is null)
    and coalesce(lj.latest_ai_job_status, '') not in ('pending', 'running')
  ) as ready_to_publish

from public.recipes r
left join ingredient_counts ic on r.id = ic.recipe_id
left join step_counts sc on r.id = sc.recipe_id
left join tips_counts tc on r.id = tc.recipe_id
left join faqs_counts fc on r.id = fc.recipe_id
left join history_counts hc on r.id = hc.recipe_id
left join nutrition_counts nc on r.id = nc.recipe_id
left join media_counts mc on r.id = mc.recipe_id
left join latest_jobs lj on r.id = lj.recipe_id
left join latest_completed_reports lcr on r.id = lcr.recipe_id
left join seo_rows s on r.id = s.recipe_id
-- Enforce admin-only access at the view layer
where public.is_admin();
