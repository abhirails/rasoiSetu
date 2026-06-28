import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

/**
 * Handles OAuth redirects + magic-link callbacks from Supabase.
 * Supabase's detectSessionInUrl:true auto-exchanges the code/token.
 * We just wait for a session and redirect.
 */
export default function Callback() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>

    async function handle() {
      // Give Supabase a moment to parse the URL hash/code
      await new Promise(r => setTimeout(r, 500))

      const { data, error } = await supabase.auth.getSession()

      if (error) {
        setError(error.message)
        return
      }

      if (data.session) {
        // Check if this is a password recovery flow
        const params = new URLSearchParams(window.location.search)
        const hashParams = new URLSearchParams(window.location.hash.replace('#', '?'))
        const type = params.get('type') ?? hashParams.get('type')

        if (type === 'recovery') {
          navigate('/auth/reset-password', { replace: true })
        } else {
          navigate('/', { replace: true })
        }
      } else {
        // No session yet — retry once after a short delay
        timeout = setTimeout(async () => {
          const { data: retryData } = await supabase.auth.getSession()
          if (retryData.session) {
            navigate('/', { replace: true })
          } else {
            setError('Authentication failed. Please try again.')
          }
        }, 1500)
      }
    }

    handle()
    return () => clearTimeout(timeout)
  }, [navigate])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center space-y-4 max-w-sm mx-auto px-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-white">Authentication failed</h1>
          <p className="text-sm text-gray-400">{error}</p>
          <a href="/auth/sign-in" className="inline-block px-4 py-2 bg-saffron-500 text-white rounded-xl text-sm font-medium hover:bg-saffron-600 transition">
            Back to Sign In
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 mx-auto border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Completing sign in…</p>
      </div>
    </div>
  )
}
