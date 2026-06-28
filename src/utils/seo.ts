import type { Recipe } from '@/types'

const SITE_NAME = import.meta.env.VITE_SITE_NAME ?? 'RasoiSetu'
const SITE_URL = import.meta.env.VITE_SITE_URL ?? 'https://rasoiSetu.com'

export function buildPageTitle(title: string): string {
  return `${title} | ${SITE_NAME}`
}

export function buildCanonical(path: string): string {
  return `${SITE_URL}${path}`
}

/**
 * Build Recipe JSON-LD structured data.
 * Follows schema.org/Recipe spec for Google Rich Results.
 */
export function buildRecipeSchema(recipe: Recipe): object {
  const base = `${SITE_URL}/recipes/${recipe.slug}`

  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.title,
    description: recipe.description,
    url: base,
    image: recipe.hero_image_url
      ? [recipe.hero_image_url, ...(recipe.gallery_images ?? [])]
      : undefined,
    author: {
      '@type': 'Person',
      name: recipe.author?.full_name ?? SITE_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    datePublished: recipe.published_at ?? recipe.created_at,
    dateModified: recipe.updated_at,
    prepTime: `PT${recipe.prep_time_minutes}M`,
    cookTime: `PT${recipe.cook_time_minutes}M`,
    totalTime: `PT${recipe.total_time_minutes}M`,
    recipeYield: `${recipe.servings} ${recipe.servings_unit}`,
    recipeCategory: recipe.meal_type,
    recipeCuisine: 'Indian',
    keywords: recipe.tags?.map(t => t.name).join(', '),
    recipeIngredient: recipe.ingredients?.map(
      ing =>
        [ing.quantity, ing.unit, ing.ingredient_name, ing.notes]
          .filter(Boolean)
          .join(' ')
    ),
    recipeInstructions: recipe.steps?.map(step => ({
      '@type': 'HowToStep',
      name: step.title ?? `Step ${step.step_number}`,
      text: step.description,
      image: step.image_url ?? undefined,
    })),
    nutrition: recipe.nutrition
      ? {
          '@type': 'NutritionInformation',
          servingSize: recipe.nutrition.serving_size,
          calories: recipe.nutrition.calories?.toString(),
          proteinContent: recipe.nutrition.protein_g?.toString(),
          carbohydrateContent: recipe.nutrition.carbohydrates_g?.toString(),
          fatContent: recipe.nutrition.fat_g?.toString(),
          fiberContent: recipe.nutrition.fiber_g?.toString(),
          sugarContent: recipe.nutrition.sugar_g?.toString(),
          sodiumContent: recipe.nutrition.sodium_mg?.toString(),
        }
      : undefined,
    aggregateRating:
      recipe.review_count > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: recipe.average_rating.toFixed(1),
            reviewCount: recipe.review_count,
            bestRating: '5',
            worstRating: '1',
          }
        : undefined,
    review: undefined, // populated on detail page
  }
}

/**
 * Build FAQ JSON-LD structured data.
 */
export function buildFaqSchema(faqs: Array<{ question: string; answer: string }>): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

/**
 * Build BreadcrumbList JSON-LD structured data.
 */
export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildCanonical(item.path),
    })),
  }
}

/**
 * Build Organization JSON-LD for home page.
 */
export function buildOrganizationSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    sameAs: [
      'https://www.instagram.com/rasoiSetu',
      'https://www.youtube.com/@rasoiSetu',
      'https://www.facebook.com/rasoiSetu',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'hello@rasoiSetu.com',
    },
  }
}

/**
 * Build WebSite JSON-LD with sitelinks search box potential.
 */
export function buildWebsiteSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}
