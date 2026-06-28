import { supabase } from '@/lib/supabase'
import type { ImportMode, NormalizedRecipePayload, ImportReport } from './types'

/**
 * Invokes the Supabase Edge Function to import the recipes.
 */
export async function invokeBulkImportEdgeFunction(
  mode: ImportMode,
  data: NormalizedRecipePayload
): Promise<ImportReport> {
  const { data: response, error } = await supabase.functions.invoke<ImportReport>(
    'bulk-recipe-import',
    {
      body: {
        mode,
        data
      }
    }
  )

  if (error) {
    throw new Error(error.message || 'Edge Function execution failed.')
  }

  if (!response) {
    throw new Error('Received empty response from Edge Function.')
  }

  return response
}
