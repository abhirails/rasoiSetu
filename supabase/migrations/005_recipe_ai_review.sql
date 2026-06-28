-- ============================================================
-- AI MasterChef Review System Tables
-- ============================================================

-- 1. AI Review Jobs
create table public.recipe_ai_review_jobs (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'running', 'completed', 'failed', 'applied', 'rejected')),
  review_type text not null default 'full_review',
  model_name text,
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 2. AI Review Reports
create table public.recipe_ai_review_reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.recipe_ai_review_jobs(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  overall_score numeric(5,2),
  execution_score numeric(5,2),
  ingredient_score numeric(5,2),
  seo_score numeric(5,2),
  cultural_score numeric(5,2),
  shopping_score numeric(5,2),
  cook_with_me_score numeric(5,2),
  findings jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  proposed_updates jsonb not null default '{}'::jsonb,
  source_summary jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. AI Source Checks (Evidence list for verification)
create table public.recipe_ai_source_checks (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.recipe_ai_review_jobs(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  source_url text,
  source_title text,
  source_domain text,
  evidence_type text,
  extracted_claims jsonb not null default '[]'::jsonb,
  confidence_score numeric(3,2) check (confidence_score between 0 and 1),
  created_at timestamptz not null default now()
);

-- Indexes for performance
create index idx_recipe_ai_review_jobs_recipe on public.recipe_ai_review_jobs(recipe_id);
create index idx_recipe_ai_review_reports_job on public.recipe_ai_review_reports(job_id);
create index idx_recipe_ai_review_reports_recipe on public.recipe_ai_review_reports(recipe_id);
create index idx_recipe_ai_source_checks_job on public.recipe_ai_source_checks(job_id);
create index idx_recipe_ai_source_checks_recipe on public.recipe_ai_source_checks(recipe_id);

-- Enable Row Level Security (RLS)
alter table public.recipe_ai_review_jobs enable row level security;
alter table public.recipe_ai_review_reports enable row level security;
alter table public.recipe_ai_source_checks enable row level security;

-- Admin policies (using is_admin() helper function)
create policy "recipe_ai_review_jobs_admin_all"
  on public.recipe_ai_review_jobs for all
  using (is_admin());

create policy "recipe_ai_review_reports_admin_all"
  on public.recipe_ai_review_reports for all
  using (is_admin());

create policy "recipe_ai_source_checks_admin_all"
  on public.recipe_ai_source_checks for all
  using (is_admin());
