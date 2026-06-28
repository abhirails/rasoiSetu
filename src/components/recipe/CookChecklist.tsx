import React, { useState } from 'react'
import {
  CheckSquare,
  Square,
  Copy,
  Share2,
  Store,
  Check,
  ChevronRight,
  ArrowLeft,
  ShoppingCart
} from 'lucide-react'
import type { Recipe } from '@/types'

interface CookChecklistProps {
  recipe: Recipe
  checkedItems: Record<string, boolean>
  onToggleItem: (name: string) => void
  onStartCooking: () => void
  onCancel: () => void
}

// Keywords to auto-classify staples
const STAPLE_KEYWORDS = [
  'salt', 'oil', 'water', 'turmeric', 'chilli powder', 'cumin', 'mustard',
  'sugar', 'ghee', 'butter', 'pepper', 'ginger', 'garlic', 'powder', 'asafoetida'
]

export default function CookChecklist({
  recipe,
  checkedItems,
  onToggleItem,
  onStartCooking,
  onCancel
}: CookChecklistProps) {
  const [copied, setCopied] = useState(false)
  const [showLocalSetuModal, setShowLocalSetuModal] = useState(false)
  const [quoting, setQuoting] = useState(false)
  const [quotesList, setQuotesList] = useState<any[]>([])

  const ingredients = recipe.ingredients || []

  // Classify ingredients
  const stapleIngredients = ingredients.filter(ing =>
    STAPLE_KEYWORDS.some(k => ing.ingredient_name.toLowerCase().includes(k))
  )
  const coreIngredients = ingredients.filter(ing =>
    !STAPLE_KEYWORDS.some(k => ing.ingredient_name.toLowerCase().includes(k))
  )

  // Get missing items
  const missingItems = ingredients.filter(ing => !checkedItems[ing.ingredient_name])

  // Copy missing items helper
  const handleCopyList = () => {
    if (missingItems.length === 0) return
    const text = `Missing items for cooking ${recipe.title}:\n` +
      missingItems.map(i => `- ${i.quantity ? i.quantity + ' ' + i.unit : ''} ${i.ingredient_name}`).join('\n') +
      `\n\nShared from RasoiSetu.`

    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // WhatsApp share helper
  const handleWhatsAppShare = () => {
    if (missingItems.length === 0) return
    const text = encodeURIComponent(
      `Missing items for cooking *${recipe.title}*:\n` +
      missingItems.map(i => `• ${i.quantity ? i.quantity + ' ' + i.unit : ''} ${i.ingredient_name}`).join('\n') +
      `\n\nSent from RasoiSetu Assistant.`
    )
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank')
  }

  // LocalSetu Quotes Simulator
  const handleLocalSetuRequest = () => {
    setQuoting(true)
    setQuotesList([])
    setShowLocalSetuModal(true)

    // Simulate local shops submitting live quotes on LocalSetu
    setTimeout(() => {
      setQuotesList([
        { shop: 'Rama Krishna Kirana & General Store', distance: '300m', price: '₹140', delivery: '15 mins', rating: 4.8 },
        { shop: 'Setu Daily Fresh Groceries', distance: '850m', price: '₹125', delivery: '30 mins', rating: 4.6 },
        { shop: 'New Bharat Supermarket', distance: '1.2km', price: '₹135', delivery: '25 mins', rating: 4.5 }
      ])
      setQuoting(false)
    }, 2000)
  }

  // Quick Commerce Redirects
  const handleQuickCommerceOrder = (platform: 'Blinkit' | 'Instamart' | 'Zepto') => {
    if (missingItems.length === 0) return
    const query = missingItems.map(i => i.ingredient_name).join(' ')
    const encodedQuery = encodeURIComponent(query)
    
    let url = ''
    if (platform === 'Blinkit') {
      url = `https://blinkit.com/s/?q=${encodedQuery}`
    } else if (platform === 'Instamart') {
      url = `https://www.swiggy.com/instamart/search?query=${encodedQuery}`
    } else if (platform === 'Zepto') {
      url = `https://www.zepto.co.in/search?query=${encodedQuery}`
    }
    
    if (url) {
      window.open(url, '_blank')
    }
  }

  const renderIngredientRow = (ing: typeof ingredients[0]) => {
    const isChecked = !!checkedItems[ing.ingredient_name]
    return (
      <button
        key={ing.id}
        onClick={() => onToggleItem(ing.ingredient_name)}
        className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition ${
          isChecked
            ? 'bg-green-500/5 border-green-500/20 text-gray-400'
            : 'bg-gray-900 border-gray-800 text-white hover:border-gray-700'
        }`}
      >
        <div className="flex items-center gap-3">
          {isChecked ? (
            <CheckSquare className="w-5 h-5 text-green-500 shrink-0" />
          ) : (
            <Square className="w-5 h-5 text-gray-500 shrink-0" />
          )}
          <span className={`${isChecked ? 'line-through' : ''}`}>{ing.ingredient_name}</span>
        </div>
        <div className="text-xs font-semibold text-gray-400">
          {ing.quantity} {ing.unit}
        </div>
      </button>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 text-white">
      {/* Top Navigation */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onCancel} className="text-gray-400 hover:text-white transition">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-xl font-bold">Kitchen Checklist</h2>
          <p className="text-xs text-gray-400 mt-0.5">Tick what you already have before we start</p>
        </div>
      </div>

      {/* Core Ingredients */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-saffron-400 mb-3 uppercase tracking-wider">Core Recipe Ingredients</h3>
        {coreIngredients.length > 0 ? (
          <div className="space-y-2">
            {coreIngredients.map(renderIngredientRow)}
          </div>
        ) : (
          <p className="text-xs text-gray-500 italic">None classified</p>
        )}
      </div>

      {/* Staples */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Kitchen Staples (Pantry Check)</h3>
        {stapleIngredients.length > 0 ? (
          <div className="space-y-2">
            {stapleIngredients.map(renderIngredientRow)}
          </div>
        ) : (
          <p className="text-xs text-gray-500 italic">None classified</p>
        )}
      </div>

      {/* Missing Items Panel */}
      {missingItems.length > 0 ? (
        <div className="bg-orange-500/5 border border-orange-500/15 rounded-2xl p-5 mb-8">
          <h4 className="font-semibold text-orange-400 text-sm flex items-center gap-2 mb-3">
            <ShoppingCart className="w-4 h-4" />
            Missing Ingredients ({missingItems.length})
          </h4>
          <div className="flex flex-wrap gap-2 mb-4">
            {missingItems.map(item => (
              <span key={item.id} className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-300">
                {item.ingredient_name}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <button
              onClick={handleCopyList}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-xs font-semibold transition"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy List'}
            </button>
            <button
              onClick={handleWhatsAppShare}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-xs font-semibold transition"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share List
            </button>
          </div>

          {/* Instant Delivery Providers Grid */}
          <div className="pt-4 border-t border-gray-800 space-y-2.5">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
              Instant Delivery in 10-15 Mins
            </p>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleQuickCommerceOrder('Blinkit')}
                className="py-2 px-1 rounded-xl text-[10px] font-bold bg-[#F4DB3B] text-black hover:opacity-90 transition flex items-center justify-center gap-1"
                title="Search on Blinkit"
              >
                ⚡ Blinkit
              </button>
              <button
                type="button"
                onClick={() => handleQuickCommerceOrder('Instamart')}
                className="py-2 px-1 rounded-xl text-[10px] font-bold bg-[#FC5A24] text-white hover:opacity-90 transition flex items-center justify-center gap-1"
                title="Search on Swiggy Instamart"
              >
                🍊 Instamart
              </button>
              <button
                type="button"
                onClick={() => handleQuickCommerceOrder('Zepto')}
                className="py-2 px-1 rounded-xl text-[10px] font-bold bg-[#5B106F] text-white hover:opacity-90 transition flex items-center justify-center gap-1"
                title="Search on Zepto"
              >
                🍇 Zepto
              </button>
              <button
                type="button"
                onClick={handleLocalSetuRequest}
                className="py-2 px-1 rounded-xl text-[10px] font-bold bg-saffron-500 hover:bg-saffron-600 text-white transition flex items-center justify-center gap-1 border border-saffron-550/20"
                title="Find quotes from local shops on LocalSetu"
              >
                🏪 LocalSetu
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-4 mb-8 text-center text-green-400 text-sm font-semibold flex items-center justify-center gap-2">
          <Check className="w-4 h-4" /> Ready to Cook! You have all ingredients.
        </div>
      )}

      {/* Start Button */}
      <button
        onClick={onStartCooking}
        className="w-full flex items-center justify-center gap-2 py-3.5 bg-saffron-500 hover:bg-saffron-600 text-white font-bold rounded-2xl shadow-lg transition"
      >
        Start cooking now <ChevronRight className="w-5 h-5" />
      </button>

      {/* LOCALSETU SHOP INTEGRATION MODAL */}
      {showLocalSetuModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl w-full max-w-md overflow-hidden animate-scaleIn">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-saffron-400">
                <Store className="w-5 h-5" />
                <span className="font-bold">LocalSetu Shopping</span>
              </div>
              <button
                onClick={() => setShowLocalSetuModal(false)}
                className="text-gray-500 hover:text-white text-sm font-semibold"
              >
                Close
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="text-sm text-gray-400">
                Broadcasting missing list to grocers near you on <strong className="text-white">LocalSetu</strong>:
              </div>

              {quoting ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <Loader2 className="w-8 h-8 text-saffron-400 animate-spin" />
                  <p className="text-xs text-gray-500">Contacting nearby stores for quotes…</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {quotesList.map((q, i) => (
                    <div
                      key={i}
                      className="bg-gray-950 border border-gray-800/80 rounded-2xl p-4 flex items-center justify-between hover:border-saffron-500/30 transition cursor-pointer"
                      onClick={() => alert(`Redirecting to LocalSetu order with ${q.shop}...`)}
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <div className="font-semibold text-sm truncate text-white">{q.shop}</div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                          <span>📍 {q.distance}</span>
                          <span>•</span>
                          <span>★ {q.rating}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-md font-bold text-saffron-400">{q.price}</div>
                        <div className="text-[10px] text-green-400 mt-0.5">🚴 {q.delivery}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[10px] text-gray-500 text-center leading-relaxed">
                LocalSetu allows you to compare prices and order directly from local neighborhood shops.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Loader2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      className={`w-6 h-6 animate-spin ${props.className ?? ''}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M21 21v-5h-.581" />
    </svg>
  )
}
