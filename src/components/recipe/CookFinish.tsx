import { useState } from 'react'
import { Star, Award, RotateCcw, Share2, Check, ArrowRight } from 'lucide-react'
import type { Recipe } from '@/types'

interface CookFinishProps {
  recipe: Recipe
  onSaveRating: (rating: number, notes: string) => Promise<void>
  onCookAgain: () => void
  onExit: () => void
}

export default function CookFinish({
  recipe,
  onSaveRating,
  onCookAgain,
  onExit
}: CookFinishProps) {
  const [rating, setRating] = useState<number>(5)
  const [hoverRating, setHoverRating] = useState<number | null>(null)
  const [notes, setNotes] = useState<string>('')
  const [saving, setSaving] = useState<boolean>(false)
  const [saved, setSaved] = useState<boolean>(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSaveRating(rating, notes)
      setSaved(true)
      setTimeout(() => {
        onExit()
      }, 1500)
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const handleShare = () => {
    const text = encodeURIComponent(
      `🎉 Eatable success! I just cooked *${recipe.title}* using the RasoiSetu Cooking Assistant. It turned out absolutely delicious! 🍛 Eaten happily. #RasoiSetu`
    )
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank')
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 text-white text-center relative overflow-hidden animate-fadeIn">
      {/* Visual Confetti CSS Effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => {
          const leftVal = `${Math.random() * 100}%`
          const delayVal = `${Math.random() * 3}s`
          const colorVal = ['#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#EC4899'][i % 5]
          return (
            <div
              key={i}
              className="absolute w-2.5 h-2.5 rounded-full animate-fall"
              style={{
                left: leftVal,
                top: '-20px',
                backgroundColor: colorVal,
                animationDelay: delayVal,
                animationDuration: '4s',
                animationIterationCount: 'infinite'
              }}
            />
          )
        })}
      </div>

      {/* Ribbon Icon */}
      <div className="w-20 h-20 bg-saffron-500/10 border border-saffron-500/20 text-saffron-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl relative z-10 animate-bounce">
        <Award className="w-10 h-10" />
      </div>

      <h2 className="text-3xl font-display font-bold mb-2">Poha is Ready!</h2>
      <p className="text-gray-400 text-sm mb-8">
        Congratulations! You successfully cooked <strong className="text-white">{recipe.title}</strong> confidently.
      </p>

      {/* Ratings Section */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 mb-6 relative z-10">
        <h4 className="font-semibold text-sm text-gray-300 mb-3">How did it turn out?</h4>
        
        {/* Interactive Star rating */}
        <div className="flex items-center justify-center gap-2 mb-4">
          {[1, 2, 3, 4, 5].map(star => {
            const isFilled = hoverRating !== null ? star <= hoverRating : star <= rating
            return (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                className="p-1 transition-transform hover:scale-125 focus:outline-none"
              >
                <Star
                  className={`w-8 h-8 ${
                    isFilled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'
                  }`}
                />
              </button>
            )
          })}
        </div>

        {/* Notes input */}
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Any custom changes you made? (e.g. added more chili, swapped ingredients...)"
          className="w-full bg-gray-950 border border-gray-800/80 rounded-xl p-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-saffron-500 transition resize-none h-20"
        />
      </div>

      {/* Action buttons */}
      <div className="space-y-3 relative z-10">
        {saved ? (
          <div className="w-full py-3.5 bg-green-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-1.5 animate-pulse">
            <Check className="w-5 h-5" /> Rating Saved!
          </div>
        ) : (
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3.5 bg-saffron-500 hover:bg-saffron-600 text-white font-bold rounded-2xl shadow-lg transition flex items-center justify-center gap-2"
          >
            {saving ? 'Saving...' : 'Save Rating & Finish'}
            <ArrowRight className="w-5 h-5" />
          </button>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleShare}
            className="py-3 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white font-semibold rounded-2xl transition flex items-center justify-center gap-1.5 text-sm"
          >
            <Share2 className="w-4 h-4 text-gray-400" /> Share Success
          </button>

          <button
            onClick={onCookAgain}
            className="py-3 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white font-semibold rounded-2xl transition flex items-center justify-center gap-1.5 text-sm"
          >
            <RotateCcw className="w-4 h-4 text-gray-400" /> Cook Again
          </button>
        </div>
      </div>

      {/* Floating animation styling */}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(400px) rotate(360deg); opacity: 0; }
        }
        .animate-fall {
          animation-name: fall;
          animation-timing-function: linear;
        }
      `}</style>
    </div>
  )
}
