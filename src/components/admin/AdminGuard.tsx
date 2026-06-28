import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, profile, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || !profile?.is_admin) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
