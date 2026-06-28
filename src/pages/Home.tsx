import { Suspense } from 'react'
import { SEO } from '@/components/ui/SEO'
import { Hero } from '@/components/home/Hero'
import { CategoryGrid } from '@/components/home/CategoryGrid'
import { RecipeSection } from '@/components/home/FeaturedRecipes'
import { RegionalSection } from '@/components/home/RegionalSection'
import { StatsBar } from '@/components/home/StatsBar'
import { RecipeCardSkeleton } from '@/components/ui/Skeleton'
import { getFeaturedRecipes, getLatestRecipes, getPopularRecipes } from '@/services/recipes'
import { buildWebsiteSchema, buildOrganizationSchema } from '@/utils/seo'
import { A2CLoader } from '@/components/ui/A2CLoader'

const SITE_URL = import.meta.env.VITE_SITE_URL ?? 'https://rasoiSetu.com'

function RecipeSectionFallback() {
  return (
    <div className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => <RecipeCardSkeleton key={i} />)}
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      <SEO
        title="RasoiSetu – Connecting Every Kitchen to Authentic Indian Cooking"
        description="Connecting Every Kitchen to Authentic Indian Cooking. Discover 5,000+ vegetarian, non-veg, regional, festival and healthy Indian recipes with step-by-step instructions."
        canonical={SITE_URL}
        schema={[buildWebsiteSchema(), buildOrganizationSchema()]}
      >
        {/* Preload critical above-fold resources */}
        <link rel="preload" as="image" href="/og-default.jpg" />
      </SEO>

      {/* Hero */}
      <Hero />

      {/* Stats */}
      <StatsBar />

      {/* Categories */}
      <CategoryGrid />

      {/* Featured Recipes */}
      <div className="bg-white dark:bg-gray-950">
        <Suspense fallback={<RecipeSectionFallback />}>
          <RecipeSection
            title="Featured Recipes"
            subtitle="Hand-picked favourites from our team"
            viewAllHref="/recipes"
            limit={6}
            queryKey="featured-recipes"
            fetcher={() => getFeaturedRecipes(6)}
          />
        </Suspense>
      </div>

      {/* Regional */}
      <RegionalSection />

      {/* Latest Recipes */}
      <div className="bg-white dark:bg-gray-950">
        <Suspense fallback={<RecipeSectionFallback />}>
          <RecipeSection
            title="New Recipes"
            subtitle="Fresh additions to our collection"
            viewAllHref="/recipes?sort=latest"
            limit={6}
            queryKey="latest-recipes"
            fetcher={() => getLatestRecipes(6)}
          />
        </Suspense>
      </div>

      {/* Popular */}
      <div className="bg-gray-50 dark:bg-gray-900/30 py-2">
        <Suspense fallback={<RecipeSectionFallback />}>
          <RecipeSection
            title="Most Popular"
            subtitle="What everyone's cooking right now"
            viewAllHref="/recipes?sort=popular"
            limit={6}
            queryKey="popular-recipes"
            fetcher={() => getPopularRecipes(6)}
          />
        </Suspense>
      </div>

      {/* AI Teaser */}
      <AiTeaserBanner />

      {/* Fixed A2C AI Branding Logo */}
      <div className="fixed bottom-6 right-6 z-40 bg-gray-950/90 backdrop-blur-md border border-gray-800 p-3 shadow-2xl flex items-center gap-1.5 animate-fade-in hover:border-saffron-500/20 transition rounded-xl">
        <A2CLoader label="" className="py-0 gap-0" />
        <div className="a2c-brand-logo__content min-w-0 leading-tight pr-2">
          <div className="a2c-brand-logo__name whitespace-nowrap text-left text-sm font-black text-white">A2C AI</div>
          <div className="a2c-brand-logo__tagline whitespace-nowrap text-left text-[9px] font-bold text-cyan-300/80 tracking-widest uppercase">About to Change</div>
        </div>
      </div>
    </>
  )
}

function AiTeaserBanner() {
  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden bg-gradient-to-r from-saffron-500 to-spice-500 rounded-3xl px-8 py-12 text-white text-center">
        {/* BG pattern */}
        <div className="absolute inset-0 opacity-10">
          {['🍛', '🌶️', '🥘', '🧄', '🫚', '🌿'].map((e, i) => (
            <span
              key={i}
              className="absolute text-5xl"
              style={{
                top: `${20 + (i * 13) % 60}%`,
                left: `${5 + (i * 17) % 90}%`,
                transform: `rotate(${i * 30}deg)`,
              }}
            >
              {e}
            </span>
          ))}
        </div>

        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 mb-4 text-sm font-medium">
            ✨ Coming Soon
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">
            AI-Powered Cooking Assistant
          </h2>
          <p className="text-white/90 text-lg max-w-xl mx-auto mb-8">
            Tell us what's in your fridge. We'll suggest recipes, plan your week,
            and create a shopping list — all in seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="px-6 py-3 bg-white text-saffron-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors">
              Join the Waitlist
            </button>
            <button className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-medium rounded-xl hover:bg-white/30 transition-colors">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
