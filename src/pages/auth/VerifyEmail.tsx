import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function VerifyEmail() {
  const location = useLocation()
  const email = (location.state as { email?: string } | null)?.email ?? ''
  const [resent, setResent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleResend() {
    if (!email || loading) return
    setLoading(true)
    try {
      await supabase.auth.resend({ type: 'signup', email })
      setResent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="text-center space-y-6">
      {/* Icon */}
      <div className="w-20 h-20 mx-auto rounded-full bg-saffron-500/10 border border-saffron-500/20 flex items-center justify-center">
        <svg className="w-9 h-9 text-saffron-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-white">Check your inbox</h1>
        <p className="text-gray-400 text-sm mt-2 leading-relaxed">
          We've sent a verification link to{' '}
          {email && <span className="text-white font-medium">{email}</span>}.
          {' '}Click the link to activate your account.
        </p>
      </div>

      {/* Steps */}
      <div className="bg-gray-800/50 rounded-2xl p-5 text-left space-y-3">
        {[
          'Open your email inbox',
          'Find the email from RasoiSetu',
          'Click "Verify email address"',
          'Start cooking! 🍛',
        ].map((step, i) => (
          <div key={i} className="flex items-center gap-3 text-sm text-gray-300">
            <span className="w-6 h-6 rounded-full bg-saffron-500/20 text-saffron-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
              {i + 1}
            </span>
            {step}
          </div>
        ))}
      </div>

      {/* Resend */}
      {resent ? (
        <p className="text-sm text-green-400">✓ Verification email resent!</p>
      ) : (
        <p className="text-sm text-gray-500">
          Didn't receive it?{' '}
          <button
            onClick={handleResend}
            disabled={loading || !email}
            className="text-saffron-400 hover:text-saffron-300 font-medium transition disabled:opacity-50"
          >
            {loading ? 'Sending…' : 'Resend email'}
          </button>
        </p>
      )}

      <p className="text-xs text-gray-600">Also check your spam / promotions folder.</p>

      <Link to="/auth/sign-in" className="block text-sm text-gray-500 hover:text-gray-300 transition">
        ← Back to Sign In
      </Link>
    </div>
  )
}
