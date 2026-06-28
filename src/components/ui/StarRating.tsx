import { cn } from '@/utils/cn'

interface StarRatingProps {
  rating: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  className?: string
}

export function StarRating({
  rating,
  max = 5,
  size = 'sm',
  showValue = false,
  className,
}: StarRatingProps) {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-4 h-4', lg: 'w-5 h-5' }

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.floor(rating)
        const partial = !filled && i < rating

        return (
          <span key={i} className={cn('relative inline-block', sizes[size])}>
            {/* Empty star */}
            <svg viewBox="0 0 24 24" className="w-full h-full text-gray-200 dark:text-gray-700">
              <path
                fill="currentColor"
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              />
            </svg>
            {/* Filled portion */}
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: filled ? '100%' : partial ? `${(rating % 1) * 100}%` : '0%' }}
            >
              <svg viewBox="0 0 24 24" className="w-full h-full text-turmeric-400">
                <path
                  fill="currentColor"
                  d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                />
              </svg>
            </span>
          </span>
        )
      })}
      {showValue && (
        <span className="ml-1 text-sm font-medium text-gray-700 dark:text-gray-300">
          {rating.toFixed(1)}
        </span>
      )}
    </span>
  )
}
