import type { NormalizedRecipePayload } from './types'

/**
 * Normalizes raw sheet data from Excel into the clean schema payload
 * that the Supabase Edge Function expects.
 */
export function normalizeExcelData(sheets: Record<string, any[]>): NormalizedRecipePayload {
  // Case-insensitive lookup helper
  const findSheet = (names: string[]): any[] => {
    for (const name of names) {
      const match = Object.keys(sheets).find(k => k.toLowerCase().replace(/[\s_-]/g, '') === name.toLowerCase())
      if (match) return sheets[match]
    }
    return []
  }

  return {
    recipes: findSheet(['recipes', 'recipe']),
    ingredients: findSheet(['ingredients', 'recipeingredients', 'ingredient']),
    steps: findSheet(['steps', 'recipesteps', 'step']),
    nutrition: findSheet(['nutrition', 'recipenutrition']),
    tips: findSheet(['tips', 'recipetips', 'tip']),
    faqs: findSheet(['faqs', 'recipefaqs', 'faq']),
    media: findSheet(['media', 'recipemedia']),
    categories_tags: findSheet(['categoriestags', 'categories_tags', 'categories', 'tags']),
    seo: findSheet(['seo', 'recipeseo']),
    storage_serving: findSheet(['storageserving', 'storage_serving', 'storage', 'serving']),
    equipment: findSheet(['equipment', 'recipeequipment']),
    shopping_items: findSheet(['shoppingitems', 'shopping_items', 'shopping']),
    culture_history: findSheet(['culturehistory', 'culture_history', 'culture', 'history']),
    variants: findSheet(['variants', 'recipevariants', 'variant']),
    occasions: findSheet(['occasions', 'recipeoccasions', 'occasion']),
    ai_metadata: findSheet(['aimetadata', 'ai_metadata', 'ai'])
  }
}
