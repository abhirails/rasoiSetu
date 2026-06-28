import { cn } from '@/utils/cn'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'saffron' | 'spice' | 'leaf' | 'turmeric' | 'gray' | 'veg' | 'nonveg'
  size?: 'sm' | 'md'
  className?: string
}

const variants = {
  saffron:  'bg-saffron-100 text-saffron-700 dark:bg-saffron-900/30 dark:text-saffron-300',
  spice:    'bg-spice-100 text-spice-700 dark:bg-spice-900/30 dark:text-spice-300',
  leaf:     'bg-leaf-100 text-leaf-700 dark:bg-leaf-900/30 dark:text-leaf-300',
  turmeric: 'bg-turmeric-100 text-turmeric-700 dark:bg-turmeric-900/30 dark:text-turmeric-300',
  gray:     'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  veg:      'bg-leaf-100 text-leaf-700 border border-leaf-300',
  nonveg:   'bg-spice-100 text-spice-700 border border-spice-300',
}

const sizes = {
  sm: 'px-2 py-0.5 text-xs rounded-md',
  md: 'px-2.5 py-1 text-xs rounded-lg',
}

export function Badge({ children, variant = 'gray', size = 'md', className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center font-medium', variants[variant], sizes[size], className)}>
      {children}
    </span>
  )
}

// Veg / Non-veg indicator dot (FSSAI style)
export function DietDot({ type }: { type: 'vegetarian' | 'vegan' | 'non-vegetarian' | 'eggetarian' }) {
  const isVeg = type === 'vegetarian' || type === 'vegan'
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center w-4 h-4 border-2 rounded-sm flex-shrink-0',
        isVeg ? 'border-leaf-600' : 'border-spice-600'
      )}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={cn(
          'w-2 h-2 rounded-full',
          isVeg ? 'bg-leaf-600' : 'bg-spice-600'
        )}
      />
    </span>
  )
}
