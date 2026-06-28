/**
 * Create RasoiSetu admin user via Supabase Admin API.
 *
 * Requires in .env:
 *   VITE_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY  (Dashboard → Settings → API → service_role)
 *
 * Usage: npm run create-admin
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

function loadEnv() {
  const envPath = resolve(root, '.env')
  if (!existsSync(envPath)) return {}
  const lines = readFileSync(envPath, 'utf8').split('\n')
  const env = {}
  for (const line of lines) {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) env[m[1].trim()] = m[2].trim()
  }
  return env
}

const env = { ...loadEnv(), ...process.env }
const url = env.VITE_SUPABASE_URL
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY
const email = env.ADMIN_EMAIL ?? 'admin@rasoi'
const password = env.ADMIN_PASSWORD ?? 'RasoiSetu1992'

if (!url || !serviceKey) {
  console.error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env\n' +
      'Add the service_role key from Supabase Dashboard → Settings → API'
  )
  process.exit(1)
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const { data: existing } = await supabase.auth.admin.listUsers()
const found = existing?.users?.find((u) => u.email === email)

let userId = found?.id

if (found) {
  const { data, error } = await supabase.auth.admin.updateUserById(found.id, {
    password,
    email_confirm: true,
    user_metadata: { full_name: 'Admin' },
  })
  if (error) {
    console.error('Failed to update existing user:', error.message)
    process.exit(1)
  }
  userId = data.user.id
  console.log('Updated existing user:', email)
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: 'Admin' },
  })
  if (error) {
    console.error('Failed to create user:', error.message)
    if (error.message.includes('invalid') && email === 'admin@rasoi') {
      console.error(
        '\nNote: Supabase Auth rejects "admin@rasoi" (no TLD).\n' +
          'Run the SQL migration instead: supabase/migrations/003_create_admin_user.sql\n' +
          'Or set ADMIN_EMAIL=admin@rasoi.com in .env and retry.'
      )
    }
    process.exit(1)
  }
  userId = data.user.id
  console.log('Created user:', email)
}

const { error: profileError } = await supabase
  .from('profiles')
  .upsert(
    { id: userId, email, full_name: 'Admin', is_admin: true },
    { onConflict: 'id' }
  )

if (profileError) {
  console.error('Failed to set admin profile:', profileError.message)
  process.exit(1)
}

console.log('Admin ready.')
console.log('  Email:   ', email)
console.log('  Password:', password)
console.log('  is_admin: true')
console.log('Sign in at /auth/sign-in then open /admin')
