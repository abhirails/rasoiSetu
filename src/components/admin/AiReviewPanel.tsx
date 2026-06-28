import React, { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import {
  Sparkles,
  Loader2,
  AlertTriangle,
  UserCheck,
  Check
} from 'lucide-react'
import type { RecipeAiReviewReport, RecipeAiReviewJob } from '@/types'

interface AiReviewPanelProps {
  recipeId: string
  recipeTitle: string
  currentForm: any
  onApplyChanges: (changes: any) => void
}

export default function AiReviewPanel({
  recipeId,
  recipeTitle,
  currentForm,
  onApplyChanges
}: AiReviewPanelProps) {
  const [loading, setLoading] = useState(false)
  const [runningReview, setRunningReview] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [job, setJob] = useState<RecipeAiReviewJob | null>(null)
  const [report, setReport] = useState<RecipeAiReviewReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Selection state for diff changes
  const [selectedChanges, setSelectedChanges] = useState<Record<string, boolean>>({
    short_description: true,
    long_description: true,
    meta_title: true,
    meta_description: true,
    tips: true,
    faqs: true
  })

  // Load latest report on mount
  useEffect(() => {
    if (recipeId) {
      loadLatestReport()
    }
  }, [recipeId])

  const loadLatestReport = async () => {
    setLoading(true)
    setError(null)
    try {
      // Find latest completed job
      const { data: latestJob, error: jobErr } = await supabase
        .from('recipe_ai_review_jobs')
        .select('*')
        .eq('recipe_id', recipeId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (jobErr) throw jobErr
      setJob(latestJob)

      if (latestJob && (latestJob.status === 'completed' || latestJob.status === 'applied')) {
        const { data: latestReport, error: repErr } = await supabase
          .from('recipe_ai_review_reports')
          .select('*')
          .eq('job_id', latestJob.id)
          .maybeSingle()

        if (repErr) throw repErr
        setReport(latestReport)
      }
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Error loading previous AI review reports.')
    } finally {
      setLoading(false)
    }
  }

  // Trigger Edge Function review
  const handleRunReview = async () => {
    setRunningReview(true)
    setError(null)
    setStatusMessage('Contacting AI MasterChef Engine...')

    try {
      // Simulate progress status messages for premium experience
      const statusInterval = setInterval(() => {
        const messages = [
          'Checking ingredient ratios...',
          'Validating cooking step timings...',
          'Auditing dietary & fasting classifications...',
          'Researching cultural authenticity...',
          'Generating optimized SEO parameters...',
          'Finalizing report scores...'
        ]
        const randomMsg = messages[Math.floor(Math.random() * messages.length)]
        setStatusMessage(randomMsg)
      }, 2500)

      const { data: res, error: fnErr } = await supabase.functions.invoke('ai-recipe-review', {
        body: { recipe_id: recipeId }
      })

      clearInterval(statusInterval)

      if (fnErr) throw fnErr
      if (!res || !res.report) throw new Error('Failed to retrieve review report.')

      // Update job state
      const { data: updatedJob } = await supabase
        .from('recipe_ai_review_jobs')
        .select('*')
        .eq('id', res.jobId)
        .single()

      setJob(updatedJob)
      setReport(res.report)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'AI Review Function invocation failed.')
    } finally {
      setRunningReview(false)
      setStatusMessage('')
    }
  }

  // Apply updates to parent form state
  const handleApplySelected = async () => {
    if (!report || !job) return

    const updates = report.proposed_updates as any
    const payload: any = {}

    if (selectedChanges.short_description && updates.short_description) {
      payload.excerpt = updates.short_description
    }
    if (selectedChanges.long_description && updates.long_description) {
      payload.description = updates.long_description
    }
    if (selectedChanges.meta_title && updates.meta_title) {
      payload.meta_title = updates.meta_title
    }
    if (selectedChanges.meta_description && updates.meta_description) {
      payload.meta_description = updates.meta_description
    }
    if (selectedChanges.tips && Array.isArray(updates.tips)) {
      // Merge unique tips
      const existing = currentForm.tips || []
      const combined = [...new Set([...existing.filter(Boolean), ...updates.tips])]
      payload.tips = combined
    }
    if (selectedChanges.faqs && Array.isArray(updates.faqs)) {
      // Merge unique faqs by question
      const existing = currentForm.faqs || []
      const uniqueFaqsMap = new Map(existing.map((f: any) => [f.question.toLowerCase(), f]))
      updates.faqs.forEach((faq: any) => {
        uniqueFaqsMap.set(faq.question.toLowerCase(), {
          question: faq.question,
          answer: faq.answer,
          display_order: uniqueFaqsMap.size + 1
        })
      })
      payload.faqs = Array.from(uniqueFaqsMap.values())
    }

    // Call callback
    onApplyChanges(payload)

    // Update job status in database to 'applied'
    try {
      const { error: patchErr } = await supabase
        .from('recipe_ai_review_jobs')
        .update({ status: 'applied' })
        .eq('id', job.id)

      if (!patchErr) {
        setJob(prev => prev ? { ...prev, status: 'applied' } : null)
      }
    } catch {}
  }

  // Score badge color helper
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-400 border-green-500/20 bg-green-500/5'
    if (score >= 75) return 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5'
    return 'text-red-400 border-red-500/20 bg-red-500/5'
  }

  // Blocker warning count
  const findingsList = report ? (report.findings as string[]) : []
  const warningsList = report ? (report.warnings as string[]) : []
  const updates = report ? (report.proposed_updates as any) : null

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-saffron-400 animate-spin" />
        <p className="text-sm text-gray-500">Checking AI reports history…</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-white text-left animate-fadeIn">
      {/* Overview Dashboard Card */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-saffron-500/10 flex items-center justify-center text-saffron-400 shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-md text-white">AI MasterChef Quality Audit for "{recipeTitle}"</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Audits and enriches steps, ingredients, SEO, and tips against culinary standards.
            </p>
          </div>
        </div>

        <button
          onClick={handleRunReview}
          disabled={runningReview}
          className="w-full md:w-auto px-6 py-3 bg-saffron-500 hover:bg-saffron-600 disabled:bg-saffron-300 text-white font-bold rounded-xl transition flex items-center justify-center gap-2"
        >
          {runningReview ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> {statusMessage}
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Run Quality Review
            </>
          )}
        </button>
      </div>

      {/* ERROR MESSAGE CARD */}
      {error && (
        <div className="bg-red-950/20 border border-red-500/30 rounded-2xl p-4 flex gap-3 text-red-300 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Review Ingestion Blocked</p>
            <p className="text-xs text-gray-400 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* REPORT SHOW STATE */}
      {report && job && (
        <div className="space-y-6 animate-scaleIn">
          {/* Main Quality Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className={`border rounded-2xl p-4 text-center ${getScoreColor(report.overall_score || 0)}`}>
              <div className="text-4xl font-extrabold">{report.overall_score?.toFixed(0)}</div>
              <div className="text-xs text-gray-500 mt-1">Overall Quality</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-white">{(report.execution_score || 80).toFixed(0)}</div>
              <div className="text-xs text-gray-500 mt-1">Step Clarity</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-white">{(report.ingredient_score || 80).toFixed(0)}</div>
              <div className="text-xs text-gray-500 mt-1">Ingredients</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-white">{(report.seo_score || 80).toFixed(0)}</div>
              <div className="text-xs text-gray-500 mt-1">SEO Score</div>
            </div>
          </div>

          {/* Audit findings log */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Findings */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h4 className="font-semibold text-sm text-green-400 flex items-center gap-1.5 mb-3">
                <CheckSquare className="w-4.5 h-4.5" />
                Audited Checks Passed ({findingsList.length})
              </h4>
              <ul className="space-y-2">
                {findingsList.map((f, i) => (
                  <li key={i} className="text-xs text-gray-400 flex gap-2 items-start">
                    <span className="text-green-500 shrink-0">•</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Warnings */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h4 className="font-semibold text-sm text-yellow-400 flex items-center gap-1.5 mb-3">
                <AlertTriangle className="w-4.5 h-4.5" />
                Improvement Suggestions ({warningsList.length})
              </h4>
              <ul className="space-y-2">
                {warningsList.map((w, i) => (
                  <li key={i} className="text-xs text-gray-400 flex gap-2 items-start">
                    <span className="text-yellow-500 shrink-0">•</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* DIFF COMPARISONS PANEL */}
          {updates && (
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                <h4 className="font-bold text-sm text-gray-300">Suggested Changes Diff</h4>
                <div className="text-xs text-gray-500">Check items to merge into the editor</div>
              </div>

              {/* 1. Short description */}
              {updates.short_description && (
                <div className="space-y-2 border-b border-gray-800/60 pb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedChanges.short_description}
                      onChange={e => setSelectedChanges(prev => ({ ...prev, short_description: e.target.checked }))}
                      className="rounded border-gray-800 bg-gray-950 text-saffron-500"
                    />
                    <span className="font-semibold text-xs text-gray-300">Short Description (Excerpt)</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-850/60 text-gray-500">
                      {currentForm.excerpt || '(Empty)'}
                    </div>
                    <div className="bg-green-500/5 p-3 rounded-xl border border-green-500/10 text-green-300">
                      {updates.short_description}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Long description */}
              {updates.long_description && (
                <div className="space-y-2 border-b border-gray-800/60 pb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedChanges.long_description}
                      onChange={e => setSelectedChanges(prev => ({ ...prev, long_description: e.target.checked }))}
                      className="rounded border-gray-800 bg-gray-950 text-saffron-500"
                    />
                    <span className="font-semibold text-xs text-gray-300">Detailed Description</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-850/60 text-gray-500">
                      {currentForm.description || '(Empty)'}
                    </div>
                    <div className="bg-green-500/5 p-3 rounded-xl border border-green-500/10 text-green-300">
                      {updates.long_description}
                    </div>
                  </div>
                </div>
              )}

              {/* 3. SEO Meta Title */}
              {updates.meta_title && (
                <div className="space-y-2 border-b border-gray-800/60 pb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedChanges.meta_title}
                      onChange={e => setSelectedChanges(prev => ({ ...prev, meta_title: e.target.checked }))}
                      className="rounded border-gray-800 bg-gray-950 text-saffron-500"
                    />
                    <span className="font-semibold text-xs text-gray-300">SEO Meta Title</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                    <div className="bg-gray-950/40 p-2.5 rounded-lg border border-gray-850/60 text-gray-500 truncate">
                      {currentForm.meta_title || '(Empty)'}
                    </div>
                    <div className="bg-green-500/5 p-2.5 rounded-lg border border-green-500/10 text-green-300 truncate">
                      {updates.meta_title}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. SEO Meta Description */}
              {updates.meta_description && (
                <div className="space-y-2 border-b border-gray-800/60 pb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedChanges.meta_description}
                      onChange={e => setSelectedChanges(prev => ({ ...prev, meta_description: e.target.checked }))}
                      className="rounded border-gray-800 bg-gray-950 text-saffron-500"
                    />
                    <span className="font-semibold text-xs text-gray-300">SEO Meta Description</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-850/60 text-gray-500">
                      {currentForm.meta_description || '(Empty)'}
                    </div>
                    <div className="bg-green-500/5 p-3 rounded-xl border border-green-500/10 text-green-300">
                      {updates.meta_description}
                    </div>
                  </div>
                </div>
              )}

              {/* 5. Chef Tips */}
              {updates.tips && Array.isArray(updates.tips) && updates.tips.length > 0 && (
                <div className="space-y-2 border-b border-gray-800/60 pb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedChanges.tips}
                      onChange={e => setSelectedChanges(prev => ({ ...prev, tips: e.target.checked }))}
                      className="rounded border-gray-800 bg-gray-950 text-saffron-500"
                    />
                    <span className="font-semibold text-xs text-gray-300">Chef Tips ({updates.tips.length} suggested)</span>
                  </label>
                  <div className="bg-green-500/5 p-3.5 rounded-xl border border-green-500/10 text-xs text-green-300 space-y-1">
                    {updates.tips.map((t: string, idx: number) => (
                      <div key={idx}>💡 {t}</div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. FAQs */}
              {updates.faqs && Array.isArray(updates.faqs) && updates.faqs.length > 0 && (
                <div className="space-y-2 pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedChanges.faqs}
                      onChange={e => setSelectedChanges(prev => ({ ...prev, faqs: e.target.checked }))}
                      className="rounded border-gray-800 bg-gray-950 text-saffron-500"
                    />
                    <span className="font-semibold text-xs text-gray-300">Suggested FAQs ({updates.faqs.length} suggested)</span>
                  </label>
                  <div className="bg-green-500/5 p-3.5 rounded-xl border border-green-500/10 text-xs text-green-300 space-y-3">
                    {updates.faqs.map((faq: any, idx: number) => (
                      <div key={idx}>
                        <div className="font-bold">Q: {faq.question}</div>
                        <div className="text-gray-400 mt-0.5">A: {faq.answer}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Apply action button */}
              <div className="pt-4 border-t border-gray-800 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {job.status === 'applied' ? (
                    <span className="text-green-500 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5" /> Suggestions applied
                    </span>
                  ) : (
                    'These changes will update your draft state'
                  )}
                </span>

                <button
                  onClick={handleApplySelected}
                  className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Apply Selected Updates
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function CheckSquare(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      className={`w-5 h-5 ${props.className ?? ''}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
