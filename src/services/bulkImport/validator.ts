import type { ValidationError } from './types'

const VALID_DIETS = ['vegetarian', 'non-vegetarian', 'vegan', 'eggetarian']
const VALID_DIFFICULTIES = ['easy', 'medium', 'hard']
const VALID_MEALS = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drink', 'appetizer', 'side']
const VALID_CUISINES = [
  'punjabi', 'gujarati', 'maharashtrian', 'south-indian', 'bengali',
  'rajasthani', 'goan', 'hyderabadi', 'kashmiri', 'north-east',
  'bihari', 'odia', 'mughlai', 'chettinad', 'kerala', 'andhra',
  'tamil', 'karnataka', 'indo-chinese', 'street-food', 'pan-indian'
]

export function validateExcelData(sheets: Record<string, any[]>): ValidationError[] {
  const errors: ValidationError[] = []

  // 1. Check for Recipes sheet
  if (!sheets['Recipes'] || sheets['Recipes'].length === 0) {
    errors.push({
      sheet: 'Recipes',
      message: 'The "Recipes" sheet is missing or empty. This sheet is required as the parent for all other tables.',
      severity: 'error'
    })
    return errors // Can't proceed without recipes
  }

  const recipeSlugs = new Set<string>()

  // 2. Validate Recipes sheet
  sheets['Recipes'].forEach((row, index) => {
    const rowNum = index + 2 // 1-indexed header is row 1
    const slug = String(row.slug || '').trim()
    const title = String(row.title || '').trim()
    const description = String(row.description || row.long_description || '').trim()

    if (!slug) {
      errors.push({
        sheet: 'Recipes',
        row: rowNum,
        column: 'slug',
        message: 'Recipe slug is missing.',
        severity: 'error'
      })
    } else {
      if (recipeSlugs.has(slug)) {
        errors.push({
          sheet: 'Recipes',
          row: rowNum,
          column: 'slug',
          message: `Duplicate recipe slug "${slug}" found in spreadsheet.`,
          severity: 'error'
        })
      }
      recipeSlugs.add(slug)
    }

    if (!title) {
      errors.push({
        sheet: 'Recipes',
        row: rowNum,
        column: 'title',
        message: 'Recipe title is missing.',
        severity: 'error'
      })
    }

    if (!description) {
      errors.push({
        sheet: 'Recipes',
        row: rowNum,
        column: 'long_description',
        message: 'Recipe description (long_description) is missing.',
        severity: 'error'
      })
    }

    // Enum check - recipe_type (meal_type)
    const meal = String(row.recipe_type || row.meal_type || '').trim().toLowerCase()
    if (meal && !VALID_MEALS.includes(meal)) {
      errors.push({
        sheet: 'Recipes',
        row: rowNum,
        column: 'recipe_type',
        message: `Invalid recipe_type "${meal}". Must be one of: ${VALID_MEALS.join(', ')}`,
        severity: 'warning'
      })
    }

    // Enum check - cuisine
    const cuisine = String(row.cuisine || '').trim().toLowerCase()
    if (cuisine && !VALID_CUISINES.includes(cuisine)) {
      errors.push({
        sheet: 'Recipes',
        row: rowNum,
        column: 'cuisine',
        message: `Invalid cuisine "${cuisine}". Must be one of: ${VALID_CUISINES.join(', ')}`,
        severity: 'warning'
      })
    }

    // Enum check - difficulty_level
    const diff = String(row.difficulty_level || row.difficulty || '').trim().toLowerCase()
    if (diff && !VALID_DIFFICULTIES.includes(diff)) {
      errors.push({
        sheet: 'Recipes',
        row: rowNum,
        column: 'difficulty_level',
        message: `Invalid difficulty_level "${diff}". Must be easy, medium, or hard.`,
        severity: 'warning'
      })
    }

    // Enum check - diet_type
    const diet = String(row.diet_type || '').trim().toLowerCase()
    if (diet && !VALID_DIETS.includes(diet)) {
      errors.push({
        sheet: 'Recipes',
        row: rowNum,
        column: 'diet_type',
        message: `Invalid diet_type "${diet}". Must be one of: ${VALID_DIETS.join(', ')}`,
        severity: 'warning'
      })
    }
  })

  // 3. Helper to validate child sheets have valid slug references
  const validateSlugRef = (sheetName: string, slugColumn: string = 'recipe_slug') => {
    const rows = sheets[sheetName]
    if (!rows) return

    rows.forEach((row, index) => {
      const rowNum = index + 2
      const slugVal = String(row[slugColumn] || '').trim()

      if (!slugVal) {
        errors.push({
          sheet: sheetName,
          row: rowNum,
          column: slugColumn,
          message: 'Missing recipe reference slug.',
          severity: 'error'
        })
      } else if (!recipeSlugs.has(slugVal)) {
        errors.push({
          sheet: sheetName,
          row: rowNum,
          column: slugColumn,
          message: `Recipe slug "${slugVal}" does not exist in the "Recipes" sheet.`,
          severity: 'error'
        })
      }
    })
  }

  // Validate slug references on all applicable child sheets
  const childSheets = [
    'Ingredients', 'Steps', 'Nutrition', 'Tips', 'FAQs', 'Media',
    'Categories_Tags', 'SEO', 'Storage_Serving', 'Equipment',
    'Shopping_Items', 'Culture_History', 'Occasions', 'AI_Metadata'
  ]
  childSheets.forEach(s => validateSlugRef(s, 'recipe_slug'))

  // Parent slug on Variants
  validateSlugRef('Variants', 'parent_recipe_slug')

  // 4. Validate Specific Child Sheets

  // Ingredients validation
  if (sheets['Ingredients']) {
    sheets['Ingredients'].forEach((row, index) => {
      const rowNum = index + 2
      const name = String(row.ingredient_name || '').trim()
      if (recipeSlugs.has(String(row.recipe_slug || '').trim()) && !name) {
        errors.push({
          sheet: 'Ingredients',
          row: rowNum,
          column: 'ingredient_name',
          message: 'Ingredient name is missing.',
          severity: 'error'
        })
      }
    })
  }

  // Steps validation
  if (sheets['Steps']) {
    sheets['Steps'].forEach((row, index) => {
      const rowNum = index + 2
      const stepNum = parseInt(row.step_number)
      const instr = String(row.instruction || row.description || '').trim()

      if (recipeSlugs.has(String(row.recipe_slug || '').trim())) {
        if (isNaN(stepNum)) {
          errors.push({
            sheet: 'Steps',
            row: rowNum,
            column: 'step_number',
            message: `Invalid step_number "${row.step_number}". Must be a number.`,
            severity: 'error'
          })
        }
        if (!instr) {
          errors.push({
            sheet: 'Steps',
            row: rowNum,
            column: 'instruction',
            message: 'Step instruction is missing.',
            severity: 'error'
          })
        }
      }
    })
  }

  return errors
}
