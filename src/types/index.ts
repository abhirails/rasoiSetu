export * from './database'

export interface SearchFilters {
  query?: string
  cuisine?: string
  mealType?: string
  dietType?: string
  difficulty?: string
  maxTime?: number
  minRating?: number
  tags?: string[]
  page?: number
  limit?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  limit: number
  hasMore: boolean
}

export interface ApiError {
  message: string
  code?: string
}

export interface NavItem {
  label: string
  href: string
  icon?: string
  children?: NavItem[]
}
