import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  AuthInput, AuthSubmit, GoogleButton, OrDivider,
  AuthError, PasswordStrength,
} from './authComponents'

export default function SignUp() {
  const { signUpWithEmail, signInWithGoogle } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName]   = useState('')
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [confirm, setConfirm]     = useState('')
  const [agreed, setAgreed]       = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [loading, setLoading]     = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!fullName.trim()) errs.fullName = 'Name is required'
    if (!email.trim()) errs.email = 'Email is required'
    if (password.length < 8) errs.password = 'At least 8 characters required'
    if (password !== confirm) errs.confirm = 'Passwords do not match'
    if (!agreed) errs.terms = 'You must agree to the terms'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    setLoading(true)
    try {
      await signUpWithEmail(email, password, fullName.trim())
      navigate('/auth/verify-email', { state: { email } })
    } catch (err: unknown) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setError(null)
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
    } catch (err: unknown) {
      setError(friendlyError(err))
      setGoogleLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-white">Create your account</h1>
        <p className="text-gray-400 text-sm mt-1">
          Already have an account?{' '}
          <Link to="/auth/sign-in" className="text-saffron-400 hover:text-saffron-300 font-medium transition">
            Sign in
          </Link>
        </p>
      </div>

      {/* Google */}
      <GoogleButton onClick={handleGoogle} loading={googleLoading} label="Sign up with Google" />

      <OrDivider />

      <AuthError message={error} />

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="Full Name"
          type="text"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Priya Sharma"
          autoComplete="name"
          error={fieldErrors.fullName}
          required
        />
        <AuthInput
          label="Email address"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          error={fieldErrors.email}
          required
        />
        <div>
          <AuthInput
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Create a strong password"
            autoComplete="new-password"
            error={fieldErrors.password}
            required
          />
          <PasswordStrength password={password} />
        </div>
        <AuthInput
          label="Confirm Password"
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Repeat your password"
          autoComplete="new-password"
          error={fieldErrors.confirm}
          required
        />

        {/* Terms */}
        <div>
          <label className="flex items-start gap-3 cursor-pointer select-none group">
            <div className="relative mt-0.5 flex-shrink-0">
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="sr-only"
              />
              <div
                className={`w-4.5 h-4.5 w-[18px] h-[18px] rounded border-2 flex items-center justify-center transition ${
                  agreed ? 'bg-saffron-500 border-saffron-500' : 'border-gray-600 group-hover:border-saffron-500'
                }`}
              >
                {agreed && (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm text-gray-400 leading-snug">
              I agree to the{' '}
              <Link to="/terms" className="text-saffron-400 hover:underline">Terms of Service</Link>
              {' '}and{' '}
              <Link to="/privacy" className="text-saffron-400 hover:underline">Privacy Policy</Link>
            </span>
          </label>
          {fieldErrors.terms && <p className="mt-1.5 text-xs text-red-400 ml-6">{fieldErrors.terms}</p>}
        </div>

        <AuthSubmit loading={loading}>Create Account</AuthSubmit>
      </form>
    </div>
  )
}

function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  if (msg.includes('already registered') || msg.includes('User already registered')) {
    return 'An account with this email already exists. Try signing in instead.'
  }
  if (msg.includes('rate limit')) return 'Too many attempts. Please try again shortly.'
  return msg
}
