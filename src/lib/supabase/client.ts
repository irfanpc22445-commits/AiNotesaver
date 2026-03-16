import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || supabaseUrl === 'your-project-url') {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is missing or invalid in .env.local')
  }
  if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key') {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or invalid in .env.local')
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}
