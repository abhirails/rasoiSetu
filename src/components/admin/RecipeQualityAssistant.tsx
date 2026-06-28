import {
  AlertCircle,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  RefreshCw
} from 'lucide-react'

export interface RecipeQualityIssue {
  key: string
  severity: 'error' | 'warning' | 'info'
  section: string
  title: string
  message: string
  actionLabel: string
  targetStep: number
  aiActionKey?: string
}

interface RecipeQualityAssistantProps {
  form: any
  heroImageBroken: boolean
  onNavigateToStep: (stepIdx: number) => void
  onTriggerAiAction: (actionKey: string) => Promise<void>
  runningAiKey: string | null
}

export default function RecipeQualityAssistant({
  form,
  heroImageBroken,
  onNavigateToStep,
  onTriggerAiAction,
  runningAiKey
}: RecipeQualityAssistantProps) {
  // 1. Calculate issues dynamically from current form state
  const issues: RecipeQualityIssue[] = []

  // Basic Info (Step 0)
  if (!form.title?.trim()) {
    issues.push({
      key: 'missing-title',
      severity: 'error',
      section: 'Basic Info',
      title: 'Recipe title is missing',
      message: 'Recipes must have a title to be published.',
      actionLabel: 'Add Title',
      targetStep: 0
    })
  }
  if (!form.slug?.trim()) {
    issues.push({
      key: 'missing-slug',
      severity: 'error',
      section: 'Basic Info',
      title: 'URL slug is missing',
      message: 'A clean SEO URL slug is required.',
      actionLabel: 'Configure Slug',
      targetStep: 0
    })
  }
  if (!form.description?.trim()) {
    issues.push({
      key: 'missing-description',
      severity: 'error',
      section: 'Basic Info',
      title: 'Description is missing',
      message: 'A detailed summary is required for visitors.',
      actionLabel: 'Add Description',
      targetStep: 0
    })
  }

  // Classification (Step 1)
  const prepTime = parseInt(form.prep_time_minutes || '0', 10)
  if (isNaN(prepTime) || prepTime <= 0) {
    issues.push({
      key: 'missing-prep-time',
      severity: 'warning',
      section: 'Classification',
      title: 'Prep time is missing',
      message: 'Provide preparation time to help cooks plan.',
      actionLabel: 'Set Time',
      targetStep: 1
    })
  }

  // Images (Step 3)
  if (!form.hero_image_url?.trim()) {
    issues.push({
      key: 'missing-hero-image',
      severity: 'error',
      section: 'Images',
      title: 'Hero image is missing',
      message: 'Recipes need a prominent hero image to look premium.',
      actionLabel: 'Add Hero Image',
      targetStep: 3,
      aiActionKey: 'generate-image-prompt'
    })
  } else if (heroImageBroken) {
    issues.push({
      key: 'broken-hero-image',
      severity: 'error',
      section: 'Images',
      title: 'Hero image is broken',
      message: 'The current image URL fails to load. Provide a working URL.',
      actionLabel: 'Replace Image',
      targetStep: 3,
      aiActionKey: 'generate-image-prompt'
    })
  }

  // Ingredients (Step 4)
  const validIngredients = (form.ingredients || []).filter((i: any) => i.ingredient_name?.trim())
  if (validIngredients.length === 0) {
    issues.push({
      key: 'missing-ingredients',
      severity: 'error',
      section: 'Ingredients',
      title: 'No ingredients listed',
      message: 'Add at least one ingredient to the recipe list.',
      actionLabel: 'Add Ingredients',
      targetStep: 4
    })
  } else {
    const missingQuantities = validIngredients.some((i: any) => !i.quantity?.trim())
    if (missingQuantities) {
      issues.push({
        key: 'missing-ingredient-quantities',
        severity: 'warning',
        section: 'Ingredients',
        title: 'Missing ingredient quantities',
        message: 'Some ingredients lack amounts or units.',
        actionLabel: 'Fix Quantities',
        targetStep: 4
      })
    }
  }

  // Steps (Step 5)
  const validSteps = (form.steps || []).filter((s: any) => s.description?.trim())
  if (validSteps.length === 0) {
    issues.push({
      key: 'missing-steps',
      severity: 'error',
      section: 'Method',
      title: 'No instruction steps listed',
      message: 'Add step-by-step instructions for the cooking process.',
      actionLabel: 'Add Steps',
      targetStep: 5
    })
  } else {
    const missingCues = validSteps.some(
      (s: any) => !s.visual_cue?.trim() && !s.sound_cue?.trim() && !s.smell_cue?.trim()
    )
    if (missingCues) {
      issues.push({
        key: 'missing-cook-cues',
        severity: 'warning',
        section: 'Method',
        title: 'Missing Cook-with-Me cues',
        message: 'Add visual or sensory cues to make this guided-cooking ready.',
        actionLabel: 'Add Sensory Cues',
        targetStep: 5,
        aiActionKey: 'generate-cook-cues'
      })
    }
  }

  // Tips & FAQs (Step 6)
  const validTips = (form.tips || []).filter(Boolean)
  const validFaqs = (form.faqs || []).filter((f: any) => f.question?.trim())
  if (validTips.length === 0) {
    issues.push({
      key: 'missing-tips',
      severity: 'warning',
      section: 'Tips & FAQs',
      title: 'Chef tips are missing',
      message: 'Provide culinary tips or mistakes to avoid.',
      actionLabel: 'Add Chef Tips',
      targetStep: 6
    })
  }
  if (validFaqs.length === 0) {
    issues.push({
      key: 'missing-faqs',
      severity: 'warning',
      section: 'Tips & FAQs',
      title: 'FAQs are missing',
      message: 'Frequently asked questions help search rankings.',
      actionLabel: 'Add FAQs',
      targetStep: 6,
      aiActionKey: 'generate-faqs'
    })
  }

  // Nutrition (Step 7)
  if (!form.nutrition?.calories || isNaN(parseFloat(form.nutrition.calories))) {
    issues.push({
      key: 'missing-nutrition',
      severity: 'warning',
      section: 'Nutrition',
      title: 'Nutrition details missing',
      message: 'Calories, protein, and carbs are blank.',
      actionLabel: 'Add Nutrition',
      targetStep: 7
    })
  }

  // SEO (Step 8)
  if (!form.meta_title?.trim() || !form.meta_description?.trim()) {
    issues.push({
      key: 'missing-seo',
      severity: 'warning',
      section: 'SEO & Publish',
      title: 'SEO meta tags missing',
      message: 'Configure meta title/description to rank on Google.',
      actionLabel: 'Configure SEO',
      targetStep: 8,
      aiActionKey: 'generate-seo'
    })
  }

  // 2. Calculate live quality score
  let score = 100
  issues.forEach(issue => {
    if (issue.severity === 'error') score -= 15
    else score -= 5
  })
  score = Math.max(10, score)

  // Step badges config
  const stepsConfig = [
    { label: 'Basic Info', idx: 0, key: 'basic' },
    { label: 'Classification', idx: 1, key: 'classify' },
    { label: 'Categories', idx: 2, key: 'categories' },
    { label: 'Images', idx: 3, key: 'images' },
    { label: 'Ingredients', idx: 4, key: 'ingredients' },
    { label: 'Method', idx: 5, key: 'method' },
    { label: 'Tips & FAQs', idx: 6, key: 'extras' },
    { label: 'Nutrition', idx: 7, key: 'nutrition' },
    { label: 'SEO & Publish', idx: 8, key: 'seo' }
  ]

  const getStepStatus = (idx: number) => {
    const stepIssues = issues.filter(issue => issue.targetStep === idx)
    if (stepIssues.some(i => i.severity === 'error')) return 'error'
    if (stepIssues.some(i => i.severity === 'warning')) return 'warning'
    return 'success'
  }

  return (
    <div className="space-y-6 text-left">
      {/* Score Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <h4 className="text-xs text-gray-500 font-bold uppercase tracking-wider">Quality Score</h4>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-3xl font-black ${
              score >= 80 ? 'text-green-400' : score >= 60 ? 'text-yellow-400' : 'text-red-400'
            }`}>{score}</span>
            <span className="text-xs text-gray-500">/100</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-xs bg-gray-950 border-gray-850">
          {issues.length} ⚠️
        </div>
      </div>

      {/* Steps Badge Status Indicator */}
      <div className="space-y-2">
        <h4 className="text-[10px] text-gray-500 font-bold uppercase tracking-wider border-b border-gray-850 pb-1">
          Steps Checklist
        </h4>
        <div className="grid grid-cols-1 gap-1">
          {stepsConfig.map(s => {
            const status = getStepStatus(s.idx)
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => onNavigateToStep(s.idx)}
                className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-gray-900/40 border border-gray-850 hover:border-gray-800 text-gray-300 hover:text-white transition"
              >
                <span>{s.label}</span>
                <span>
                  {status === 'success' ? (
                    <span className="text-green-500 font-bold">✓</span>
                  ) : status === 'error' ? (
                    <span className="text-red-500 font-bold">❌</span>
                  ) : (
                    <span className="text-yellow-500 font-bold">⚠️</span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Audit Checklist Warnings list */}
      <div className="space-y-3">
        <h4 className="text-[10px] text-gray-500 font-bold uppercase tracking-wider border-b border-gray-850 pb-1">
          Quality Checklist ({issues.length})
        </h4>

        {issues.length === 0 ? (
          <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-xl flex gap-2.5 text-green-400 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Perfect Quality</p>
              <p className="text-gray-500 mt-0.5">This recipe matches all publication checks!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {issues.map(issue => {
              const isError = issue.severity === 'error'
              const running = runningAiKey === issue.aiActionKey

              return (
                <div
                  key={issue.key}
                  className={`p-3 rounded-xl border text-xs leading-relaxed flex flex-col gap-2 bg-gray-900/80 ${
                    isError ? 'border-red-500/20 text-red-300' : 'border-yellow-500/20 text-yellow-300'
                  }`}
                >
                  <div className="flex gap-2">
                    {isError ? (
                      <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-500 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-yellow-500 mt-0.5" />
                    )}
                    <div>
                      <span className="font-bold block">{issue.title}</span>
                      <span className="text-gray-400 text-[11px] block mt-0.5">{issue.message}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end border-t border-gray-850 pt-2 mt-0.5">
                    {issue.aiActionKey && (
                      <button
                        type="button"
                        onClick={() => onTriggerAiAction(issue.aiActionKey!)}
                        disabled={running || !!runningAiKey}
                        className="px-2.5 py-1 rounded bg-saffron-500/10 hover:bg-saffron-500/20 disabled:opacity-40 text-saffron-400 font-bold flex items-center gap-1 transition"
                      >
                        {running ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        Fix with AI
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigateToStep(issue.targetStep)}
                      className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium transition flex items-center gap-0.5"
                    >
                      Fix {issue.actionLabel} <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
