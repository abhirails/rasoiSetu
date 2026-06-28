import { Link } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { REGIONAL_CUISINES } from '@/utils/constants'

export default function RegionalPage() {
  return (
    <>
      <SEO
        title="Regional Indian Cuisines"
        description="Explore authentic recipes from every Indian state — Punjabi, Gujarati, South Indian, Bengali, Rajasthani, and more."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Regional Cuisines
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-10 max-w-xl">
          India's culinary diversity — explore recipes from every corner of the subcontinent.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {REGIONAL_CUISINES.map(cuisine => (
            <Link
              key={cuisine.slug}
              to={`/regional/${cuisine.slug}`}
              className="group block relative overflow-hidden rounded-2xl aspect-square"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-saffron-200 to-spice-300 dark:from-gray-700 dark:to-gray-800">
                <img
                  src={cuisine.image}
                  alt={cuisine.label}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white font-semibold">{cuisine.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
