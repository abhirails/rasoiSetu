import * as XLSX from 'xlsx'

export function generateBulkImportTemplateBlob(): Blob {
  const wb = XLSX.utils.book_new()

  // 1. README / Guide Sheet
  const readmeData = [
    { Section: 'Template Guide', Description: 'Instructions for RasoiSetu Recipe Bulk Importer' },
    { Section: '1. Core Key', Description: 'The "recipe_slug" column connects child rows to the main recipe. Keep it lowercase, alphanumeric, separated by dashes (e.g. "sabudana-khichdi").' },
    { Section: '2. Required Sheets', Description: 'The "Recipes" sheet is mandatory and must contain the recipes being imported.' },
    { Section: '3. Data Formats', Description: 'TRUE/FALSE for boolean flags. Numbers for times, servings, levels, years. Commas for lists (tags/categories).' },
    { Section: '4. Valid Enums', Description: 'Diet Type: vegetarian, non-vegetarian, vegan, eggetarian' },
    { Section: '5. Valid Enums', Description: 'Difficulty: easy, medium, hard' },
    { Section: '6. Valid Enums', Description: 'Meal Type: breakfast, lunch, dinner, snack, dessert, drink, appetizer, side' },
    { Section: '7. Valid Enums', Description: 'Cuisine: punjabi, gujarati, maharashtrian, south-indian, bengali, rajasthani, goan, hyderabadi, kashmiri, north-east, bihari, odia, mughlai, chettinad, kerala, andhra, tamil, karnataka, indo-chinese, street-food, pan-indian' }
  ]
  const wsReadme = XLSX.utils.json_to_sheet(readmeData)
  XLSX.utils.book_append_sheet(wb, wsReadme, 'README_Import')

  // Helper to add sheet with headers and sample
  const addSheet = (sheetName: string, headers: string[], sampleRow: Record<string, any>) => {
    // Generate headers row and sample row
    const data = [sampleRow]
    const ws = XLSX.utils.json_to_sheet(data, { header: headers })
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
  }

  // 2. Recipes
  addSheet('Recipes', [
    'slug', 'title', 'short_description', 'long_description', 'recipe_type', 'cuisine',
    'difficulty_level', 'cooking_skill_level', 'prep_time_minutes', 'cook_time_minutes',
    'resting_time_minutes', 'servings', 'servings_unit', 'is_traditional', 'is_fusion',
    'is_festival_recipe', 'is_seasonal', 'status', 'source_type'
  ], {
    slug: 'sabudana-khichdi',
    title: 'Sabudana Khichdi',
    short_description: 'Sago pearls and peanuts stir-fried for fasting.',
    long_description: 'Traditional Maharashtrian fasting recipe made with tapioca pearls, roasted peanuts, green chilies, and potatoes.',
    recipe_type: 'breakfast',
    cuisine: 'maharashtrian',
    difficulty_level: 'easy',
    cooking_skill_level: 'home_cook',
    prep_time_minutes: 480,
    cook_time_minutes: 15,
    resting_time_minutes: 0,
    servings: 3,
    servings_unit: 'servings',
    is_traditional: true,
    is_fusion: false,
    is_festival_recipe: true,
    is_seasonal: false,
    status: 'published',
    source_type: 'family_recipe'
  })

  // 3. Ingredients
  addSheet('Ingredients', [
    'recipe_slug', 'ingredient_name', 'quantity', 'unit', 'display_quantity',
    'preparation_note', 'ingredient_role', 'is_optional', 'is_core_ingredient', 'sequence_order'
  ], {
    recipe_slug: 'sabudana-khichdi',
    ingredient_name: 'Sabudana (Sago)',
    quantity: 1,
    unit: 'cup',
    display_quantity: '1 cup',
    preparation_note: 'washed and soaked 6-8 hours',
    ingredient_role: 'main',
    is_optional: false,
    is_core_ingredient: true,
    sequence_order: 1
  })

  // 4. Steps
  addSheet('Steps', [
    'recipe_slug', 'step_number', 'title', 'instruction', 'estimated_time_minutes',
    'temperature_value', 'temperature_unit', 'flame_level', 'technique',
    'visual_cue', 'sound_cue', 'smell_cue', 'common_mistake', 'correction_tip'
  ], {
    recipe_slug: 'sabudana-khichdi',
    step_number: 1,
    title: 'Soak Sabudana',
    instruction: 'Rinse sago pearls under cold water. Soak in water just enough to cover them for 6-8 hours.',
    estimated_time_minutes: 480,
    temperature_value: '',
    temperature_unit: 'C',
    flame_level: 'none',
    technique: 'soak',
    visual_cue: 'Pearls should expand and smash easily between fingers without a hard center.',
    sound_cue: '',
    smell_cue: '',
    common_mistake: 'Using too much water, which turns the sago into mush.',
    correction_tip: 'Drain excess water completely after soaking.'
  })

  // 5. Nutrition
  addSheet('Nutrition', [
    'recipe_slug', 'serving_size', 'calories', 'protein_g', 'carbohydrates_g',
    'fat_g', 'saturated_fat_g', 'fiber_g', 'sugar_g', 'sodium_mg',
    'calcium_mg', 'iron_mg', 'potassium_mg', 'nutrition_notes'
  ], {
    recipe_slug: 'sabudana-khichdi',
    serving_size: '1 plate',
    calories: 320,
    protein_g: 5,
    carbohydrates_g: 62,
    fat_g: 8,
    saturated_fat_g: 1.5,
    fiber_g: 2,
    sugar_g: 1,
    sodium_mg: 280,
    calcium_mg: 15,
    iron_mg: 1.2,
    potassium_mg: 90,
    nutrition_notes: 'Energy-dense meal high in starch and low in protein. Peanuts provide good fats.'
  })

  // 6. Tips
  addSheet('Tips', ['recipe_slug', 'tip', 'tip_type', 'title', 'display_order'], {
    recipe_slug: 'sabudana-khichdi',
    tip: 'Add roasted coarse peanut powder to soaked sabudana before frying. This prevents the sago pearls from clumping.',
    tip_type: 'expert_tip',
    title: 'Anti-Stick Trick',
    display_order: 1
  })

  // 7. FAQs
  addSheet('FAQs', ['recipe_slug', 'question', 'answer', 'display_order'], {
    recipe_slug: 'sabudana-khichdi',
    question: 'How to fix sticky/mushy khichdi?',
    answer: 'Spread it on a flat plate and let it cool. Adding extra ground peanut powder can also help absorb excess moisture.',
    display_order: 1
  })

  // 8. Media
  addSheet('Media', ['recipe_slug', 'media_type', 'url', 'alt_text', 'caption', 'sequence_order', 'is_primary'], {
    recipe_slug: 'sabudana-khichdi',
    media_type: 'image',
    url: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78',
    alt_text: 'Bowl of steaming Sabudana Khichdi garnished with fresh coriander.',
    caption: 'Classic Maharashtrian Sabudana Khichdi',
    sequence_order: 1,
    is_primary: true
  })

  // 9. Categories_Tags
  addSheet('Categories_Tags', ['recipe_slug', 'categories', 'tags'], {
    recipe_slug: 'sabudana-khichdi',
    categories: 'breakfast, snacks, festival-recipes',
    tags: 'fasting, sago, navratri, maharashtrian, quick-recipes'
  })

  // 10. SEO
  addSheet('SEO', ['recipe_slug', 'meta_title', 'meta_description', 'keywords', 'search_intent', 'canonical_url'], {
    recipe_slug: 'sabudana-khichdi',
    meta_title: 'Sabudana Khichdi Recipe: Perfect Non-Sticky Fasting Food',
    meta_description: 'Discover how to make perfect, non-sticky Sabudana Khichdi with tips on soaking, spices, and peanut ratios.',
    keywords: 'sabudana khichdi, sago recipe, fasting food, navratri food, ekadashi recipe',
    search_intent: 'recipe instruction',
    canonical_url: 'https://rasoisetu.com/recipes/sabudana-khichdi'
  })

  // 11. Storage_Serving
  addSheet('Storage_Serving', [
    'recipe_slug', 'serving_style', 'pair_with', 'plating_notes', 'traditional_serving_notes',
    'room_temperature_shelf_life', 'refrigerated_shelf_life', 'freezer_shelf_life',
    'storage_container', 'reheating_method', 'spoilage_signs', 'travel_friendly', 'lunchbox_friendly'
  ], {
    recipe_slug: 'sabudana-khichdi',
    serving_style: 'Serve hot',
    pair_with: 'Curd (yogurt) or peanut sweetened kadhi',
    plating_notes: 'Serve in a bowl or flat plate garnished with freshly chopped coriander and a lemon wedge.',
    traditional_serving_notes: 'Served in brass plates with fried green chilies on the side during fasts.',
    room_temperature_shelf_life: '4-6 hours',
    refrigerated_shelf_life: '2 days',
    freezer_shelf_life: 'Not recommended',
    storage_container: 'Airtight steel container',
    reheating_method: 'Steam reheating or microwave for 1 minute',
    spoilage_signs: 'Discoloration, sticky texture, or sour smell',
    travel_friendly: true,
    lunchbox_friendly: true
  })

  // 12. Equipment
  addSheet('Equipment', ['recipe_slug', 'equipment_name', 'is_required', 'alternative_equipment'], {
    recipe_slug: 'sabudana-khichdi',
    equipment_name: 'Kadai',
    is_required: true,
    alternative_equipment: 'Non-stick deep frying pan'
  })

  // 13. Shopping_Items
  addSheet('Shopping_Items', ['recipe_slug', 'ingredient_name', 'default_quantity', 'buying_note', 'is_essential'], {
    recipe_slug: 'sabudana-khichdi',
    ingredient_name: 'Sabudana (Sago)',
    default_quantity: '500g',
    buying_note: 'Choose medium-sized dry white sago pearls',
    is_essential: true
  })

  // 14. Culture_History
  addSheet('Culture_History', [
    'recipe_slug', 'origin_story', 'historical_period', 'estimated_origin_year',
    'estimated_origin_century', 'cultural_significance', 'religious_significance',
    'festival_connection', 'community_connection', 'traditional_cooking_method', 'folklore_or_legend'
  ], {
    recipe_slug: 'sabudana-khichdi',
    origin_story: 'Tapioca was imported from South America and popularized in India as a cheap carbohydrate source during crop shortages, eventually becoming a staple fasting ingredient.',
    historical_period: 'Modern',
    estimated_origin_year: 1940,
    estimated_origin_century: '20th century',
    cultural_significance: 'Eaten widely across India, particularly in Maharashtra, Gujarat, and Madhya Pradesh during religious fasting days.',
    religious_significance: 'Considered "phalahar" (pure fruit/root food) allowed on Hindu ritual fasting days.',
    festival_connection: 'Navratri, Mahashivratri, Ekadashi',
    community_connection: 'Maharashtrian',
    traditional_cooking_method: 'Brass kadai over wood fire',
    folklore_or_legend: ''
  })

  // 15. Variants
  addSheet('Variants', [
    'parent_recipe_slug', 'variant_name', 'variant_type', 'description',
    'difference_summary', 'ingredient_changes', 'step_changes'
  ], {
    parent_recipe_slug: 'sabudana-khichdi',
    variant_name: 'Sabudana Vada',
    variant_type: 'festival_style',
    description: 'Deep-fried sago and potato patties with similar spices.',
    difference_summary: 'Made into flat round patties and deep fried instead of stir-fried.',
    ingredient_changes: '{"added": ["oil for frying"], "ratio_change": "more potatoes for binding"}',
    step_changes: '{"added": "Mash ingredients together, shape into patties, and deep fry until crispy."}'
  })

  // 16. Occasions
  addSheet('Occasions', ['recipe_slug', 'occasion_name', 'significance_note'], {
    recipe_slug: 'sabudana-khichdi',
    occasion_name: 'Navratri',
    significance_note: 'The primary dish prepared on all nine days of the festival.'
  })

  // 17. AI_Metadata
  addSheet('AI_Metadata', [
    'recipe_slug', 'ai_generated_summary', 'ai_cooking_difficulty_reason',
    'ai_ingredient_substitutions', 'ai_health_analysis', 'ai_regional_classification',
    'ai_history_summary', 'ai_confidence_score'
  ], {
    recipe_slug: 'sabudana-khichdi',
    ai_generated_summary: 'Classic Maharashtrian sago pearl stir-fry with peanuts and potatoes, seasoned with cumin and green chilies.',
    ai_cooking_difficulty_reason: 'Requires exact water ratio and cooking heat control to prevent tapioca starch from becoming sticky.',
    ai_ingredient_substitutions: '{"potato": "sweet potato or raw banana"}',
    ai_health_analysis: 'High in energy/carbs, gluten-free, but low in dietary fiber and essential proteins. Ghee adds saturated fats.',
    ai_regional_classification: '{"state": "Maharashtra", "region": "Deccan"}',
    ai_history_summary: 'Tapioca crop adaptation in the early 20th century transformed fasting food culture in India.',
    ai_confidence_score: 0.98
  })

  // Write workbook options
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

export function triggerDownloadBulkImportTemplate() {
  const blob = generateBulkImportTemplateBlob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'RasoiSetu_Recipe_Bulk_Upload_Template.xlsx'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
