import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { AuthInput, AuthSubmit, AuthError, AuthSuccess } from './authComponents'

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail]   = useState('')
  const [error, setError]   = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    try {
      await sendPasswordReset(email)
      setSuccess(`We've sent a reset link to ${email}. Check your inbox.`)
    } catch (err: unknown) {
      // Don't reveal whether email exists — show generic success either way
      setSuccess(`If an account exists for ${email}, you'll receive a reset link shortly.`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-white">Reset your password</h1>
        <p className="text-gray-400 text-sm mt-1">
          Enter your email and we'll send you a reset link.
        </p>
      </div>

      <AuthError message={error} />
      <AuthSuccess message={success} />

      {!success && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthInput
            label="Email address"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <AuthSubmit loading={loading}>Send Reset Link</AuthSubmit>
        </form>
      )}

      <Link
        to="/auth/sign-in"
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Sign In
      </Link>
    </div>
  )
}
