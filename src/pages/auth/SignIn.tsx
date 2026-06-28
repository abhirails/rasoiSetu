import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { AuthInput, AuthSubmit, GoogleButton, OrDivider, AuthError } from './authComponents'

export default function SignIn() {
  const { signInWithEmail, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [error, setError]         = useState<string | null>(null)
  const [loading, setLoading]     = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await signInWithEmail(email, password)
      navigate(from, { replace: true })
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
      // Redirect happens via Supabase OAuth flow → /auth/callback
    } catch (err: unknown) {
      setError(friendlyError(err))
      setGoogleLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back</h1>
        <p className="text-gray-400 text-sm mt-1">
          Don't have an account?{' '}
          <Link to="/auth/sign-up" className="text-saffron-400 hover:text-saffron-300 font-medium transition">
            Create one free
          </Link>
        </p>
      </div>

      {/* Google */}
      <GoogleButton onClick={handleGoogle} loading={googleLoading} label="Sign in with Google" />

      <OrDivider />

      {/* Error */}
      <AuthError message={error} />

      {/* Form */}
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

        <div className="space-y-1.5">
          <AuthInput
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
          <div className="text-right">
            <Link
              to="/auth/forgot-password"
              className="text-xs text-gray-500 hover:text-saffron-400 transition"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <AuthSubmit loading={loading}>Sign In</AuthSubmit>
      </form>

      {/* Admin hint */}
      {import.meta.env.DEV && (
        <p className="text-xs text-gray-700 text-center">
          Admin access: set <code className="bg-gray-800 px-1 rounded">is_admin = true</code> in profiles table
        </p>
      )}
    </div>
  )
}

function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  if (msg.includes('Invalid login credentials')) return 'Incorrect email or password.'
  if (msg.includes('Email not confirmed')) return 'Please verify your email before signing in. Check your inbox.'
  if (msg.includes('rate limit')) return 'Too many attempts. Please try again in a few minutes.'
  return msg
}
