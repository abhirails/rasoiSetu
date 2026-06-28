import { useState, useEffect, useRef } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Lightbulb,
  Eye,
  Volume2,
  Clock,
  Compass,
  ArrowRight,
  ArrowLeft,
  X
} from 'lucide-react'
import type { Recipe, RecipeStep } from '@/types'

interface CookStepGuideProps {
  recipe: Recipe
  stepNumber: number
  onStepChange: (step: number) => void
  onCancel: () => void
  onFinish: () => void
}

export default function CookStepGuide({
  recipe,
  stepNumber,
  onStepChange,
  onCancel,
  onFinish
}: CookStepGuideProps) {
  const steps = recipe.steps || []
  const stepIndex = stepNumber - 1
  const stepData = steps[stepIndex] as RecipeStep | undefined

  if (!stepData) return null

  // Total steps count
  const totalSteps = steps.length

  // Timer State
  const initialMinutes = stepData.duration_minutes || stepData.estimated_time_minutes || 0
  const [timeLeft, setTimeLeft] = useState<number>(initialMinutes * 60)
  const [timerRunning, setTimerRunning] = useState<boolean>(false)
  const timerRef = useRef<any>(null)

  // Reset timer on step change
  useEffect(() => {
    const mins = stepData.duration_minutes || stepData.estimated_time_minutes || 0
    setTimeLeft(mins * 60)
    setTimerRunning(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
  }, [stepNumber, stepData])

  // Timer Countdown loop
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setTimerRunning(false)
            playTimerAlarm()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [timerRunning])

  // Programmatic Audio alarm beep
  const playTimerAlarm = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      
      // Play 3 beeps
      const playBeep = (startTime: number) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'sine'
        osc.frequency.setValueAtTime(880, startTime) // high pitch
        gain.gain.setValueAtTime(0.3, startTime)
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3)
        osc.start(startTime)
        osc.stop(startTime + 0.4)
      }

      const now = ctx.currentTime
      playBeep(now)
      playBeep(now + 0.5)
      playBeep(now + 1.0)
    } catch (e) {
      console.warn('Alarm audio beep failed:', e)
    }
  }

  // Format seconds to MM:SS
  const formatTime = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60)
    const s = totalSecs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  // Stepper triggers
  const handleNext = () => {
    if (stepNumber < totalSteps) {
      onStepChange(stepNumber + 1)
    } else {
      onFinish()
    }
  }

  const handlePrev = () => {
    if (stepNumber > 1) {
      onStepChange(stepNumber - 1)
    }
  }

  const progressPercent = Math.min(100, Math.max(0, (stepNumber / totalSteps) * 100))

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 text-white min-h-[90vh] flex flex-col justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-saffron-500/10 text-saffron-400 font-mono font-bold text-xs rounded-lg">
              STEP {stepNumber} OF {totalSteps}
            </span>
          </div>
          <button
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-gray-800 rounded-full mb-6 overflow-hidden">
          <div
            className="h-full bg-saffron-500 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Main Step content */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 mb-6">
          {stepData.title && (
            <h3 className="font-bold text-lg text-saffron-400 mb-2">{stepData.title}</h3>
          )}
          <p className="text-xl font-medium leading-relaxed text-white">
            {stepData.description}
          </p>

          {stepData.image_url && (
            <div className="mt-4 rounded-2xl overflow-hidden aspect-video border border-gray-800 bg-gray-950">
              <img
                src={stepData.image_url}
                alt={stepData.title || `Step ${stepNumber}`}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Dynamic Timer Panel */}
        {initialMinutes > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-saffron-500/10 rounded-xl flex items-center justify-center text-saffron-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-gray-500">Step Timer</div>
                <div className="text-xs text-gray-400 font-medium">Recommended: {initialMinutes} mins</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-3xl font-mono font-bold tracking-tight text-white">
                {formatTime(timeLeft)}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition ${
                    timerRunning
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'bg-saffron-500 text-white hover:bg-saffron-600'
                  }`}
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false)
                    setTimeLeft(initialMinutes * 60)
                  }}
                  className="w-10 h-10 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 flex items-center justify-center text-gray-300 transition"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quality Check / Cues Cards */}
        {(stepData.visual_cue || stepData.sound_cue || stepData.smell_cue) && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-6 space-y-3">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-saffron-400" />
              Quality Checks (Cues)
            </h4>
            <div className="space-y-2">
              {stepData.visual_cue && (
                <div className="flex gap-2 text-sm text-gray-300">
                  <Eye className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-gray-400">Visual:</strong> {stepData.visual_cue}
                  </span>
                </div>
              )}
              {stepData.sound_cue && (
                <div className="flex gap-2 text-sm text-gray-300">
                  <Volume2 className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-gray-400">Sound:</strong> {stepData.sound_cue}
                  </span>
                </div>
              )}
              {stepData.smell_cue && (
                <div className="flex gap-2 text-sm text-gray-300">
                  <Volume2 className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-gray-400">Smell:</strong> {stepData.smell_cue}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mistake Prevention Warning */}
        {(stepData.common_mistake || stepData.correction_tip) && (
          <div className="bg-red-500/5 border border-red-500/15 rounded-2xl p-5 mb-6 flex gap-3 text-sm text-red-300">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-500 mt-0.5 animate-pulse" />
            <div>
              <p className="font-semibold text-red-400">Mistake Alert</p>
              {stepData.common_mistake && (
                <p className="text-gray-400 mt-1">
                  <strong className="text-red-400/80">Common Mistake:</strong> {stepData.common_mistake}
                </p>
              )}
              {stepData.correction_tip && (
                <p className="text-gray-300 mt-1">
                  <strong className="text-green-400/80">How to Fix:</strong> {stepData.correction_tip}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Expert Tips */}
        {stepData.tips && (
          <div className="bg-turmeric-500/5 border border-turmeric-500/15 rounded-2xl p-5 flex gap-3 text-sm text-turmeric-300">
            <Lightbulb className="w-5 h-5 shrink-0 text-turmeric-500 mt-0.5" />
            <div>
              <p className="font-semibold text-turmeric-400">Expert Tip</p>
              <p className="text-gray-400 mt-1">{stepData.tips}</p>
            </div>
          </div>
        )}
      </div>

      {/* Stepper Navigation Footer */}
      <div className="flex items-center justify-between gap-4 mt-8 pt-4 border-t border-gray-800/60">
        <button
          onClick={handlePrev}
          disabled={stepNumber === 1}
          className="flex-1 py-3 bg-gray-900 border border-gray-800 hover:bg-gray-800 disabled:opacity-40 disabled:hover:bg-gray-900 text-white font-semibold rounded-2xl transition flex items-center justify-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>

        <button
          onClick={handleNext}
          className="flex-1 py-3 bg-saffron-500 hover:bg-saffron-600 text-white font-bold rounded-2xl transition flex items-center justify-center gap-1.5"
        >
          {stepNumber === totalSteps ? 'Finish Cooking!' : 'Next Step'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
