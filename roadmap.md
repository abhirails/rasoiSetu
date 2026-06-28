# RasoiSetu Product Roadmap

RasoiSetu helps Indian households decide what to cook, find missing ingredients, cook confidently step by step, and connect with nearby shops when something is missing.

## Core Product Positioning

**RasoiSetu = Indian Recipe Intelligence + Guided Cooking + Local Shopping Bridge**

> **Recipe se shopping list tak. Shopping list se cooking tak. Cooking se confidence tak.**

## Product Roadmap Diagram

```mermaid
graph TD
    P0["Phase 0: Content & Quality Engine<br/>Bulk Upload, AI Review, Quality Dashboard"] 
    P1["Phase 1: Public Cooking Utility<br/>Cook with Me, Pantry Discovery, Missing Items List"]
    P2["Phase 2: SEO & Culture<br/>Festival Campaigns, SEO Collections, History"]
    P3["Phase 3: Local Commerce<br/>LocalSetu Grocer Quote & Order Bridge"]
    P4["Phase 4: Personalization & Planning<br/>Substitutions, Health Adapters, Meal Planner"]
    P5["Phase 5: Budget & Retention<br/>Cost Estimator, Daily Suggestions, Trust Badges"]

    P0 --> P1
    P1 --> P2
    P2 --> P3
    P3 --> P4
    P4 --> P5
```

---

# Detailed Roadmap Phases

## Phase 0: Content & Quality Engine

Before personalization can work, the recipe data must be highly structured, complete, and reliable.

### 1. Bulk Recipe Importer

Client-side Excel parsing that matches RasoiSetu’s multi-tab recipe knowledge graph schema.

The importer should support:

* Recipes
* Ingredients
* Steps
* Nutrition
* Tips
* FAQs
* SEO
* Media
* History
* Equipment
* Shopping items
* Categories
* Tags
* Occasions
* Variants

### 2. AI MasterChef Review

Admin-side recipe quality auditing using NVIDIA NIM.

Default model:

```env
AI_PROVIDER=nvidia_nim
NVIDIA_NIM_MODEL=meta/llama-3.1-70b-instruct
NVIDIA_NIM_BASE_URL=https://integrate.api.nvidia.com/v1
```

The AI MasterChef Review should check:

* Ingredient completeness
* Cooking step clarity
* Timings
* Visual cues
* Common mistakes
* SEO quality
* Cook-with-Me readiness
* Nutrition completeness
* Cultural/history completeness

### 3. Cook-with-Me Readiness

Automatic validation check that scores whether a recipe is suitable for guided cooking.

Example readiness checks:

* Does every step have a clear instruction?
* Are timers available where needed?
* Are visual cues present?
* Are common mistakes included?
* Are ingredients properly grouped?
* Are core ingredients marked?
* Is the recipe suitable for checklist mode?

### 4. Admin Quality Dashboard

Admin dashboard summarizing draft status and quality gaps.

Dashboard cards:

* Ready to Publish
* Needs AI Review
* Missing Ingredients
* Missing Steps
* Missing SEO
* Missing Cook-with-Me Cues
* Missing History
* Low Quality Score

### 5. AI Image Prompt Generator

Admin tool to generate prompts for:

* Recipe hero images
* Step-by-step cooking images
* YouTube thumbnails
* Instagram reel covers
* App recipe cards

---

## Phase 1: Public Cooking Utility

This phase makes RasoiSetu useful for users, not just readable.

### 1. Cook with Me

Immersive guided cooking mode with:

* Ingredient checklist
* Step-by-step cooking guide
* Timers
* Quality cues
* Common mistake warnings
* Finish screen
* Rating capture

Example flow:

```text
Recipe Detail
↓
Cook with Me
↓
Check Ingredients
↓
Start Cooking
↓
Step-by-Step Guide
↓
Finish & Rate
```

### 2. Pantry Discovery — “What Can I Cook?”

User selects available pantry items such as:

```text
Rice, Potatoes, Onion, Tomato, Curd, Poha, Besan
```

RasoiSetu matches these items against recipe ingredient indexes and returns recipe match scores.

Formula:

```text
match_score = available_core_ingredients / total_core_ingredients
```

Recipe buckets:

* Can cook now
* Missing 1 item
* Missing 2–3 items
* Need shopping

### 3. Missing-Items Shopping List

For each recipe, RasoiSetu generates a missing-items basket.

Actions:

* Copy list
* Send on WhatsApp
* Save shopping list
* Ask nearby shops on LocalSetu

---

## Phase 2: SEO & Culture

This phase builds organic traffic and cultural depth.

### 1. Festival & Seasonal Campaigns

Seasonal pages for high-intent Indian cooking moments.

Examples:

* Navratri Vrat Recipes
* Diwali Faral
* Ganesh Chaturthi Modak Recipes
* Monsoon Pakodas
* Mango Season Recipes
* Shravan Fasting Specials
* Kids Lunchbox Recipes

Database table:

```sql
create table public.seasonal_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  campaign_type text,
  start_date timestamptz,
  end_date timestamptz,
  region_id uuid references public.regions(id) on delete set null,
  occasion_id uuid references public.occasions(id) on delete set null,
  hero_image_url text,
  meta_title text,
  meta_description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
```

### 2. SEO Collections

Landing pages targeting high-intent Google keywords.

Examples:

* 15 Easy Maharashtrian Breakfast Recipes
* 10 No Onion No Garlic Recipes
* Quick Dinner Recipes Under 30 Minutes
* High Protein Vegetarian Indian Recipes
* Budget Breakfast Recipes Under ₹50
* Kids Lunchbox Recipes

Database tables:

```sql
create table public.recipe_collections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  collection_type text,
  hero_image_url text,
  meta_title text,
  meta_description text,
  is_active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.recipe_collection_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.recipe_collections(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  display_order int not null default 0,
  note text,
  created_at timestamptz not null default now(),
  unique(collection_id, recipe_id)
);
```

### 3. History & Culinary Enrichment

Enrich recipes with:

* Origin stories
* Regional migration
* Festival connections
* Folk traditions
* Traditional cooking methods
* Community significance

---

## Phase 3: Local Commerce

This phase connects RasoiSetu with LocalSetu.

### 1. LocalSetu Quote Bridge

Creates quote requests for nearby LocalSetu shops based on selected locality or pincode.

Flow:

```text
Recipe
↓
Missing Items
↓
Ask Nearby Shops
↓
LocalSetu Quote Request
↓
Shops Submit Price + Delivery Time
↓
User Selects Shop
```

### 2. Order Conversion

Users can confirm and buy missing items directly from local shops.

MVP approach:

* Start with quote request
* Allow shop response
* Allow user confirmation
* Add payment later

---

## Phase 4: Personalization & Planning

This phase makes RasoiSetu adaptive to each household.

### 1. Substitutions & Health Adapters

Quick switches:

* Jain
* Vegan
* Fasting
* Diabetic-friendly
* High-protein
* Kids-friendly
* No onion no garlic

Important rule:

> Variations should be rendered side-by-side without overwriting the parent recipe.

### 2. Weekly Meal Planner

Auto-generated meal plans based on:

* Family size
* Diet type
* Budget
* Cuisine preference
* Cooking time
* Pantry availability

Outputs:

* 7-day meal plan
* Shopping list
* Prep suggestions
* Leftover reuse ideas

---

## Phase 5: Budget & Retention

This phase helps users return regularly.

### 1. Budget Cost Estimator

Approximate recipe cost brackets.

Examples:

```text
Poha for 4: ₹45–₹70
Sabudana Khichadi for 4: ₹90–₹130
Paneer Butter Masala for 4: ₹220–₹300
```

Database table:

```sql
create table public.recipe_cost_estimates (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  servings int not null default 4,
  estimated_min_cost numeric,
  estimated_max_cost numeric,
  currency text not null default 'INR',
  locality text,
  pincode text,
  source_type text not null default 'estimated',
  notes text,
  updated_at timestamptz not null default now(),
  unique(recipe_id, servings, locality, pincode)
);
```

Estimated recipe costs should remain separate from live grocer quotes.

### 2. RasoiSetu Daily

Home page dashboard featuring:

* Today’s recipe
* Budget recipe
* Festival special
* Quick breakfast
* Seasonal idea
* Leftover recipe
* Cook-with-Me ready recipe

### 3. Public Trust Badges

Front-facing trust badges:

* AI MasterChef Audited
* Cook-with-Me Ready
* Tested Recipe
* Vrat Special
* Beginner Friendly
* Budget Friendly
* Under 30 Minutes
* Local Ingredients

---

# Sprint Execution Schedule

## Sprint 1: Bulk Recipe Importer

Goal: Admin can upload structured recipe Excel files and populate recipe tables.

## Sprint 2: Cook with Me

Goal: Users can cook recipes through guided checklist and step-by-step mode.

## Sprint 3: AI MasterChef Review with NVIDIA NIM

Goal: Admin can run AI quality review on saved recipes.

## Sprint 4: Admin Quality Dashboard & Readiness Scores

Goal: Admin can see recipe quality, missing fields, and publish readiness.

## Sprint 5: Pantry Discovery

Goal: Users can select available ingredients and discover recipes they can cook.

## Sprint 6: Festival/Season & SEO Collections

Goal: RasoiSetu can publish SEO landing pages and festival recipe campaigns.

## Sprint 7: LocalSetu Quote Bridge

Goal: Missing recipe items can be sent to nearby LocalSetu shops for quotes.

## Sprint 8: Substitutions & Health Adapters

Goal: Users can view Jain, vegan, fasting, diabetic-friendly, and other variations.

## Sprint 9: Meal Planner

Goal: Users can generate weekly meal plans based on diet, budget, and family size.

## Sprint 10: Cost Estimator & RasoiSetu Daily

Goal: Users can browse recipes by cost and see daily personalized recipe suggestions.

---

# MVP Success Targets

* 100+ high-quality recipes uploaded.
* 80% of recipes verified as Cook-with-Me ready.
* Every recipe populated with complete ingredients, steps, tips, FAQs, and SEO meta tags.
* At least 20 recipes enriched with history and cultural context.
* At least 20 festival/season recipes linked to campaign tags.
* Pantry Mode functional for common Indian kitchen ingredients.
* AI MasterChef Review available in admin.
* Missing-items shopping list functional for recipe pages.
* At least 10 SEO collections created.
* At least 5 public trust badges visible on recipe pages.

---

# Final Product Vision

RasoiSetu is not just a recipe website.

It is an AI-assisted Indian cooking platform that helps users:

* Decide what to cook.
* Check what ingredients they already have.
* Find missing items.
* Cook confidently step by step.
* Learn the story behind Indian recipes.
* Connect with nearby shops when something is missing.

**RasoiSetu brings recipe intelligence, guided cooking, and local commerce into one Indian household cooking platform.**
