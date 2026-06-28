import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Navigate } from 'react-router-dom'
import { User, Mail, Lock, Camera, Save, AlertCircle, CheckCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function ProfilePage() {
  const { user, profile, isLoading, signOut, refreshProfile } = useAuth()

  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [saving, setSaving]     = useState(false)
  const [msg, setMsg]           = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [pwCurrent, setPwCurrent]   = useState('')
  const [pwNew, setPwNew]           = useState('')
  const [pwConfirm, setPwConfirm]   = useState('')
  const [pwSaving, setPwSaving]     = useState(false)
  const [pwMsg, setPwMsg]           = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/auth/sign-in" state={{ from: '/profile' }} replace />

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    setSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user!.id)
      if (error) throw error
      await refreshProfile()
      setMsg({ type: 'success', text: 'Profile updated successfully.' })
    } catch (err: unknown) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save.' })
    } finally {
      setSaving(false)
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault()
    setPwMsg(null)
    if (pwNew.length < 8) { setPwMsg({ type: 'error', text: 'Password must be at least 8 characters.' }); return }
    if (pwNew !== pwConfirm) { setPwMsg({ type: 'error', text: 'Passwords do not match.' }); return }
    setPwSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: pwNew })
      if (error) throw error
      setPwMsg({ type: 'success', text: 'Password updated successfully.' })
      setPwCurrent(''); setPwNew(''); setPwConfirm('')
    } catch (err: unknown) {
      setPwMsg({ type: 'error', text: err instanceof Error ? err.message : 'Failed to update password.' })
    } finally {
      setPwSaving(false)
    }
  }

  const avatar = profile?.avatar_url
  const initials = (profile?.full_name ?? user.email ?? '?').charAt(0).toUpperCase()

  return (
    <div className="min-h-screen bg-gray-950 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="relative">
            {avatar ? (
              <img src={avatar} alt="avatar" className="w-20 h-20 rounded-full object-cover ring-2 ring-saffron-500" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-saffron-500/20 flex items-center justify-center ring-2 ring-saffron-500">
                <span className="text-2xl font-bold text-saffron-400">{initials}</span>
              </div>
            )}
            <button className="absolute bottom-0 right-0 w-7 h-7 bg-gray-800 border border-gray-700 rounded-full flex items-center justify-center hover:bg-gray-700 transition">
              <Camera className="w-3.5 h-3.5 text-gray-400" />
            </button>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{profile?.full_name ?? 'Your Profile'}</h1>
            <p className="text-gray-400 text-sm">{user.email}</p>
          </div>
        </div>

        {/* Profile Info Card */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-saffron-400" /> Profile Information
          </h2>

          <Alert msg={msg} />

          <form onSubmit={saveProfile} className="space-y-4">
            <Field label="Full Name">
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-saffron-500 transition"
                placeholder="Your full name"
              />
            </Field>
            <Field label="Email Address">
              <div className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-500 text-sm flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {user.email}
                <span className="ml-auto text-xs text-gray-600">(cannot change)</span>
              </div>
            </Field>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition"
            >
              {saving ? <Spinner /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Card */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-saffron-400" /> Change Password
          </h2>

          <Alert msg={pwMsg} />

          <form onSubmit={changePassword} className="space-y-4">
            <Field label="Current Password">
              <input type="password" value={pwCurrent} onChange={e => setPwCurrent(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-saffron-500 transition"
                placeholder="Enter current password" autoComplete="current-password" />
            </Field>
            <Field label="New Password">
              <input type="password" value={pwNew} onChange={e => setPwNew(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-saffron-500 transition"
                placeholder="At least 8 characters" autoComplete="new-password" />
            </Field>
            <Field label="Confirm New Password">
              <input type="password" value={pwConfirm} onChange={e => setPwConfirm(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-saffron-500 transition"
                placeholder="Repeat new password" autoComplete="new-password" />
            </Field>
            <button
              type="submit"
              disabled={pwSaving}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl border border-gray-700 transition"
            >
              {pwSaving ? <Spinner /> : <Lock className="w-4 h-4" />}
              {pwSaving ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Danger Zone */}
        <div className="bg-gray-900 rounded-2xl border border-red-900/40 p-6 space-y-3">
          <h2 className="text-lg font-semibold text-white">Account</h2>
          <button
            onClick={() => signOut()}
            className="px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium rounded-xl border border-red-500/20 transition"
          >
            Sign Out
          </button>
        </div>

      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-gray-300">{label}</label>
      {children}
    </div>
  )
}

function Alert({ msg }: { msg: { type: 'success' | 'error'; text: string } | null }) {
  if (!msg) return null
  return (
    <div className={`flex items-center gap-2 text-sm px-4 py-3 rounded-xl ${msg.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
      {msg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
      {msg.text}
    </div>
  )
}

function Spinner() {
  return <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
}
