const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isUuid(value: string): boolean {
  return UUID_RE.test(value)
}

/** Use DB id when present; fall back to slug for mock/demo recipes. */
export function adminRecipeEditKey(recipe: { id: string; slug: string }): string {
  return isUuid(recipe.id) ? recipe.id : recipe.slug
}
