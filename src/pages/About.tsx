import { SEO } from '@/components/ui/SEO'

export default function AboutPage() {
  return (
    <>
      <SEO
        title="About RasoiSetu"
        description="RasoiSetu is India's most loved recipe platform, built for home cooks of every skill level."
      />
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-white mb-6">
          About RasoiSetu
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
          RasoiSetu was born from a simple belief: every person deserves to cook delicious,
          authentic Indian food at home. We bridge the gap between tradition and modern kitchens.
        </p>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
          Our team of home cooks, food writers, and technologists work together to bring you
          5,000+ recipes tested in real kitchens across India — with clear instructions, honest
          tips, and no gatekeeping.
        </p>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          Whether you're a student making your first dal, or an experienced cook trying a new
          regional dish — RasoiSetu is here to guide you.
        </p>
      </div>
    </>
  )
}
